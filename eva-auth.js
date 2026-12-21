// EVA · etapa 2: cuentas con Supabase (registro, entrar, salir, recuperar contraseña).
// La librería de Supabase se descarga solo cuando la persona abre "Mis plantas".
(function () {
  "use strict";
  var CFG = window.EVA_CONFIG || {};
  var enabled = /^https:\/\/\S+$/.test(CFG.supabaseUrl || "") && (CFG.supabaseUrl || "").indexOf("TU-") < 0 &&
    (CFG.supabaseAnonKey || "").length > 20 && (CFG.supabaseAnonKey || "").indexOf("TU-") < 0;
  var BASE = location.origin + location.pathname;
  var markers = /[?&](cuenta|recuperar)=1/.test(location.search);
  var fromRecovery = /[?&]recuperar=1/.test(location.search);
  var linkExpired = /error_code=otp_expired|error=access_denied/.test(location.hash);

  window.EvaAuth = { enabled: enabled, mount: mount, hasLink: markers || linkExpired || /access_token=|type=recovery/.test(location.hash) };
  if (!enabled) return;

  var sb = null, libP = null, root = null, session = null;
  var loading = true, offline = false, recovery = false, cleaned = false;
  var mode = fromRecovery ? "forgot" : "in", emailVal = "", note = null;
  var sentTo = null; // correo al que se mandó el enlace para confirmar la cuenta (muestra "Revisa tu correo")
  if (linkExpired) note = { t: "err", m: "El enlace venció o ya se usó. Pide uno nuevo." };

  function loadLib() {
    if (libP) return libP;
    libP = new Promise(function (res, rej) {
      if (window.supabase && window.supabase.createClient) return res();
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      s.onload = res; s.onerror = function () { libP = null; rej(new Error("lib")); };
      document.head.appendChild(s);
    });
    return libP;
  }
  function client() {
    return loadLib().then(function () {
      if (!sb) {
        sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
          auth: { flowType: "implicit", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
        });
        sb.auth.onAuthStateChange(function (ev, s) {
          setTimeout(function () { // fuera del callback, como recomienda Supabase
            session = s; loading = false;
            if (ev === "PASSWORD_RECOVERY") recovery = true;
            if (ev === "SIGNED_OUT") { recovery = false; mode = "in"; }
            if (!cleaned) { cleaned = true; if (markers) { try { history.replaceState(null, "", BASE + "#mis-plantas"); } catch (e) {} } }
            document.body.classList.toggle("eva-logged", !!session && !recovery);
            render(); announce();
          }, 0);
        });
      }
      return sb;
    });
  }
  window.EvaAuth.client = client;
  window.EvaAuth.session = function () { return session && !recovery ? session : null; };
  // Avisa a otras partes de EVA (Mis plantas) quién tiene la sesión abierta
  function announce() {
    window.dispatchEvent(new CustomEvent("eva:session", { detail: { session: session && !recovery ? session : null } }));
  }

  function mount(el) {
    root = el; document.body.classList.add("eva-auth-on"); render();
    client().catch(function () { offline = true; loading = false; render(); });
  }

  function tr(e) {
    var m = ((e && e.message) || "").toLowerCase();
    if (m.indexOf("invalid login") > -1) return "Correo o contraseña incorrectos.";
    if (m.indexOf("not confirmed") > -1) return "Aún no confirmas tu correo. Revisa tu bandeja de entrada y el spam.";
    if ((e && e.status === 429) || m.indexOf("rate limit") > -1 || m.indexOf("too many") > -1) return "Hubo demasiados intentos o correos. Espera unos minutos y prueba otra vez.";
    if (m.indexOf("same") > -1 && m.indexOf("password") > -1) return "La nueva contraseña debe ser distinta a la anterior.";
    if (m.indexOf("password") > -1 && (m.indexOf("least") > -1 || m.indexOf("weak") > -1)) return "Elige una contraseña más larga (mínimo 8 caracteres).";
    if (m.indexOf("fetch") > -1 || m.indexOf("network") > -1) return "No hay conexión. Revisa tu internet.";
    return "No se pudo completar. Inténtalo de nuevo.";
  }
  function validEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s); }

  function setNote(form, t, m) {
    var p = form.querySelector(".auth-msg"); if (!p) return;
    p.className = "auth-msg" + (t ? " " + t : ""); p.textContent = m || "";
  }
  function busy(form, on) {
    var b = form.querySelector("button[type=submit]"); if (b) { b.disabled = on; b.style.opacity = on ? "0.6" : ""; }
  }

  function render() {
    if (!root) return;
    if (offline) {
      root.innerHTML = '<div class="card auth"><p class="auth-msg err">No pude cargar el acceso a tu cuenta. Revisa tu conexión e inténtalo de nuevo.</p><button class="id-alt" type="button" data-act="retry">Reintentar</button></div>';
      return bind();
    }
    if (loading) { root.innerHTML = '<div class="card auth"><p class="auth-msg">Cargando…</p></div>'; return; }
    if (session && recovery) return viewNewPass();
    if (session) return viewAccount();
    if (sentTo) return viewSent();
    return viewOut();
  }

  // Después de crear la cuenta: tarjeta con los pasos para confirmarla por correo
  function viewSent() {
    var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
    root.innerHTML =
      '<div class="card auth auth-sent"><span class="sent-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10z"/><path d="M3 7l9 6l9 -6"/></svg></span>' +
      '<h2 class="auth-t">Revisa tu correo</h2><p class="auth-s">Te enviamos un enlace a <b>' + esc(sentTo) + '</b> para confirmar tu cuenta.</p>' +
      '<ol class="msteps sent-steps"><li>Abre el correo de EVA.</li><li>Toca el enlace para confirmar tu cuenta.</li><li>Vuelve a EVA y entra con tu correo y contraseña.</li></ol>' +
      '<p class="auth-h">Si no llega en unos minutos, revisa la carpeta de spam.</p>' +
      '<button class="inst-btn" type="button" data-act="sent-ok"><span>YA CONFIRMÉ</span></button>' +
      '<button class="id-alt" type="button" data-act="sent-back">Usar otro correo</button></div>';
    bind();
  }

  function viewOut() {
    var forgot = mode === "forgot", up = mode === "up";
    var title = forgot ? "Recupera tu contraseña" : (up ? "Crea tu cuenta" : "Entra a tu cuenta");
    var sub = forgot ? "Te enviamos un enlace para elegir una nueva." : "Guarda tus plantas y entra desde cualquier teléfono.";
    root.innerHTML =
      '<div class="card auth"><h2 class="auth-t">' + title + '</h2><p class="auth-s">' + sub + '</p>' +
      (forgot ? "" : '<div class="tabs" role="tablist" aria-label="Entrar o crear cuenta"><button class="tab" type="button" role="tab" data-m="in" aria-selected="' + !up + '">Entrar</button><button class="tab" type="button" role="tab" data-m="up" aria-selected="' + up + '">Crear cuenta</button></div>') +
      '<form novalidate data-f="' + mode + '">' +
      '<label class="auth-l">Correo<input class="auth-i" type="email" name="email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" required></label>' +
      (forgot ? "" : '<label class="auth-l">Contraseña<input class="auth-i" type="password" name="pass" autocomplete="' + (up ? "new-password" : "current-password") + '" minlength="8" required></label>') +
      (up ? '<p class="auth-h">Mínimo 8 caracteres.</p>' : "") +
      '<p class="auth-msg" role="status" aria-live="polite"></p>' +
      '<button class="inst-btn" type="submit"><span>' + (forgot ? "ENVIAR ENLACE" : (up ? "CREAR CUENTA" : "ENTRAR")) + '</span></button></form>' +
      (forgot ? '<button class="id-alt" type="button" data-act="back">Volver</button>' : (up ? "" : '<button class="id-alt" type="button" data-act="forgot">Olvidé mi contraseña</button>')) +
      '</div>';
    var em = root.querySelector("input[name=email]"); em.value = emailVal;
    var form = root.querySelector("form");
    if (note) { setNote(form, note.t, note.m); note = null; }
    bind();
  }

  function viewAccount() {
    root.innerHTML =
      '<div class="card auth auth-row"><div><p class="auth-h" style="margin:0">Sesión iniciada</p><p class="auth-mail"></p></div>' +
      '<button class="id-alt" type="button" data-act="out">Cerrar sesión</button></div>';
    root.querySelector(".auth-mail").textContent = (session.user && session.user.email) || "";
    bind();
  }

  function viewNewPass() {
    root.innerHTML =
      '<div class="card auth"><h2 class="auth-t">Elige tu nueva contraseña</h2><p class="auth-s">Después podrás entrar con ella.</p>' +
      '<form novalidate data-f="newpass"><label class="auth-l">Nueva contraseña<input class="auth-i" type="password" name="pass" autocomplete="new-password" minlength="8" required></label>' +
      '<p class="auth-h">Mínimo 8 caracteres.</p><p class="auth-msg" role="status" aria-live="polite"></p>' +
      '<button class="inst-btn" type="submit"><span>GUARDAR CONTRASEÑA</span></button></form></div>';
    bind();
  }

  function bind() {
    root.querySelectorAll(".tab").forEach(function (t) {
      t.addEventListener("click", function () { var e = root.querySelector("input[name=email]"); if (e) emailVal = e.value; mode = t.getAttribute("data-m"); render(); });
    });
    root.querySelectorAll("[data-act]").forEach(function (b) {
      b.addEventListener("click", function () {
        var a = b.getAttribute("data-act"), e = root.querySelector("input[name=email]"); if (e) emailVal = e.value;
        if (a === "forgot") { mode = "forgot"; render(); }
        else if (a === "sent-ok") { emailVal = sentTo || emailVal; sentTo = null; mode = "in"; render(); }
        else if (a === "sent-back") { sentTo = null; mode = "up"; render(); }
        else if (a === "back") { mode = "in"; render(); }
        else if (a === "retry") { offline = false; loading = true; render(); client().catch(function () { offline = true; loading = false; render(); }); }
        else if (a === "out") { sb.auth.signOut().then(function () { session = null; recovery = false; mode = "in"; document.body.classList.remove("eva-logged"); render(); }); }
      });
    });
    var form = root.querySelector("form");
    if (form) form.addEventListener("submit", function (ev) { ev.preventDefault(); submit(form); });
  }

  function submit(form) {
    var kind = form.getAttribute("data-f");
    var email = ((form.querySelector("input[name=email]") || {}).value || "").trim();
    var pass = (form.querySelector("input[name=pass]") || {}).value || "";
    if (kind !== "newpass") { emailVal = email; if (!validEmail(email)) return setNote(form, "err", "Escribe un correo válido."); }
    if (kind !== "forgot" && pass.length < 8) return setNote(form, "err", "La contraseña debe tener al menos 8 caracteres.");
    setNote(form, "", ""); busy(form, true);
    var done = function () { busy(form, false); };
    if (kind === "in") {
      sb.auth.signInWithPassword({ email: email, password: pass }).then(function (r) { done(); if (r.error) setNote(form, "err", tr(r.error)); }).catch(function (e) { done(); setNote(form, "err", tr(e)); });
    } else if (kind === "up") {
      sb.auth.signUp({ email: email, password: pass, options: { emailRedirectTo: BASE + "?cuenta=1" } }).then(function (r) {
        done(); if (r.error) return setNote(form, "err", tr(r.error));
        if (!r.data.session) { sentTo = email; render(); }
      }).catch(function (e) { done(); setNote(form, "err", tr(e)); });
    } else if (kind === "forgot") {
      sb.auth.resetPasswordForEmail(email, { redirectTo: BASE + "?recuperar=1" }).then(function (r) {
        done(); if (r.error) return setNote(form, "err", tr(r.error));
        setNote(form, "ok", "Si ese correo tiene cuenta, te enviamos un enlace. Revisa tu bandeja y el spam.");
      }).catch(function (e) { done(); setNote(form, "err", tr(e)); });
    } else if (kind === "newpass") {
      sb.auth.updateUser({ password: pass }).then(function (r) {
        done(); if (r.error) return setNote(form, "err", tr(r.error));
        recovery = false; document.body.classList.add("eva-logged"); render(); announce();
      }).catch(function (e) { done(); setNote(form, "err", tr(e)); });
    }
  }
})();
