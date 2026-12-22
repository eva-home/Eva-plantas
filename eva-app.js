// EVA · etapa 1: barra inferior (Guía | Mis plantas), fotos de Wikipedia y vista previa de "Mis plantas".
// No toca el código de la Guía: solo la muestra u oculta.
(function () {
  "use strict";
  // iPhone (Safari) solo muestra el efecto al tocar (:active) si la página escucha el toque.
  // Este oyente vacío y pasivo lo activa en toda la app; no cambia el desplazamiento ni ninguna acción.
  document.addEventListener("touchstart", function () {}, { passive: true });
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
  var LEAF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21c.5 -4.5 2.5 -8 7 -10"/><path d="M9 18c6.218 0 10.5 -3.288 11 -12v-2h-4.014c-9 0 -11.986 4 -12 9c0 1 0 3 2 5h3z"/></svg>';
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function fotoDe(name, cb) {
    var d = DATA[name] || (/^[A-Z][a-z]+ [×a-z][a-z× -]*$/.test(name) ? { wiki: name } : null); // fuera del catálogo: nombre científico
    if (!d) return cb(null);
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

  // ---------- Inicio: saludo, resumen de hoy e instalación ----------
  var DROP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.502 19.423c2.602 2.105 6.395 2.105 8.996 0c2.602 -2.105 3.262 -5.708 1.566 -8.546l-4.89 -7.26c-.42 -.625 -1.287 -.803 -1.936 -.397a1.376 1.376 0 0 0 -.41 .397l-4.893 7.26c-1.695 2.838 -1.035 6.441 1.567 8.546z"/></svg>';
  var CAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h1a2 2 0 0 0 2 -2a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2"/><path d="M9 13a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/></svg>';
  var enabled = !!(window.EvaAuth && EvaAuth.enabled);
  var session = null, known = !enabled, named = null;
  var home = document.createElement("section");
  home.id = "evaHome"; home.className = "home"; home.setAttribute("aria-label", "Inicio");
  var fecha = new Date().toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" }).replace(",", "");
  home.innerHTML = '<div class="wrap">' +
    '<header class="brand"><picture><source srcset="logo-eva-oscuro.png" media="(prefers-color-scheme: dark)"><img src="logo-eva.png" alt="EVA" width="190" height="62"></picture><span class="gold-rule" aria-hidden="true"></span></header>' +
    '<div id="evaInstallSlot"></div>' +
    '<h1 class="hi" id="evaHi">Hola</h1><p class="hi-date">' + h(fecha.charAt(0).toUpperCase() + fecha.slice(1)) + '</p>' +
    '<div id="evaName"></div><div id="evaStreak"></div><div id="evaHero" aria-live="polite"></div>' +
    '<p class="tip-day" id="evaTip"></p>' +
    '<button class="quick-id" type="button" data-h="identify"><span class="qi-ic">' + CAM + '</span><span><b>Identificar planta con foto</b><i>Toma una foto y mira sus cuidados</i></span></button>' +
    '</div>';
  guiaEls[0].insertAdjacentElement("beforebegin", home);
  var install = document.getElementById("installCard");
  if (install) document.getElementById("evaInstallSlot").appendChild(install);

  function hero(kicker, title, text, btn, act) {
    return '<div class="hero"><span class="hero-ic" aria-hidden="true">' + DROP + '</span><p class="hero-k">' + kicker + '</p><p class="hero-t">' + title + '</p>' +
      (text ? '<p class="hero-s">' + text + '</p>' : '') + (btn ? '<button class="hero-btn" type="button" data-h="' + act + '">' + btn + '</button>' : '') + '</div>';
  }
  var SKEL = '<div class="skel skel-hero" aria-label="Cargando"></div>';
  function userName() { var u = session && session.user; return named || (u && u.user_metadata && u.user_metadata.eva_nombre) || ""; }

  // Consejo del día según la estación en Chile (hemisferio sur); cambia cada día
  var TIPS = {
    verano: ["Riega temprano o al atardecer: con calor, el agua del mediodía se evapora rápido.", "Con calor la tierra se seca antes. Mide más seguido las macetas chicas.", "Aleja del vidrio las plantas que reciben sol fuerte de tarde.", "Si sales varios días, agrupa las macetas a la sombra y riégalas antes de irte.", "Revisa el envés de las hojas: la arañita roja aparece con calor y aire seco."],
    "otoño": ["Las plantas crecen más lento: espacia los riegos y mide antes de regar.", "Retira las hojas secas para evitar hongos.", "Acerca tus plantas a la ventana: cada vez hay menos horas de luz.", "Baja el abono poco a poco antes del invierno.", "Vacía el agua que quede en los platos después de regar."],
    invierno: ["Riega menos: con frío la tierra tarda mucho más en secarse.", "Riega a media mañana y con agua a temperatura ambiente.", "Aleja las plantas de estufas y corrientes de aire frío.", "Limpia el polvo de las hojas para que aprovechen la poca luz.", "Espera a la primavera para trasplantar."],
    primavera: ["Vuelve el crecimiento: buen momento para abonar.", "Si las raíces asoman por abajo, es hora de trasplantar.", "Aumenta los riegos de a poco y mide antes de cada uno.", "Acostumbra las plantas al sol gradualmente para que no se quemen.", "Revisa los brotes nuevos: a los pulgones les encantan."]
  };
  function tipToday() {
    var d = new Date(), m = d.getMonth();
    var s = m === 11 || m < 2 ? "verano" : (m < 5 ? "otoño" : (m < 8 ? "invierno" : "primavera"));
    var n = Math.floor(Date.UTC(d.getFullYear(), m, d.getDate()) / 864e5);
    return "<b>Consejo de hoy:</b> " + TIPS[s][n % TIPS[s].length];
  }
  function streakHTML(s) {
    var k = s.streak;
    return '<div class="streak"><span class="st-n">' + k + '</span><p class="st-t">' + (k === 1 ? "día" : "días") + ' de<br>racha</p><ol class="st-w" aria-label="Últimos 7 días">' +
      s.week.map(function (d) { return '<li class="' + (d.on ? "on" : (d.today ? "hoy" : "")) + '" aria-label="' + d.name + (d.on ? ": con registro" : ": sin registro") + '"><i></i>' + d.name.charAt(0).toUpperCase() + '</li>'; }).join("") + '</ol></div>';
  }

  function paintHome() {
    var n = userName(), box = document.getElementById("evaHero"), racha = document.getElementById("evaStreak");
    document.getElementById("evaHi").textContent = n ? "Hola, " + n : "Hola";
    document.getElementById("evaTip").innerHTML = tipToday();
    paintName();
    racha.innerHTML = "";
    var s = window.EvaPlantas && EvaPlantas.summary ? EvaPlantas.summary() : null;
    if (!known) { box.innerHTML = SKEL; return; }
    if (!session) { 
      // había una sesión guardada pero no se pudo comprobar (sin conexión): no pedir que entre de nuevo
      var guardada = false; try { guardada = Object.keys(localStorage).some(function (k) { return /^sb-.+-auth-token$/.test(k); }); } catch (e) {}
      if (guardada && !(window.EvaPlantas && EvaPlantas.summary())) { box.innerHTML = hero("PARA HOY", "No pude cargar tus plantas", "Revisa tu conexión.", "Ver Mis plantas", "mis"); return; }
      box.innerHTML = hero("TU JARDÍN", "Cuida tus plantas con EVA", "Entra a tu cuenta para ver cuáles necesitan agua.", "Entrar o crear cuenta", "mis"); return; }
    if (!s || s.error) { box.innerHTML = hero("PARA HOY", "No pude cargar tus plantas", "Revisa tu conexión.", "Ver Mis plantas", "mis"); return; }
    if (!s.ready) { box.innerHTML = SKEL; return; }
    if (!s.count) { box.innerHTML = hero("TU JARDÍN", "Agrega tu primera planta", "EVA te avisará cuándo revisarla y contará tu racha de cuidado.", "Agregar mi primera planta", "add"); return; }
    racha.innerHTML = streakHTML(s);
    var k = s.dueCount, title;
    if (!k) title = s.nextLabel;
    else if (s.water) title = k === 1 ? "1 planta necesita agua hoy" : k + " plantas necesitan agua hoy";
    else title = k === 1 ? "Conviene revisar 1 planta hoy" : "Conviene revisar " + k + " plantas hoy";
    box.innerHTML = '<div class="hero"><span class="hero-ic" aria-hidden="true">' + DROP + '</span><p class="hero-k">PRÓXIMO RIEGO</p><p class="hero-t">' + h(title) + '</p>' +
      s.rows.map(function (p, i) {
        return '<div class="next-row" style="--i:' + i + '"><button class="next-open" type="button" data-h="open" data-id="' + h(p.id) + '"><span class="pphoto">' + LEAF + '</span>' +
          '<span class="next-tx"><b>' + h(p.name) + '</b><i>' + h(p.sub) + '</i></span></button>' +
          '<button class="next-water" type="button" data-h="water" data-id="' + h(p.id) + '" aria-label="Regar ahora ' + h(p.name) + '">Regar ahora</button></div>';
      }).join("") +
      (k > s.rows.length ? '<button class="next-all" type="button" data-h="mis">Ver las ' + k + ' en Mis plantas</button>' : '') + '</div>';
    box.querySelectorAll(".pphoto").forEach(function (el, i) {
      var p = s.rows[i];
      if (p.photo) { var im = new Image(); im.alt = ""; im.onload = function () { el.appendChild(im); el.classList.add("has"); im.classList.add("on"); }; im.src = p.photo; }
      else pintarFoto(el, p.species);
    });
  }

  // El nombre se guarda en el perfil de la cuenta (no cambia las tablas)
  var nameAsked = false;
  function paintName() {
    var box = document.getElementById("evaName");
    if (!session || userName() || lsGet("eva-sin-nombre")) { box.innerHTML = ""; nameAsked = false; return; }
    if (nameAsked) return; // no borrar lo que la persona está escribiendo
    nameAsked = true;
    box.innerHTML = '<form class="name-card" novalidate><label class="auth-l">¿Cómo te llamas?<input class="auth-i" name="nom" maxlength="30" autocomplete="given-name" placeholder="Tu nombre"></label>' +
      '<p class="auth-msg" role="status"></p><div class="name-acts"><button class="name-ok" type="submit">Guardar</button><button class="id-alt" type="button" data-h="noname">Ahora no</button></div></form>';
    var f = box.querySelector("form");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = f.nom.value.trim(); if (!v) return;
      var b = f.querySelector(".name-ok"), msg = f.querySelector(".auth-msg"); b.disabled = true;
      EvaAuth.client().then(function (c) { return c.auth.updateUser({ data: { eva_nombre: v } }); }).then(function (r) {
        if (r.error) throw r.error;
        named = v; paintHome();
      }).catch(function () { b.disabled = false; msg.className = "auth-msg err"; msg.textContent = "No pude guardar tu nombre. Inténtalo de nuevo."; });
    });
  }

  home.addEventListener("click", function (e) {
    var b = e.target.closest("[data-h]"); if (!b) return;
    var k = b.getAttribute("data-h"), id = b.getAttribute("data-id");
    if (k === "mis") ir("mis");
    else if (k === "add") { ir("mis"); EvaPlantas.openAdd(); }
    else if (k === "open") { ir("mis"); EvaPlantas.open(id); }
    else if (k === "water") EvaPlantas.waterSheet(id);
    else if (k === "noname") { lsSet("eva-sin-nombre", "1"); paintName(); }
    else if (k === "identify") { ir("guia"); var c = document.getElementById("identCard"); if (c) c.scrollIntoView({ block: "start" }); }
  });
  window.addEventListener("eva:session", function (e) {
    var s = e.detail && e.detail.session;
    if (!s || !session || s.user.id !== session.user.id) { named = null; nameAsked = false; }
    session = s; known = true; paintHome();
  });
  window.addEventListener("eva:plantas", paintHome);

  // ---------- barra inferior flotante y cambio de vista ----------
  var bar = document.createElement("nav");
  bar.className = "eva-tabbar"; bar.setAttribute("aria-label", "Secciones de EVA");
  function tab(v, label, d) { return '<button class="eva-tab" type="button" data-v="' + v + '" role="tab" aria-selected="false"><svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg><span>' + label + '</span></button>'; }
  bar.innerHTML =
    tab("inicio", "Inicio", '<path d="M5 12h-2l9 -9l9 9h-2"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7"/><path d="M10 12h4v4h-4z"/>') +
    tab("mis", "Mis plantas", '<path d="M2 9a10 10 0 1 0 20 0"/><path d="M12 19a10 10 0 0 1 10 -10"/><path d="M2 9a10 10 0 0 1 10 10"/><path d="M12 4a9.7 9.7 0 0 1 2.99 7.5"/><path d="M9.01 11.5a9.7 9.7 0 0 1 2.99 -7.5"/>') +
    tab("guia", "Guía", '<path d="M19 4v16h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h12z"/><path d="M19 16h-12a2 2 0 0 0 -2 2"/><path d="M9 8h6"/>');
  document.body.appendChild(bar);
  document.body.classList.add("eva-tabs");

  var ys = {}, actual = null, ORDEN = { inicio: 0, mis: 1, guia: 2 }, animT = null;
  function ir(v, fromHash) {
    if (v === actual) return;
    var prev = actual;
    if (prev) ys[prev] = window.pageYOffset || 0;
    actual = v;
    guiaEls.forEach(function (e) { e.hidden = v !== "guia"; });
    mis.hidden = v !== "mis"; home.hidden = v !== "inicio";
    document.body.setAttribute("data-view", v);
    bar.querySelectorAll(".eva-tab").forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-v") === v ? "true" : "false"); });
    window.scrollTo(0, ys[v] || 0);
    if (prev) {
      clearTimeout(animT);
      document.body.classList.remove("go-left", "go-right"); void document.body.offsetWidth;
      document.body.classList.add(ORDEN[v] > ORDEN[prev] ? "go-left" : "go-right");
      animT = setTimeout(function () { document.body.classList.remove("go-left", "go-right"); }, 700);
    }
    if (!fromHash) { try { history.replaceState(null, "", v === "mis" ? "#mis-plantas" : (v === "guia" ? "#guia" : location.pathname + location.search)); } catch (e) {} }
  }
  bar.addEventListener("click", function (e) { var b = e.target.closest(".eva-tab"); if (b) ir(b.getAttribute("data-v")); });
  window.addEventListener("hashchange", function () { if (location.hash === "#mis-plantas") ir("mis", true); else if (location.hash === "#guia") ir("guia", true); });
  // La cuenta se revisa al abrir, para saludar y resumir el día en Inicio
  if (enabled) {
    EvaAuth.mount(document.getElementById("evaAuth"));
    setTimeout(function () { if (!known) { known = true; paintHome(); } }, 6000);
  }
  // Los enlaces del correo (confirmar cuenta, recuperar contraseña) abren directo "Mis plantas"
  if (location.hash === "#mis-plantas" || (window.EvaAuth && EvaAuth.hasLink)) ir("mis", true);
  else if (location.hash === "#guia") ir("guia", true);
  else ir("inicio", true);
  paintHome();
})();
