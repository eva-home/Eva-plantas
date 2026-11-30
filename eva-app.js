// EVA · etapa 1: barra inferior (Guía | Mis plantas), fotos de Wikipedia y vista previa de "Mis plantas".
// No toca el código de la Guía: solo la muestra u oculta.
(function () {
  "use strict";
  var DATA = window.EVA_ESPECIES || {};
  var GUIA = ["header.plate", "section.start", "div.find", "div.bar", "main"];
  var guiaEls = GUIA.map(function (s) { return document.querySelector(s); }).filter(Boolean);
  if (!guiaEls.length) return;

  function h(s) { return typeof esc === "function" ? esc(s) : String(s).replace(/[&<>"]/g, ""); }
  function plantOf(name) {
    if (!window.PLANTS) return null;
    for (var i = 0; i < PLANTS.length; i++) if (PLANTS[i][0] === name) return PLANTS[i];
    return null;
  }
  function catOfRange(mn, mx) { return typeof catOf === "function" ? catOf(mn, mx) : "mod"; }

  // Foto de la especie desde Wikipedia (español, luego inglés; especie y luego género). Se guarda en el teléfono.
  var LEAF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C6.5 5.5 4.5 11 6.2 16.5c.9 2.6 3 4.3 5.8 5.5 2.8-1.2 4.9-2.9 5.8-5.5C19.5 11 17.5 5.5 12 2z"/><path d="M12 5v17"/></svg>';
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function fotoDe(name, cb) {
    var d = DATA[name]; if (!d) return cb(null);
    var key = "eva-foto:" + name, c = lsGet(key);
    if (c) return cb(c === "-" ? null : c);
    var titles = [d.wiki], g = d.wiki.split(" ")[0];
    if (g !== d.wiki) titles.push(g);
    var combos = []; titles.forEach(function (t) { ["es", "en"].forEach(function (l) { combos.push([l, t]); }); });
    var netFail = false;
    (function next(i) {
      if (i >= combos.length) { if (!netFail) lsSet(key, "-"); return cb(null); }
      fetch("https://" + combos[i][0] + ".wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(combos[i][1].replace(/ /g, "_")))
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          var u = j && j.thumbnail && j.thumbnail.source;
          if (u) { lsSet(key, u); cb(u); } else next(i + 1);
        })
        .catch(function () { netFail = true; next(i + 1); });
    })(0);
  }
  window.evaFotoDe = fotoDe;

  function pintarFoto(box, name) {
    fotoDe(name, function (u) {
      if (!u) return;
      var im = new Image(); im.alt = "Foto de " + name; im.decoding = "async";
      im.onload = function () { box.appendChild(im); box.classList.add("has"); requestAnimationFrame(function () { im.classList.add("on"); }); };
      im.src = u;
    });
  }

  // Vista "Mis plantas" (vista previa; las cuentas y el guardado llegan en la etapa 2)
  var EJ = ["Monstera", "Aloe vera (sábila)", "Helecho"];
  var cards = EJ.map(function (n) {
    var p = plantOf(n); if (!p) return "";
    var c = catOfRange(p[2], p[3]), d = DATA[n] || {};
    return '<article class="pcard ' + c + '" data-sp="' + h(n) + '"><div class="pphoto">' + LEAF + '</div><div class="pbody">' +
      '<h3>' + h(n) + '</h3><p class="psci">' + h(d.sci || "") + '</p>' +
      '<div class="prow"><span class="rng">' + p[2] + "–" + p[3] + '%</span><span class="pstate">Sin mediciones todavía</span></div>' +
      '<div class="meter" aria-hidden="true"><i style="left:' + p[2] + "%;width:" + (p[3] - p[2]) + '%"></i></div></div></article>';
  }).join("");

  var mis = document.createElement("section");
  mis.id = "evaMis"; mis.className = "mis"; mis.hidden = true; mis.setAttribute("aria-label", "Mis plantas");
  mis.innerHTML =
    '<div class="wrap">' +
    '<h1 class="mis-t">Mis plantas</h1>' +
    '<p class="mis-s">Tu colección personal, con sus riegos y mediciones.</p>' +
    '<div id="evaAuth"></div><div id="evaGarden"></div>' +
    '<div class="card soon"><b>Muy pronto</b><p>Crea tu cuenta, agrega tus plantas y recibe avisos para saber cuándo revisarlas. Así es como se verán.</p></div>' +
    '<div id="evaDemo"><h2 class="mis-h">Ejemplo</h2>' + cards +
    '<div class="card legend"><b>Medido y estimado, siempre separados</b><ul>' +
    '<li><span class="lg-bar" aria-hidden="true"></span><span>Línea sólida: humedad <b>medida</b> con tu sensor.</span></li>' +
    '<li><span class="lg-bar est" aria-hidden="true"></span><span>Línea punteada: humedad <b>estimada</b> por EVA.</span></li>' +
    '<li><span class="lg-dots" aria-hidden="true"><i class="on"></i><i class="on"></i><i></i></span><span>Confianza de la estimación: sube con cada medición que registres.</span></li>' +
    '</ul></div></div>' +
    '<p class="mis-foot">Fotos: Wikipedia y Wikimedia Commons, con sus respectivos autores y licencias.</p>' +
    '</div>';
  guiaEls[guiaEls.length - 1].insertAdjacentElement("afterend", mis);
  mis.querySelectorAll(".pcard").forEach(function (a) { pintarFoto(a.querySelector(".pphoto"), a.getAttribute("data-sp")); });

  // Barra inferior
  var bar = document.createElement("nav");
  bar.className = "eva-tabbar"; bar.setAttribute("aria-label", "Secciones de EVA");
  bar.innerHTML =
    '<button class="eva-tab" type="button" data-v="guia" role="tab" aria-selected="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5V5.5M9 8h6"/></svg><span>Guía</span></button>' +
    '<button class="eva-tab" type="button" data-v="mis" role="tab" aria-selected="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-9"/><path d="M12 12c0-4 2.6-6.5 7-6.5 0 4-2.6 6.5-7 6.5z"/><path d="M12 15c0-3-2-5-6-5 0 3 2 5 6 5z"/><path d="M7 21h10"/></svg><span>Mis plantas</span></button>';
  document.body.appendChild(bar);
  document.body.classList.add("eva-tabs");

  var guiaY = 0, actual = "guia", authMounted = false;
  function ir(v, fromHash) {
    if (v === "mis" && !authMounted && window.EvaAuth && EvaAuth.enabled) { authMounted = true; EvaAuth.mount(document.getElementById("evaAuth")); }
    if (v === actual) return;
    if (actual === "guia") guiaY = window.pageYOffset || 0;
    actual = v;
    guiaEls.forEach(function (e) { e.hidden = v !== "guia"; });
    mis.hidden = v !== "mis";
    bar.querySelectorAll(".eva-tab").forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-v") === v ? "true" : "false"); });
    window.scrollTo(0, v === "guia" ? guiaY : 0);
    if (!fromHash) { try { history.replaceState(null, "", v === "mis" ? "#mis-plantas" : location.pathname + location.search); } catch (e) {} }
  }
  bar.addEventListener("click", function (e) { var b = e.target.closest(".eva-tab"); if (b) ir(b.getAttribute("data-v")); });
  window.addEventListener("hashchange", function () { if (location.hash === "#mis-plantas") ir("mis", true); });
  // Los enlaces del correo (confirmar cuenta, recuperar contraseña) abren directo "Mis plantas"
  if (location.hash === "#mis-plantas" || (window.EvaAuth && EvaAuth.hasLink)) ir("mis", true);
})();
