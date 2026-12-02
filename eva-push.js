// EVA · etapa 5: avisos (Web Push) cuando una planta podría tener sed.
// Tarjeta "Avisos de sed" dentro de Mis plantas: activar, desactivar y mandar un aviso de prueba.
// Solo usa la clave PÚBLICA (vapidPublicKey en eva-config.js). La clave privada vive únicamente en Supabase.
(function () {
  "use strict";
  var CFG = window.EVA_CONFIG || {};
  var KEY = CFG.vapidPublicKey || "";
  var configured = KEY.length > 40 && KEY.indexOf("PEGA") < 0;
  var UA = navigator.userAgent || "";
  var isIOS = /iphone|ipad|ipod/i.test(UA) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var standalone = window.navigator.standalone === true || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  var supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

  var box = null, st = { s: "load" }, busy = false, msg = null;

  function E(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function client() { return window.EvaAuth.client(); }
  function b64(s) {
    var p = "=".repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")), a = new Uint8Array(r.length);
    for (var i = 0; i < r.length; i++) a[i] = r.charCodeAt(i);
    return a;
  }
  function ready() {
    return Promise.race([navigator.serviceWorker.ready, new Promise(function (_, no) { setTimeout(function () { no(new Error("sw")); }, 3500); })]);
  }

  // Estado actual de este teléfono
  function current() {
    if (!supported) return Promise.resolve({ s: isIOS && !standalone ? "ios" : "nosup" });
    if (Notification.permission === "denied") return Promise.resolve({ s: "denied" });
    return ready().then(function (reg) { return reg.pushManager.getSubscription(); })
      .then(function (sub) { return { s: sub && Notification.permission === "granted" ? "on" : "off" }; })
      .catch(function () { return { s: "off" }; });
  }

  function paint() {
    if (!box || !box.isConnected) return;
    var h = '<div class="card auth push"><h2 class="auth-t">Avisos de sed</h2>' +
      '<p class="auth-s">Te aviso cuando la humedad estimada de una planta baje de su rango ideal. No molesto de 22:00 a 8:00.</p>';
    if (st.s === "load") h += '<p class="auth-msg">Revisando…</p>';
    else if (st.s === "ios") h += '<p class="auth-msg">En iPhone los avisos funcionan desde la app instalada: toca <b>Compartir</b> → <b>Añadir a pantalla de inicio</b>, ábrela desde ahí y vuelve a esta pantalla.</p>';
    else if (st.s === "nosup") h += '<p class="auth-msg">Este navegador no permite avisos. Prueba desde Chrome en Android o desde la app instalada en iPhone.</p>';
    else if (st.s === "denied") h += '<p class="auth-msg">Los avisos están bloqueados. Actívalos en los ajustes del teléfono (Notificaciones → EVA Plantas) y vuelve aquí.</p>';
    else if (st.s === "on") h += '<p class="push-on">✓ Avisos activados en este teléfono</p>' +
      '<button class="btn2" type="button" data-p="test"' + (busy ? " disabled" : "") + '>Enviar aviso de prueba</button>' +
      '<button class="id-alt" type="button" data-p="off"' + (busy ? " disabled" : "") + '>Desactivar avisos</button>';
    else h += '<button class="inst-btn" type="button" data-p="on"' + (busy ? " disabled" : "") + '><span>ACTIVAR AVISOS</span></button>';
    if (msg) h += '<p class="auth-msg ' + E(msg.t) + '" role="status" aria-live="polite">' + E(msg.m) + '</p>';
    box.innerHTML = h + "</div>";
  }
  function say(t, m) { msg = m ? { t: t, m: m } : null; paint(); }

  function activar() {
    if (busy) return; busy = true; say("", "");
    var perm = Notification.requestPermission();           // se pide al tocar el botón (iPhone lo exige)
    Promise.resolve(perm).then(function (p) {
      if (p !== "granted") { var e = new Error("denied"); e.denied = true; throw e; }
      return ready();
    }).then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) {
        return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(KEY) });
      });
    }).then(function (sub) {
      var j = sub.toJSON();
      return client().then(function (c) {
        return c.rpc("eva_push_registrar", {
          p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_ua: UA.slice(0, 200),
          p_tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Santiago")
        });
      }).then(function (r) { if (r.error) throw r.error; });
    }).then(function () {
      busy = false; st = { s: "on" }; say("ok", "Listo. Toca “Enviar aviso de prueba” para ver cómo llega.");
    }).catch(function (e) {
      busy = false;
      if (e && e.denied) { return current().then(function (x) { st = x.s === "denied" ? x : { s: "off" }; say("err", "No se activaron los avisos porque no diste el permiso."); }); }
      say("err", "No se pudieron activar los avisos. Revisa tu conexión e inténtalo de nuevo.");
    });
  }

  function desactivar() {
    if (busy) return; busy = true; say("", "");
    ready().then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
      if (!sub) return null;
      var ep = sub.endpoint;
      return sub.unsubscribe().then(function () {
        return client().then(function (c) { return c.from("push_subscriptions").delete().eq("endpoint", ep); });
      });
    }).then(function () { busy = false; st = { s: "off" }; say("", "Avisos desactivados en este teléfono."); })
      .catch(function () { busy = false; say("err", "No se pudo desactivar. Inténtalo de nuevo."); });
  }

  function probar() {
    if (busy) return; busy = true; say("", "Enviando…");
    client().then(function (c) { return c.auth.getSession(); }).then(function (r) {
      var tk = r.data && r.data.session && r.data.session.access_token;
      if (!tk) throw new Error("sesion");
      return fetch(CFG.supabaseUrl + "/functions/v1/eva-avisos", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + tk, apikey: CFG.supabaseAnonKey },
        body: JSON.stringify({ test: true })
      });
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (j) { return { ok: res.ok, j: j }; });
    }).then(function (x) {
      busy = false;
      if (x.ok && x.j.enviados > 0) say("ok", "Listo: te mandé un aviso de prueba. Debería llegar en unos segundos.");
      else if (x.ok) say("err", x.j.motivo || "No se pudo enviar. Desactiva y vuelve a activar los avisos.");
      else say("err", "El servidor de avisos no respondió bien. Revisa que la función esté desplegada.");
    }).catch(function () { busy = false; say("err", "No se pudo enviar la prueba. Revisa tu conexión."); });
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-p]");
    if (!b || !box || !box.contains(b)) return;
    var k = b.getAttribute("data-p");
    if (k === "on") activar(); else if (k === "off") desactivar(); else if (k === "test") probar();
  });

  // Lo llama "Mis plantas" cada vez que dibuja la lista. Si aún no hay clave pública, no muestra nada.
  window.EvaPush = {
    mount: function (el) {
      box = el; if (!el || !configured) return;
      paint();
      current().then(function (x) { if (!busy && x.s !== st.s) { st = x; paint(); } else if (st.s === "load") { st = x; paint(); } });
    }
  };
})();
