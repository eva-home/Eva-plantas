// EVA · etapa 4: estimación de humedad.
// Función pura (sin pantalla ni internet): se usa en la app para mostrar la estimación y, en la etapa 5,
// el servidor usa este mismo archivo para decidir cuándo enviar avisos.
//
// evaEstimate({ range:[mín,máx], dry:[bajo,típico,alto], reads:[{moisture,measured_at}], waters:[{watered_at}], now? })
//   dry = puntos de humedad que baja por día (valores iniciales de la especie)
//   after (opcional) = humedad medida después del primer riego de esa planta: se usa como punto de partida tras regar
// Devuelve { state, est, rate, level, cycles, base, assumed, afterUsed, threshold, checkAt, proj }
//   state: "none" (sin datos) | "ok" | "check" (conviene revisar) | "dry" (probablemente bajo el rango)
//   level: confianza 1 (baja), 2 (media), 3 (alta)
(function (root) {
  "use strict";
  var DAY = 864e5;
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ms(x) { return +new Date(x); }

  function estimate(o) {
    var now = o.now ? new Date(o.now) : new Date();
    var mn = o.range[0], mx = o.range[1], dry = o.dry || [1.5, 2.5, 4];
    var reads = (o.reads || []).map(function (r) { return { m: +r.moisture, t: ms(r.measured_at) }; })
      .filter(function (r) { return isFinite(r.m) && isFinite(r.t) && r.t <= +now + 6e4; }).sort(function (a, b) { return a.t - b.t; });
    var waters = (o.waters || []).map(function (w) { return ms(w.watered_at); })
      .filter(function (t) { return isFinite(t) && t <= +now + 6e4; }).sort(function (a, b) { return a - b; });

    var lastR = reads[reads.length - 1], lastW = waters[waters.length - 1];
    if (!lastR && lastW == null) return { state: "none" };

    // Punto de partida: la última medición, o el último riego si fue después
    // (sin medir, se supone lo que midió después del primer riego; si no hay ese dato, el tope del rango)
    var base, assumed = false, after = o.after == null || o.after === "" ? NaN : +o.after, afterUsed = false;
    if (lastW != null && (!lastR || lastW > lastR.t)) {
      afterUsed = isFinite(after);
      base = { t: lastW, v: afterUsed ? clamp(after, 0, 100) : mx }; assumed = true;
    }
    else base = { t: lastR.t, v: lastR.m };

    // Ciclos de secado reales: dos mediciones seguidas sin riego en medio donde la humedad bajó
    var cycles = [];
    for (var i = 0; i + 1 < reads.length; i++) {
      var a = reads[i], b = reads[i + 1], dt = (b.t - a.t) / DAY, drop = a.m - b.m;
      if (dt < 0.25 || dt > 45 || drop <= 0) continue;
      var watered = waters.some(function (w) { return w > a.t && w <= b.t; });
      if (!watered) cycles.push({ drop: drop, dt: dt });
    }
    cycles = cycles.slice(-6);
    var n = cycles.length, typical = dry[1], rate = typical;
    if (n) {
      var sd = 0, st = 0; cycles.forEach(function (c) { sd += c.drop; st += c.dt; });
      var user = clamp(sd / st, 0.2, 15), w = Math.min(1, n / 3);
      rate = typical * (1 - w) + user * w;
    }
    rate = clamp(rate, 0.2, 15);

    // Confianza, y estimación conservadora cuando hay pocos datos (seca "más rápido" → avisa antes)
    var age = Math.max(0, (+now - base.t) / DAY);
    var level = n >= 4 ? 3 : (n >= 2 ? 2 : 1);
    if (!assumed && age > 5) level = Math.max(1, level - 1);
    if (assumed) level = 1;
    var hi = Math.max(dry[2], rate);
    var eff = level === 1 ? rate + (hi - rate) * 0.5 : (level === 2 ? rate * 1.1 : rate);

    var est = clamp(base.v - eff * age, 0, 100);
    var threshold = Math.min(mn + 5, mx - 1);
    var checkAt;
    if (base.v <= threshold) checkAt = new Date(base.t);
    else checkAt = new Date(Math.min(base.t + ((base.v - threshold) / eff) * DAY, base.t + 21 * DAY));

    var state = est <= mn ? "dry" : (est <= threshold || +checkAt <= +now ? "check" : "ok");

    // Línea punteada para el gráfico
    var end = Math.min(base.t + 14 * DAY, Math.max(+checkAt, +now) + 1.5 * DAY);
    if (end - base.t < DAY) end = base.t + DAY;
    var proj = [{ t: new Date(base.t), v: base.v }, { t: new Date(end), v: clamp(base.v - eff * (end - base.t) / DAY, 0, 100) }];

    return { state: state, est: est, rate: eff, level: level, cycles: n, base: { t: new Date(base.t), v: base.v }, assumed: assumed, afterUsed: afterUsed, age: age, threshold: threshold, checkAt: checkAt, proj: proj };
  }

  root.evaEstimate = estimate;
  if (typeof module !== "undefined" && module.exports) module.exports = estimate;
})(typeof window !== "undefined" ? window : globalThis);
