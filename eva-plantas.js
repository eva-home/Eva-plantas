// EVA · etapa 3: Mis plantas (agregar del catálogo, ficha, riego, humedad, historial con gráfico).
// Los datos viven en Supabase; cada persona solo ve lo suyo (RLS).
(function () {
  "use strict";
  var DATA = window.EVA_ESPECIES || {};
  var LABELS = ["Luz", "Riego", "Temperatura", "Sustrato", "Ojo con", "Mascotas"];
  var BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6l6 6"/></svg>';
  var LEAF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21c.5 -4.5 2.5 -8 7 -10"/><path d="M9 18c6.218 0 10.5 -3.288 11 -12v-2h-4.014c-9 0 -11.986 4 -12 9c0 1 0 3 2 5h3z"/></svg>';
  var DROP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.502 19.423c2.602 2.105 6.395 2.105 8.996 0c2.602 -2.105 3.262 -5.708 1.566 -8.546l-4.89 -7.26c-.42 -.625 -1.287 -.803 -1.936 -.397a1.376 1.376 0 0 0 -.41 .397l-4.893 7.26c-1.695 2.838 -1.035 6.441 1.567 8.546z"/></svg>';
  var GAUGE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M13.41 10.59l2.59 -2.59"/><path d="M7 12a5 5 0 0 1 5 -5"/></svg>';
  var PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>';

  var root = null, sb = null, uid = null, loaded = false, loadErr = false, loading = false, loadMsg = "";
  var plants = [], reads = {}, waters = {}, urls = {};
  var BUCKET = "plant-photos";
  var CAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h1a2 2 0 0 0 2 -2a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2"/><path d="M9 13a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/></svg>';
  var view = "list", curId = null, listY = 0, byName = null, pendingPlant = null, pendingAdd = null;
  var order = null, query = ""; // orden por urgencia (se fija al cargar la lista) y texto del buscador
  var SEARCH_MIN = 7;           // el buscador aparece con más de 6 plantas

  function $(id) { return document.getElementById(id); }
  function E(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function N(s) { return typeof norm === "function" ? norm(s) : String(s).toLowerCase(); }
  function plantOf(n) {
    if (!byName) { byName = {}; (window.PLANTS || []).forEach(function (p) { byName[p[0]] = p; }); }
    return byName[n] || null;
  }
  function catOfP(p) { return typeof catOf === "function" ? catOf(p[2], p[3]) : "mod"; }
  function findPlant(id) { for (var i = 0; i < plants.length; i++) if (plants[i].id === id) return plants[i]; return null; }
  function spOf(p) { return plantOf(p.species) || [p.species, "", 30, 60, "Rango general: esta especie no está en el catálogo de EVA.", "El rango no es específico de ella. Averigua sus cuidados antes de cambiar el riego.", "", "", "", "", "", ""]; }
  // Plantas solo con ficha de cuidados: el sensor no es confiable para ellas (rango null en PLANTS)
  function sinSensor(sp) { return sp[2] == null; }
  // Fuera del catálogo: 30–60% es general, sirve para estimar pero no se muestra como rango ideal
  function general(p) { return !plantOf(p.species); }
  function notaHTML(sp) { return sinSensor(sp) ? '<p class="nosens">' + GAUGE + '<span>' + E((DATA[sp[0]] || {}).nota || "El sensor no es confiable para esta planta. Guíate por la ficha de cuidados.") + '</span></p>' : ""; }
  function pct(x) { return (Math.round(x * 10) / 10).toString().replace(".", ","); }

  // ---------- fechas ----------
  function hhmm(d) { return d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" }); }
  function fecha(d, y) { return d.toLocaleDateString("es-CL", y ? { day: "numeric", month: "short", year: "numeric" } : { day: "numeric", month: "short" }); }
  function day0(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function ago(iso) {
    var d = new Date(iso), n = new Date();
    if (isNaN(d)) return "";
    var diff = Math.round((day0(n) - day0(d)) / 864e5);
    if (diff === 0) { var m = Math.round((n - d) / 60000); return m < 1 ? "ahora" : (m < 60 ? "hace " + m + " min" : "hoy " + hhmm(d)); }
    if (diff === 1) return "ayer " + hhmm(d);
    if (diff > 1 && diff < 30) return "hace " + diff + " días";
    return fecha(d, true);
  }
  function full(iso) { var d = new Date(iso); return fecha(d, true) + " · " + hhmm(d); }
  function localInput(d) { var o = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return o.toISOString().slice(0, 16); }

  // ---------- estado ----------
  function lastR(id) { return (reads[id] || [])[0] || null; }
  function lastW(id) { return (waters[id] || [])[0] || null; }
  function statusOf(sp, r, w) {
    if (w && (!r || new Date(w.watered_at) > new Date(r.measured_at))) return { t: "wet", l: "Regada · mide para confirmar" };
    if (!r) return { t: "none", l: "Sin mediciones" };
    var m = +r.moisture;
    if (m < sp[2]) return { t: "low", l: "Conviene regar" };
    if (m > sp[3]) return { t: "high", l: "Muy húmeda" };
    return { t: "ok", l: "En rango" };
  }

  // ---------- estimación (etapa 4) ----------
  function estOf(p) {
    if (!window.evaEstimate) return null;
    var sp = spOf(p), d = DATA[p.species] || {}; if (sinSensor(sp)) return null;
    try { return window.evaEstimate({ range: [sp[2], sp[3]], dry: d.dry || [1.5, 2.5, 4], reads: reads[p.id] || [], waters: waters[p.id] || [], after: potCols ? p.after_water : null }); } catch (e) { return null; }
  }
  // Urgencia para ordenar la lista: 0 regar · 1 revisar hoy · 2 sin datos · 3 en rango · 4 muy húmeda
  function urgOf(p) {
    if (sinSensor(spOf(p))) return { rank: 3, t: "none", l: "Solo cuidados", es: null, at: Infinity, sin: true };
    var sp = spOf(p), r = lastR(p.id), w = lastW(p.id), st = statusOf(sp, r, w), es = estOf(p), u;
    var due = es && es.checkAt && dayDiff(es.checkAt) <= 0;
    if (st.t === "low") u = { rank: 0, t: "low", l: "Conviene regar" };
    else if (es && es.state === "dry") u = { rank: 0, t: "low", l: "Probablemente seca (est.)" };
    else if (es && (es.state === "check" || due)) u = { rank: 1, t: "low", l: "Revisar hoy (est.)" };
    else if (st.t === "none") u = { rank: 2, t: "none", l: st.l };
    else if (st.t === "high") u = { rank: 4, t: "high", l: st.l };
    else u = { rank: 3, t: st.t, l: st.l };
    if (general(p)) { u.t = "none"; u.l = "Fuera del catálogo"; u.gen = true; }
    u.es = es; u.at = es && es.checkAt ? +es.checkAt : Infinity;
    return u;
  }
  function dayDiff(d) { return Math.round((day0(d) - day0(new Date())) / 864e5); }
  function dayName(d) { return d.toLocaleDateString("es-CL", { weekday: "long" }) + " " + d.getDate() + " " + d.toLocaleDateString("es-CL", { month: "short" }).replace(".", ""); }
  function nextText(es) {
    if (!es || !es.checkAt) return "";
    var n = dayDiff(es.checkAt);
    return n <= 0 ? "hoy" : (n === 1 ? "mañana" : "~" + dayName(es.checkAt));
  }
  // Estimación en una línea (arriba de la ficha) y su explicación larga en "¿Por qué?" (plegable)
  function estLine(es) {
    if (!es || es.state === "none") return '<p class="fi-est none"><span class="est-ic" aria-hidden="true"></span><span>Registra un riego o una medición y EVA estimará cuándo revisarla.</span></p>';
    var n = dayDiff(es.checkAt), when = es.state === "dry" || n <= 0 ? "revisar hoy" : (n === 1 ? "revisar mañana" : "revisar " + dayName(es.checkAt));
    var lv = ["", "baja", "media", "alta"][es.level];
    return '<p class="fi-est ' + es.state + '"><span class="est-ic" aria-hidden="true"></span><span><b>' + E(when.charAt(0).toUpperCase() + when.slice(1)) + '</b> · confianza ' + lv + '</span></p>';
  }
  function estWhy(es, gen) {
    if (!es || es.state === "none") return "";
    var lv = ["", "Baja", "Media", "Alta"][es.level];
    var dots = '<span class="lg-dots" aria-hidden="true">' + [1, 2, 3].map(function (i) { return "<i" + (i <= es.level ? ' class="on"' : "") + "></i>"; }).join("") + "</span>";
    var n = dayDiff(es.checkAt), when = n <= 0 ? "hoy" : (n === 1 ? "mañana" : "alrededor del " + dayName(es.checkAt));
    var head = es.state === "dry" ? "Probablemente ya está cerca o bajo el límite: revísala y mide hoy."
      : es.state === "check" ? "Conviene revisarla " + (n <= 0 ? "hoy" : when) + " y medir la humedad."
      : "Revísala " + when + " y mide la humedad.";
    var why, typ = gen ? "generales" : "típicos de la especie";
    if (es.assumed && es.afterUsed) why = "Regaste y aún no mides: supuse que quedó en " + pct(es.base.v) + "%, lo que mediste después de su primer riego. Mide para afinar.";
    else if (es.assumed) why = "Regaste y aún no mides: supuse que quedó en " + es.base.v + "%" + (gen ? "" : ", el tope del rango") + ". Mide para afinar.";
    else if (!es.cycles) why = "Aún no tengo ciclos de secado de tu planta, así que uso valores " + typ + ", algo cautelosos. Mide otra vez en unos días y se afina.";
    else why = "Basado en " + es.cycles + (es.cycles === 1 ? " ciclo" : " ciclos") + " de secado de tu planta y valores " + typ + ".";
    if (!es.assumed && es.age > 5) why += " Hace " + Math.round(es.age) + " días que no mides: mide de nuevo para confirmar.";
    return '<details class="more fi-why" data-sec="why"' + (secOpen("why") ? " open" : "") + '><summary>¿Por qué?</summary><div class="panel">' +
      '<p class="est-n"><b>' + E(head) + '</b></p><p class="est-w">' + E(why) + '</p>' +
      '<div class="est-c">Confianza ' + dots + ' <b>' + lv + '</b><span class="est-r"> · seca ≈ ' + pct(es.rate) + ' pts/día</span></div>' +
      '<p class="est-w">Es una estimación de EVA, no una medición: la humedad real la da tu medidor.</p></div></details>';
  }
  // Secciones plegables de la ficha: recuerdan si estaban abiertas al volver a dibujar (por planta, mientras la app esté abierta)
  var secs = {};
  function secOpen(k) { return !!(secs[curId] && secs[curId][k]); }
  function secSet(k, v) { (secs[curId] = secs[curId] || {})[k] = v; }

  // ---------- Supabase ----------
  function getClient() {
    if (sb) return Promise.resolve(sb);
    return window.EvaAuth.client().then(function (c) { sb = c; return c; });
  }
  // Aviso abajo; con botones (Anotar humedad, Deshacer riego…) dura más
  // acts: [{ l: "Texto del botón", fn: función }]. Si los botones no caben junto al texto, bajan a una segunda fila.
  var toastTimer = null;
  function toast(m, acts, ms) {
    var old = document.querySelector(".eva-toast"); if (old) old.remove();
    clearTimeout(toastTimer);
    var t = document.createElement("div"); t.className = "eva-toast" + (acts && acts.length ? " has-act" : ""); t.setAttribute("role", "status");
    var s = document.createElement("span"); s.className = "toast-m"; s.textContent = m; t.appendChild(s);
    if (acts && acts.length) {
      var row = document.createElement("div"); row.className = "toast-acts";
      acts.forEach(function (a) {
        var b = document.createElement("button"); b.type = "button"; b.className = "toast-act"; b.textContent = a.l;
        b.addEventListener("click", function () { clearTimeout(toastTimer); t.remove(); a.fn(); });
        row.appendChild(b);
      });
      t.appendChild(row);
    }
    document.body.appendChild(t);
    toastTimer = setTimeout(function () { t.remove(); }, ms || (acts && acts.length ? 10000 : 3200));
  }
  function fail(e) {
    var m = ((e && e.message) || "").toLowerCase();
    toast(m.indexOf("fetch") > -1 || m.indexOf("network") > -1 ? "No hay conexión. Inténtalo de nuevo." : "No se pudo guardar. Inténtalo de nuevo.");
  }
  function group(rows, key) { var o = {}; (rows || []).forEach(function (r) { (o[r[key]] = o[r[key]] || []).push(r); }); return o; }

  // Supabase entrega como máximo "Max rows" filas por consulta (1.000 por defecto) y corta el resto sin avisar.
  // Por eso se pide por páginas hasta tener todas: se usa el total que informa el servidor y se avanza según
  // lo que llegó de verdad, así funciona aunque el límite del proyecto sea otro. El id desempata el orden.
  var PAGE = 1000;
  function fetchAll(c, table, cols, col, asc) {
    var out = [], total = null;
    function page(from) {
      return c.from(table).select(cols, from === 0 ? { count: "exact" } : undefined)
        .order(col, { ascending: asc }).order("id", { ascending: true }).range(from, from + PAGE - 1)
        .then(function (r) {
          if (r.error) throw r.error;
          if (from === 0) total = r.count;
          var got = r.data || []; out = out.concat(got);
          if (!got.length || (total != null ? out.length >= total : got.length < PAGE)) return out;
          return page(from + got.length);
        });
    }
    return page(0);
  }

  function load() {
    if (loading) return; loading = true; loaded = false; loadErr = false; render();
    getClient().then(function (c) {
      return Promise.all([
        // "*": trae también los datos de la maceta (supabase-maceta.sql) si las columnas ya existen
        fetchAll(c, "user_plants", "*", "created_at", true),
        // "*": trae también "points" (los 3 valores de Medir humedad) si la columna ya existe; si no existe, no falla
        fetchAll(c, "readings", "*", "measured_at", false),
        fetchAll(c, "waterings", "id,plant_id,watered_at,note", "watered_at", false),
        // ¿Ya existen las columnas de la maceta? Si no, todo lo de la maceta queda oculto (nunca hace fallar la carga)
        c.from("user_plants").select("pot_hole,pot_size,pot_asked,after_water,after_ask_at").limit(1).then(function (r) { return !r.error; }, function () { return false; })
      ]);
    }).then(function (rs) {
      plants = rs[0]; reads = group(rs[1], "plant_id"); waters = group(rs[2], "plant_id"); potCols = rs[3];
      order = null;
      return signAll().then(function () {
        loaded = true; loading = false; render();
        if (pendingPlant) abrirPlanta(pendingPlant);
        else if (pendingAdd) { var pa = pendingAdd; pendingAdd = null; addFromCatalog(pa.name, pa.blob); }
      });
    }).catch(function (e) { loadErr = true; loading = false; loadMsg = (e && e.message) || ""; render(); });
  }
  function clearAll() { uid = null; urls = {}; plants = []; reads = {}; waters = {}; loaded = false; loadErr = false; view = "list"; curId = null; order = null; query = ""; closeSheet(); render(); }

  window.addEventListener("eva:session", function (e) {
    var s = e.detail && e.detail.session;
    if (!s) return clearAll();
    if (s.user.id !== uid) { uid = s.user.id; plants = []; reads = {}; waters = {}; view = "list"; load(); }
  });

  // ---------- fotos (las sube cada persona; privadas en Supabase Storage) ----------
  function signAll() {
    var paths = plants.map(function (p) { return p.photo_path; }).filter(Boolean);
    if (!paths.length) return Promise.resolve();
    return getClient().then(function (c) { return c.storage.from(BUCKET).createSignedUrls(paths, 86400); }).then(function (r) {
      (r.data || []).forEach(function (x) { if (x.signedUrl && x.path) urls[x.path] = x.signedUrl; });
    }).catch(function () {});
  }
  function signOne(path) {
    return getClient().then(function (c) { return c.storage.from(BUCKET).createSignedUrl(path, 86400); }).then(function (r) {
      if (r.data && r.data.signedUrl) urls[path] = r.data.signedUrl;
    }).catch(function () {});
  }
  // fail: qué hacer si la imagen no carga (por ejemplo, mostrar la foto de referencia)
  function showImg(box, u, alt, fail) {
    var im = new Image(); im.alt = alt || "Foto de tu planta"; im.decoding = "async";
    im.onload = function () { if (!box.isConnected) return; var o = box.querySelector("img"); if (o) o.remove(); box.appendChild(im); box.classList.add("has"); requestAnimationFrame(function () { im.classList.add("on"); }); };
    if (fail) im.onerror = function () { if (box.isConnected) fail(); };
    im.src = u;
  }
  // Foto propia. Si no tiene enlace (archivo borrado o enlace vencido) o no carga, se muestra la foto de referencia de la especie (data-fb).
  function pintar(box) {
    var path = box.getAttribute("data-path"), u = path && urls[path], fb = box.getAttribute("data-fb");
    function ref() { if (fb && window.evaFotoDe) window.evaFotoDe(fb, function (r) { if (r) showImg(box, r, "Foto de referencia de " + fb); }); }
    if (u) showImg(box, u, "Foto de " + (box.getAttribute("data-alt") || "tu planta"), ref); else ref();
  }
  // Lista: cada foto se pide recién cuando su tarjeta está por aparecer en pantalla (con muchas plantas no se bajan todas de una vez)
  var fotoIO = null;
  function lazyFotos(scope) {
    if (!window.IntersectionObserver) return fotos(scope);
    if (fotoIO) fotoIO.disconnect();
    fotoIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { fotoIO.unobserve(e.target); fotos(e.target); } });
    }, { rootMargin: "600px 0px" });
    scope.querySelectorAll(".gl-phw").forEach(function (b) { fotoIO.observe(b); });
  }
  function fotos(scope) {
    scope.querySelectorAll(".pphoto[data-path]").forEach(pintar);
    scope.querySelectorAll(".pphoto[data-ref]").forEach(function (box) {
      if (window.evaFotoDe) window.evaFotoDe(box.getAttribute("data-ref"), function (u) { if (u) showImg(box, u, "Foto de referencia de " + box.getAttribute("data-ref")); });
    });
  }
  // Foto de la ficha en grande (mismo estilo que la foto de referencia de Pl@ntNet). Se cierra al tocar o con Escape.
  function zoomPhoto(box) {
    var im = box.querySelector("img"); if (!im) return;
    var l = document.createElement("div"); l.className = "id-lb g-lb"; l.setAttribute("role", "dialog"); l.setAttribute("aria-modal", "true");
    l.setAttribute("aria-label", im.alt); l.tabIndex = -1;
    var big = new Image(); big.src = im.src; big.alt = im.alt; l.appendChild(big);
    var x = document.createElement("button"); x.type = "button"; x.className = "g-lb-x"; x.setAttribute("aria-label", "Cerrar foto"); x.textContent = "×"; l.appendChild(x);
    function close() { document.removeEventListener("keydown", key, true); l.remove(); box.focus && box.focus(); }
    function key(e) { if (e.key === "Escape") { e.stopPropagation(); close(); } }
    l.addEventListener("click", close);
    document.addEventListener("keydown", key, true);
    document.body.appendChild(l); l.focus();
  }

  // Reduce la foto (máx. 960 px, JPEG) para que suba rápido y ocupe poco
  function shrink(file) {
    return new Promise(function (ok, no) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var M = 960, k = Math.min(1, M / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k);
        var cv = document.createElement("canvas"); cv.width = w; cv.height = h;
        var cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, w, h); cx.drawImage(im, 0, 0, w, h);
        URL.revokeObjectURL(url);
        cv.toBlob(function (b) { b ? ok(b) : no(new Error("img")); }, "image/jpeg", 0.82);
      };
      im.onerror = function () { URL.revokeObjectURL(url); no(new Error("img")); };
      im.src = url;
    });
  }
  function pickPhoto(cb) {
    var inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*";
    inp.style.cssText = "position:fixed;left:-9999px;opacity:0";
    inp.addEventListener("change", function () {
      var f = inp.files && inp.files[0]; inp.remove(); if (!f) return;
      shrink(f).then(cb).catch(function () { toast("No pude leer esa imagen. Prueba con otra foto."); });
    });
    document.body.appendChild(inp); inp.click();
  }
  function uploadPhoto(pl, blob) {
    var path = uid + "/" + pl.id + "-" + Date.now() + ".jpg", old = pl.photo_path, c;
    return getClient().then(function (cl) { c = cl; return c.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" }); })
      .then(function (r) { if (r.error) throw r.error; return c.from("user_plants").update({ photo_path: path }).eq("id", pl.id); })
      .then(function (r) { if (r.error) throw r.error; pl.photo_path = path; if (old) c.storage.from(BUCKET).remove([old]); return signOne(path); });
  }
  function removePhoto(id) {
    var p = findPlant(id), old = p.photo_path; if (!old) return;
    getClient().then(function (c) { return c.from("user_plants").update({ photo_path: null }).eq("id", id).then(function (r) { if (r.error) throw r.error; c.storage.from(BUCKET).remove([old]); }); })
      .then(function () { p.photo_path = null; render(); toast("Foto quitada"); }).catch(fail);
  }
  function changePhoto(id) {
    var p = findPlant(id);
    pickPhoto(function (blob) {
      toast("Subiendo foto…");
      uploadPhoto(p, blob).then(function () { render(); toast("Foto guardada"); }).catch(function () { toast("No se pudo subir la foto. Inténtalo de nuevo."); });
    });
  }

  // ---------- vista ----------
  function render() {
    if (!root) root = $("evaGarden"); if (!root) return;
    document.body.classList.toggle("eva-ficha", !!uid && loaded && view === "ficha");
    setTimeout(announceHome, 0);
    if (!uid) { root.innerHTML = ""; return; }
    if (loadErr) { root.innerHTML = '<div class="card g-empty"><p class="auth-msg err">No pude cargar tus plantas.</p>' + (loadMsg ? '<p class="auth-h">Detalle: ' + E(loadMsg) + '</p>' : '') + '<button class="id-alt" type="button" data-a="retry">Reintentar</button></div>'; return; }
    if (!loaded) { root.innerHTML = '<div class="skels" role="status" aria-label="Cargando tus plantas"><div class="skel skel-card"></div><div class="skel skel-card"></div></div>'; wasLoading = true; return; }
    if (view === "ficha" && findPlant(curId)) renderFicha(); else { view = "list"; renderList(); }
    var kind = view + (view === "ficha" ? curId : "");
    if (wasLoading || kind !== lastKind) enter(); // solo al cambiar de vista, no en cada actualización
    wasLoading = false; lastKind = kind;
    onScroll();
  }

  var wasLoading = false, lastKind = "", enterT = null;
  function enter() { clearTimeout(enterT); root.classList.add("enter"); enterT = setTimeout(function () { root.classList.remove("enter"); }, 800); }
  function announceHome() { window.dispatchEvent(new CustomEvent("eva:plantas")); }
  // Ficha: la foto se achica al bajar y aparece un encabezado compacto
  function onScroll() {
    var ph = root && root.querySelector(".fi-ph"), mini = root && root.querySelector(".fi-mini");
    if (!ph || !mini || !ph.offsetHeight) return;
    var r = ph.getBoundingClientRect(), k = Math.max(0, Math.min(1, -r.top / r.height));
    ph.style.setProperty("--k", k.toFixed(3));
    mini.classList.toggle("show", r.bottom < 70);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  function dayKey(d) { d = new Date(d); return d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate(); }
  // Racha: días seguidos con algún riego o medición. Hoy sin registro todavía no la corta.
  function streakInfo() {
    var days = {}, k = 0, week = [], i;
    plants.forEach(function (p) {
      (reads[p.id] || []).forEach(function (x) { days[dayKey(x.measured_at)] = 1; });
      (waters[p.id] || []).forEach(function (x) { days[dayKey(x.watered_at)] = 1; });
    });
    function ago(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; }
    for (i = days[dayKey(ago(0))] ? 0 : 1; days[dayKey(ago(i))]; i++) k++;
    for (i = 6; i >= 0; i--) week.push({ name: ago(i).toLocaleDateString("es-CL", { weekday: "long" }), on: !!days[dayKey(ago(i))], today: i === 0 });
    return { streak: k, week: week };
  }
  // Resumen para Inicio (usa la misma urgencia que la lista): las plantas de hoy o, si no hay, las más próximas
  function summary() {
    if (!uid) return null;
    if (loadErr) return { error: true };
    if (!loaded) return { ready: false };
    var all = sortedIds().map(findPlant).filter(Boolean).map(function (p) { return { p: p, u: urgOf(p) }; });
    var due = all.filter(function (x) { return x.u.rank <= 1; }), pick = due, label = "";
    if (!due.length) {
      var dated = all.filter(function (x) { return x.u.at < Infinity; }).sort(function (a, b) { return a.u.at - b.u.at; });
      if (dated.length) {
        pick = dated.filter(function (x) { return dayDiff(x.u.es.checkAt) === dayDiff(dated[0].u.es.checkAt); });
        var t = nextText(dated[0].u.es); label = t.charAt(0) === "~" ? t.charAt(1).toUpperCase() + t.slice(2) : t.charAt(0).toUpperCase() + t.slice(1);
      } else { pick = all.slice(0, 1); label = "Aún sin fecha estimada"; }
    }
    var water = due.length > 0;
    var rows = pick.map(function (x) {
      var p = x.p, u = x.u, r = lastR(p.id);
      // "necesita agua" solo con una medición reciente (menos de 48 h) bajo el mínimo; si es estimación, "conviene revisar"
      if (due.length && !(r && statusOf(spOf(p), r, lastW(p.id)).t === "low" && Date.now() - new Date(r.measured_at) < 1728e5)) water = false;
      var ring = ringOf(p, u).txt.replace("Humedad estimada", "Estimada:"), n = u.at < Infinity ? dayDiff(u.es.checkAt) : null;
      var when = due.length ? "Hoy" : (n == null ? "" : (n === 1 ? "Mañana" : "En " + n + " días"));
      return { id: p.id, name: p.nickname || p.species, species: p.species, photo: p.photo_path && urls[p.photo_path] || "", sub: (when ? when + " · " : "") + ring };
    });
    var s = streakInfo();
    return { ready: true, count: plants.length, rows: rows.slice(0, 3), dueCount: due.length, water: water, nextLabel: label, streak: s.streak, week: s.week };
  }
  // Porcentaje que se muestra: la medición si tiene menos de 24 h y no hubo riego después; si no, la estimación
  function ringOf(p, u) {
    if (u.sin) return { v: null, est: false, tone: "none", sin: true, txt: "Guíate por su ficha de cuidados" };
    var r = lastR(p.id), w = lastW(p.id), es = u.es, v = null, est = false;
    var fresca = r && Date.now() - new Date(r.measured_at) < 864e5 && !(w && new Date(w.watered_at) > new Date(r.measured_at));
    if (fresca) v = Math.round(+r.moisture);
    else if (es && es.state !== "none") { v = Math.round(es.est); est = true; } else if (r) v = Math.round(+r.moisture);
    var tone = { low: "seco", ok: "mod", high: "hum", wet: "mod" }[u.t] || "none";
    return { v: v, est: est, tone: tone, txt: v == null ? "Sin mediciones" : "Humedad " + (est ? "estimada " : "") + v + " %" };
  }
  // Barra de humedad (0–100%): zona ideal en verde y marcador con el color del estado (lleno = medida, hueco = estimada).
  // Sin sensor o con rango general no hay barra: solo un texto discreto.
  function barHTML(sp, x, u, big) {
    if (u.sin) return '<p class="hb-no">' + DROP + '<span>Sin medición por sensor</span></p>';
    var val = x.v == null ? '<span class="hb-v none">Sin mediciones</span>' : '<span class="hb-v">' + x.v + '%<small>' + (x.est ? "estimada" : "medida") + '</small></span>';
    if (u.gen) return '<div class="hb' + (big ? " big" : "") + '"><div class="hb-r">' + val + '<span class="hb-g">Rango general</span></div></div>';
    var mn = sp[2], mx = sp[3];
    return '<div class="hb' + (big ? " big" : "") + '"><div class="hb-r">' + val + '<span class="hb-id">Ideal ' + mn + "–" + mx + '%</span></div>' +
      '<div class="hb-b" role="img" aria-label="' + x.txt + ", rango ideal " + mn + " a " + mx + ' %"><span class="hb-z" style="left:' + mn + "%;width:" + (mx - mn) + '%"></span>' +
      (x.v == null ? "" : '<span class="hb-m ' + x.tone + (x.est ? " hb-e" : "") + '" style="left:' + Math.max(0, Math.min(100, x.v)) + '%"></span>') + '</div>' +
      (big ? '<div class="hb-t" aria-hidden="true"><span class="a">0</span><b style="left:' + mn + '%">' + mn + '</b><b style="left:' + mx + '%">' + mx + '</b><span class="z">100</span></div>' : "") + '</div>';
  }

  // Lista agrupada por estado. El grupo se fija al ordenar, igual que el orden,
  // así una planta no salta de grupo bajo el dedo al tocar "Regar".
  var grp = {};
  var GN = ["Necesitan agua", "Revisar hoy", "Por medir", "Al día", "Con mucha agua", "Solo cuidados"];
  function grpOf(u) { return u.sin ? 5 : (u.rank === 4 ? 4 : u.rank); }
  function sortedIds() {
    var ids = plants.map(function (p) { return p.id; });
    if (order && order.length === ids.length && ids.every(function (id) { return order.indexOf(id) > -1; })) return order;
    var u = {}; plants.forEach(function (p) { u[p.id] = urgOf(p); grp[p.id] = grpOf(u[p.id]); });
    order = plants.slice().sort(function (a, b) {
      var x = u[a.id], y = u[b.id];
      return grp[a.id] - grp[b.id] || x.at - y.at || N(a.nickname || a.species).localeCompare(N(b.nickname || b.species));
    }).map(function (p) { return p.id; });
    return order;
  }
  function summaryHTML() {
    var n = 0, next = null;
    plants.forEach(function (p) {
      var u = urgOf(p);
      if (u.rank <= 1) n++;
      else if (u.at < Infinity && (!next || u.at < next.at)) next = { at: u.at, p: p, es: u.es };
    });
    // Con una sola planta no se dice que "está primero": no hay más en la lista
    if (n) return '<div class="g-sum due"><b>Hoy: ' + n + ' por revisar</b>' +
      (plants.length > 1 ? '<span>' + (n === 1 ? 'Está primero en la lista.' : 'Están primero en la lista.') + '</span>' : '') + '</div>';
    return '<div class="g-sum"><b>Hoy: todo en orden</b>' +
      (next ? '<span>Próxima revisión: ' + E(nextText(next.es)) + ' (' + E(next.p.nickname || next.p.species) + ')</span>' : '') + '</div>';
  }
  function matches(p) {
    if (!query) return true;
    var hay = N((p.nickname || "") + " " + p.species + " " + ((DATA[p.species] || {}).sci || ""));
    return N(query).split(/\s+/).filter(Boolean).every(function (t) { return hay.indexOf(t) !== -1; });
  }

  function renderList() {
    var h = '<button class="inst-btn g-add" type="button" data-a="add" aria-label="Agregar planta">' + PLUS + '<span>Agregar</span></button>';
    if (!plants.length) {
      h += '<div class="card g-empty"><div class="g-leaf">' + LEAF + '</div><b>Aún no tienes plantas</b><p>Elige una del catálogo de EVA y empieza a llevar su historial de riegos y humedad.</p></div>';
    } else {
      h += summaryHTML();
      if (plants.length >= SEARCH_MIN) h += '<input class="auth-i g-search" id="gSearch" type="search" placeholder="Buscar en mis plantas" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Buscar en mis plantas">';
      else query = "";
      h += '<div id="gList"></div>';
    }
    h += '<div id="evaPushBox"></div>';
    root.innerHTML = h;
    var s = $("gSearch");
    if (s) { s.value = query; s.addEventListener("input", function () { query = s.value; paintList(); }); }
    paintList();
    if (window.EvaPush) EvaPush.mount($("evaPushBox"));
    if (listY) { var y = listY; listY = 0; pageTo(y); }
  }
  // Solo la lista: al escribir en el buscador no se toca el campo, así no se pierde el foco
  function paintList() {
    var box = $("gList"); if (!box) return;
    var list = sortedIds().map(findPlant).filter(function (p) { return p && matches(p); });
    if (!list.length) { box.innerHTML = '<div class="card g-empty"><p>No encontré esa planta entre las tuyas.</p></div>'; return; }
    var cnt = {}, h = '<p class="gl-key" aria-hidden="true"><span>' + dropSVG({ v: 70, est: false }, "mod") + 'Gota llena: medida</span><span>' + dropSVG({ v: 70, est: true }, "mod") + 'Gota rayada: estimada</span></p>', g = -1;
    list.forEach(function (p) { var k = grp[p.id] != null ? grp[p.id] : grpOf(urgOf(p)); grp[p.id] = k; cnt[k] = (cnt[k] || 0) + 1; });
    list.forEach(function (p, i) {
      var k = grp[p.id];
      if (k !== g) { if (g > -1) h += '</div>'; g = k; h += '<h2 class="gl-h">' + GN[k] + ' <span>' + cnt[k] + '</span></h2><div class="gl-grp">'; }
      h += rowHTML(p, i);
    });
    box.innerHTML = h + '</div>';
    lazyFotos(box);
  }

  // Gota que se llena según el %: agua sólida = medida; agua rayada y borde punteado = estimada.
  var dropN = 0;
  function dropSVG(x, tone) {
    var id = "gd" + (dropN++), path = "M16 2.5C16 2.5 3.5 17 3.5 27.5a12.5 12.5 0 0 0 25 0C28.5 17 16 2.5 16 2.5Z";
    var v = x.v == null ? null : Math.max(0, Math.min(100, x.v)), y = v == null ? 41 : 40 - 37.5 * v / 100;
    return '<svg class="gd ' + tone + (x.est ? " gd-est" : "") + (v == null ? " empty" : "") + '" viewBox="0 0 32 42" aria-hidden="true">' +
      '<defs><clipPath id="' + id + 'c"><path d="' + path + '"/></clipPath>' +
      (x.est ? '<pattern id="' + id + 'p" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="4" class="gd-st"/></pattern>' : '') + '</defs>' +
      '<path d="' + path + '" class="gd-bg"/>' +
      (v == null ? '' : '<rect x="0" y="' + y.toFixed(1) + '" width="32" height="42" clip-path="url(#' + id + 'c)" class="gd-w"' + (x.est ? ' style="fill:url(#' + id + 'p)"' : '') + '/>') +
      '<path d="' + path + '" class="gd-o"/></svg>';
  }
  // Palabra de estado: Regar · Bien · Mucha agua (y las que hacen falta para no mentir: Revisar, Regada, Sin medir).
  function wordOf(u) {
    if (u.sin) return { w: "Solo cuidados", c: "none" };
    if (u.rank === 0) return { w: "Regar", c: "seco" };
    if (u.rank === 1) return { w: "Revisar", c: "seco" };
    if (u.rank === 2 && !u.gen) return { w: "Sin medir", c: "none" };
    if (u.t === "wet") return { w: "Regada", c: "hum" };
    if (u.t === "high" || u.rank === 4) return { w: "Mucha agua", c: "hum" };
    if (u.gen && u.rank === 2) return { w: "Sin medir", c: "none" };
    return { w: "Bien", c: "mod" };
  }
  function rowHTML(p, i) {
    var sp = spOf(p), u = urgOf(p), x = ringOf(p, u), name = p.nickname || p.species, wd = wordOf(u);
    var due = u.rank <= 1, next = u.es && u.es.checkAt && !due ? '<p class="gl-m">Próxima revisión: <b>' + E(nextText(u.es)) + '</b></p>' : '';
    var pctTxt = x.v == null ? '<span class="gl-p none">—</span>' : '<span class="gl-p">' + x.v + '<small> %</small></span><span class="gl-k">' + (x.est ? "estimada" : "medida") + '</span>';
    var line2 = u.sin ? (lastW(p.id) ? 'Último riego: ' + E(ago(lastW(p.id).watered_at)) : 'Sin riegos registrados') : (u.gen ? 'Rango general' : 'Ideal ' + sp[2] + '–' + sp[3] + ' %');
    return '<article class="gl-row g-card" style="--i:' + Math.min(i, 8) + '" role="button" tabindex="0" data-id="' + E(p.id) + '" aria-label="' + E(name) + ': ' + E(wd.w) + (x.v == null ? '' : ', ' + E(x.txt)) + '">' +
      '<div class="gl-phw"><div class="pphoto gl-ph" ' + (p.photo_path ? 'data-path="' + E(p.photo_path) + '" data-fb="' + E(p.species) + '" data-alt="' + E(name) + '"' : 'data-ref="' + E(p.species) + '"') + '>' + LEAF + '</div></div>' +
      '<div class="gl-tx"><h3>' + E(name) + '</h3><p class="gl-w ' + wd.c + '">' + E(wd.w) + '</p><p class="gl-i">' + line2 + '</p>' + next + afterLine(p) + '</div>' +
      '<div class="gl-d">' + (u.sin ? '<svg class="gd none sin" viewBox="0 0 32 42" aria-hidden="true"><path d="M16 2.5C16 2.5 3.5 17 3.5 27.5a12.5 12.5 0 0 0 25 0C28.5 17 16 2.5 16 2.5Z" class="gd-o"/></svg><span class="gl-p none">—</span>' : dropSVG(x, x.v == null ? "none" : wd.c) + pctTxt) + '</div>' +
      '<div class="gl-a"><button class="gl-b" type="button" data-a="qwater" data-id="' + E(p.id) + '" aria-label="Registrar riego ahora de ' + E(name) + '">' + DROP + '</button>' +
      (u.sin ? '' : '<button class="gl-b" type="button" data-a="qmeasure" data-id="' + E(p.id) + '" aria-label="Medir ' + E(name) + '">' + GAUGE + '</button>') + '</div></article>';
  }

  function renderFicha() {
    var p = findPlant(curId), sp = spOf(p), c = catOfP(sp), d = DATA[p.species] || {};
    var r = lastR(p.id), u = urgOf(p), es = u.es, name = p.nickname || p.species;
    var facts = ""; for (var i = 0; i < LABELS.length; i++) if (sp[6 + i]) facts += "<dt>" + LABELS[i] + "</dt><dd>" + E(sp[6 + i]) + "</dd>";
    var rs = reads[p.id] || [], ws = waters[p.id] || [], nAll = rs.length + ws.length;
    if (u.sin && !("info" in (secs[curId] || {}))) secSet("info", true); // aquí los cuidados son lo principal: parten abiertos
    function sec(k, title, sub, body) {
      return '<details class="more fi-sec" data-sec="' + k + '"' + (secOpen(k) ? " open" : "") + '><summary><span class="sec-t">' + title + '</span>' +
        (sub ? '<span class="sec-s">' + sub + '</span>' : '') + '</summary><div class="panel">' + body + '</div></details>';
    }
    var graf = rs.length ? chart(sp, rs.slice(0, 40).reverse(), ws, es, u.gen) +
      '<div class="clegend"><span><i class="lg-pt"></i>Medida</span>' + (es && es.proj ? '<span><i class="lg-est"></i>Estimada</span>' : '') + '<span><i class="lg-w"></i>Riego</span>' + (u.gen ? '' : '<span><i class="lg-band"></i>Rango ideal</span>') + '</div>' +
      (rs.length > 40 ? '<p class="auth-h">El gráfico muestra las 40 mediciones más recientes.</p>' : '')
      : '<p class="auth-s">Aún no hay mediciones. Registra la humedad para ver el gráfico.</p>';
    var grafSub = (r ? 'Última medición ' + pct(r.moisture) + ' % · ' + E(ago(r.measured_at)) + '' : 'Sin mediciones') + (u.gen ? '' : ' · ideal ' + sp[2] + '–' + sp[3] + ' %');
    var h = '<div class="fi c-' + c + '">' +
      '<div class="fi-mini"><button class="g-back" type="button" data-a="back" aria-label="Volver a Mis plantas">' + BACK + '</button><b>' + E(name) + '</b><span class="gchip ' + u.t + '">' + E(u.l) + '</span></div>' +
      '<div class="fi-ph"><button class="g-back glass" type="button" data-a="back" aria-label="Volver a Mis plantas">' + BACK + '</button>' + (p.photo_path
        ? '<div class="pphoto fi-photo" role="button" tabindex="0" data-a="zoom" aria-label="Ver la foto de ' + E(name) + ' en grande" data-path="' + E(p.photo_path) + '" data-fb="' + E(p.species) + '" data-alt="' + E(name) + '">' + LEAF + '</div>'
        : '<div class="pphoto fi-photo empty" data-ref="' + E(p.species) + '">' + LEAF + '</div><span class="ref-tag">Foto de referencia</span>') +
      '<button class="ph-btn" type="button" data-a="photo">' + CAM + '<span>' + (p.photo_path ? "Cambiar foto" : "Añadir foto") + '</span></button></div>' +
      '<div class="fi-head"><div class="fi-names"><h2 class="fi-t">' + E(name) + '</h2><p class="psci">' + E((p.nickname ? [p.species] : []).concat(d.sci || []).join(" · ")) + '</p>' +
      '<div class="prow"><span class="gchip ' + u.t + '">' + E(u.l) + '</span></div></div></div>' + barHTML(sp, ringOf(p, u), u, true) +
      (u.sin ? notaHTML(sp) : estLine(es) + estWhy(es, u.gen)) + afterBox(p) +
      (u.sin || rs.length ? '' : '<div class="first-box"><div class="fb-h"><span class="first-ic">' + GAUGE + '</span><div><b>Falta la primera medición</b><span>Mide en 3 puntos para saber cómo está la tierra hoy y si toca regar.</span></div></div>' +
        '<button class="inst-btn" type="button" data-a="firstm">' + GAUGE + '<span>MEDIR AHORA</span></button></div>') + (u.rank === 0 ? potBox(p, true) : '') +
      '<div class="fi-acts"><button class="inst-btn" type="button" data-a="fwater">' + DROP + '<span>Regar</span></button>' +
      '<button class="btn2" type="button" data-a="register">' + (u.sin ? PLUS + '<span>Con nota</span>' : GAUGE + '<span>Medir humedad</span>') + '</button></div>' + (u.rank === 0 ? '' : potBox(p, false)) +
      '<div class="fi-secs">' +
      (u.sin ? '' : sec("graf", "Gráfico de humedad", grafSub, graf)) +
      sec("hist", "Historial", nAll ? nAll + (nAll === 1 ? " registro" : " registros") : "Sin registros", histHTML(sp, rs, ws, u.gen)) +
      sec("info", "Información y cuidados", u.gen ? "Fuera del catálogo" : "Luz, riego y más",
        '<p class="tip">' + E(sp[4]) + '</p><p class="desc">' + E(sp[5]) + '</p><dl class="facts">' + facts + '</dl>') +
      '</div>' +
      '<div class="g-foot"><button class="id-alt" type="button" data-a="rename">Cambiar nombre</button><button class="id-alt g-del" type="button" data-a="delete">Eliminar planta</button></div>' +
      (p.photo_path ? '<div class="g-foot g-foot2"><button class="id-alt" type="button" data-a="rmphoto">Quitar foto</button></div>' : '') + '</div>';
    root.innerHTML = h; fotos(root);
  }

  // Historial: los 3 más recientes; "Ver todo" muestra de a 50
  var HIST_FIRST = 3, HIST_STEP = 50;
  function histHTML(sp, rs, ws, gen) {
    if (!rs.length && !ws.length) return '<p class="auth-s">Todavía no hay registros. Anota tu primer riego o medición.</p>';
    var all = rs.map(function (x) { return { k: "r", t: x.measured_at, x: x }; }).concat(ws.map(function (x) { return { k: "w", t: x.watered_at, x: x }; }));
    all.sort(function (a, b) { return new Date(b.t) - new Date(a.t); });
    var shown = (secs[curId] && secs[curId].histN) || HIST_FIRST, h = "";
    h += '<ul class="hist">' + all.slice(0, shown).map(function (e) {
      if (e.k === "w") return '<li class="hrow"><span class="hico w">' + DROP + '</span><div class="hmain"><b>Riego</b><div class="hsub">' + E(full(e.t)) + '</div>' + (e.x.note ? '<div class="hnote">' + E(e.x.note) + '</div>' : "") + '</div><button class="hdel" type="button" aria-label="Eliminar este riego" data-a="delw" data-id="' + E(e.x.id) + '">×</button></li>';
      var m = +e.x.moisture, tag = m < sp[2] ? "bajo el rango" : (m > sp[3] ? "sobre el rango" : "en rango");
      var pts = e.x.points && e.x.points.length ? " · Promedio de " + e.x.points.length + " puntos: " + e.x.points.map(function (v) { return pct(+v); }).join(" · ") + " %" : "";
      return '<li class="hrow"><span class="hico r">' + GAUGE + '</span><div class="hmain"><b>Humedad ' + pct(m) + '%</b>' + (gen ? '' : ' <span class="hok">· ' + tag + '</span>') + '<div class="hsub">' + E(full(e.t)) + (e.x.source === "sensor" ? " · Sensor" : pts || " · Medida con tu medidor") + '</div>' + (e.x.note ? '<div class="hnote">' + E(e.x.note) + '</div>' : "") + '</div><button class="hdel" type="button" aria-label="Eliminar esta medición" data-a="delr" data-id="' + E(e.x.id) + '">×</button></li>';
    }).join("") + "</ul>";
    if (all.length > shown) {
      var rest = all.length - shown;
      h += '<button class="btn2 hist-more" type="button" data-a="histmore">' + (shown === HIST_FIRST ? "Ver todo (" + all.length + ")" : "Ver más (quedan " + rest + ")") + '</button>';
    }
    return h;
  }

  // Gráfico: mediciones reales (línea sólida y puntos llenos) + estimación (línea punteada y punto hueco).
  function chart(sp, list, ws, es, gen) {
    var W = 320, H = 156, L = 30, R = 10, T = 10, B = 24, iw = W - L - R, ih = H - T - B;
    var t0 = +new Date(list[0].measured_at), t1 = +new Date(list[list.length - 1].measured_at);
    var pj = es && es.proj ? es.proj : null;
    if (pj) { t0 = Math.min(t0, +pj[0].t); t1 = Math.max(t1, +pj[1].t); }
    if (t1 - t0 < 864e5) { var mid = (t0 + t1) / 2; t0 = mid - 432e5; t1 = mid + 432e5; }
    function x(t) { return L + iw * (t - t0) / (t1 - t0); }
    function y(v) { return T + ih * (1 - v / 100); }
    var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Evolución de la humedad medida">';
    if (!gen) s += '<rect x="' + L + '" y="' + y(sp[3]).toFixed(1) + '" width="' + iw + '" height="' + (y(sp[2]) - y(sp[3])).toFixed(1) + '" rx="4" fill="var(--c-bg)"/>';
    [0, 50, 100].forEach(function (g) { s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(g).toFixed(1) + '" y2="' + y(g).toFixed(1) + '" stroke="var(--line)" stroke-width="1"/><text x="' + (L - 6) + '" y="' + (y(g) + 3.5).toFixed(1) + '" text-anchor="end" font-size="9.5" fill="var(--muted)">' + g + '</text>'; });
    ws.forEach(function (w) { var t = +new Date(w.watered_at); if (t < t0 || t > t1) return; s += '<line x1="' + x(t).toFixed(1) + '" x2="' + x(t).toFixed(1) + '" y1="' + T + '" y2="' + (T + ih) + '" stroke="var(--hum-bar)" stroke-width="1.5" stroke-dasharray="3 3"/>'; });
    var pts = list.map(function (r) { return x(+new Date(r.measured_at)).toFixed(1) + "," + y(+r.moisture).toFixed(1); });
    if (pts.length > 1) s += '<polyline points="' + pts.join(" ") + '" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
    if (pj) {
      var X0 = x(+pj[0].t).toFixed(1), Y0 = y(pj[0].v).toFixed(1), X1 = x(+pj[1].t).toFixed(1), Y1 = y(pj[1].v).toFixed(1);
      s += '<line x1="' + X0 + '" y1="' + Y0 + '" x2="' + X1 + '" y2="' + Y1 + '" stroke="var(--accent)" stroke-width="2.2" stroke-dasharray="5 5" stroke-linecap="round" opacity="0.75"/>';
      if (es.assumed) s += '<circle cx="' + X0 + '" cy="' + Y0 + '" r="4" fill="var(--field)" stroke="var(--accent)" stroke-width="2" stroke-dasharray="2 2"/>';
      s += '<circle cx="' + X1 + '" cy="' + Y1 + '" r="4.4" fill="var(--field)" stroke="var(--accent)" stroke-width="2"/>';
    }
    list.forEach(function (r, i) { var last = i === list.length - 1; s += '<circle cx="' + x(+new Date(r.measured_at)).toFixed(1) + '" cy="' + y(+r.moisture).toFixed(1) + '" r="' + (last ? 4.6 : 3.4) + '" fill="var(--accent)" stroke="var(--field)" stroke-width="1.5"/>'; });
    s += '<text x="' + L + '" y="' + (H - 6) + '" font-size="9.5" fill="var(--muted)">' + E(fecha(new Date(t0))) + '</text><text x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end" font-size="9.5" fill="var(--muted)">' + E(fecha(new Date(t1))) + '</text></svg>';
    return '<div class="chart-box">' + s + "</div>";
  }

  // ---------- hojas (diálogos desde abajo) ----------
  function openSheet(html) {
    var old = document.querySelector(".eva-sheet"), swap = !!old; // si ya había una hoja abierta, la nueva aparece sin volver a subir
    if (old) old.remove();
    var o = document.createElement("div"); o.className = "eva-sheet" + (swap ? " swap" : "");
    o.innerHTML = '<div class="eva-sheet-bg"></div><div class="eva-sheet-box" role="dialog" aria-modal="true">' + html + "</div>";
    document.body.appendChild(o); lockPage();
    o.querySelector(".eva-sheet-bg").addEventListener("click", closeSheet);
    var bx = o.querySelector(".eva-sheet-box"), y0 = null, dy = 0;
    bx.addEventListener("touchstart", function (e) { var t = e.touches[0]; y0 = bx.scrollTop <= 0 && t.clientY - bx.getBoundingClientRect().top < 56 ? t.clientY : null; dy = 0; }, { passive: true });
    bx.addEventListener("touchmove", function (e) { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); bx.style.transform = "translateY(" + dy + "px)"; e.preventDefault(); }, { passive: false });
    bx.addEventListener("touchend", function () { if (y0 == null) return; y0 = null; if (dy > 110) closeSheet(); else bx.style.transform = ""; });
    return bx;
  }
  function closeSheet() { var o = document.querySelector(".eva-sheet"); if (o) o.remove(); unlockPage(); }

  // Con una hoja abierta, la página de atrás queda fija (en iPhone "overflow: hidden" no basta) y al cerrar vuelve al mismo lugar.
  // lockOff: dónde empieza la página en la pantalla sin desplazar (incluye el margen de la muesca).
  var lockY = null, lockOff = 0;
  function lockPage() {
    if (lockY != null) return;
    var b = document.body, y = window.pageYOffset || 0;
    lockOff = b.getBoundingClientRect().top + y; lockY = y;
    b.style.top = (lockOff - y) + "px"; b.classList.add("eva-lock");
  }
  function unlockPage() {
    if (lockY == null) return;
    var y = lockY; lockY = null;
    document.body.classList.remove("eva-lock"); document.body.style.top = "";
    window.scrollTo(0, y);
  }
  // Teclado numérico: en iPhone no trae tecla "Siguiente", así que el botón del formulario se deja a la vista sobre el teclado.
  // focus: abre el teclado de inmediato (al pasar de un punto al siguiente sigue abierto, sin volver a tocar el campo).
  function keepBtn(f, inp, focus) {
    var btn = f.querySelector(".inst-btn"), t = null, vv = window.visualViewport;
    function show() {
      clearTimeout(t);
      t = setTimeout(function () { if (document.activeElement === inp && btn && btn.scrollIntoView) btn.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 320);
    }
    inp.addEventListener("focus", show);
    if (vv) vv.addEventListener("resize", function rs() { if (!document.body.contains(inp)) return vv.removeEventListener("resize", rs); if (document.activeElement === inp) show(); });
    if (focus) { try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); } }
  }
  // Mover la página: si hay una hoja abierta, se guarda para cuando se cierre
  function pageTo(y) {
    if (lockY == null) return window.scrollTo(0, y);
    lockY = y; document.body.style.top = (lockOff - y) + "px";
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });
  function msgIn(box, m) { var p = box.querySelector(".auth-msg"); if (p) { p.className = "auth-msg err"; p.textContent = m; } }
  function lock(btn, on) { if (btn) { btn.disabled = on; btn.style.opacity = on ? "0.6" : ""; } }

  // ---------- agregar planta: por nombre o con foto ----------
  var SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0"/><path d="M21 21l-6 -6"/></svg>';
  var WARN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9v4"/><path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z"/><path d="M12 16h.01"/></svg>';
  function rangoHTML(p) { return '<span class="rng">' + (sinSensor(p) ? "Solo cuidados" : p[2] + "–" + p[3] + "%") + "</span>"; }
  function head(title) {
    return '<div class="sh-h"><button class="g-back" type="button" data-x="back" aria-label="Volver">' + BACK + '</button><h2 class="sh-t">' + title + "</h2></div>";
  }
  function on(box, x, fn) { box.querySelectorAll('[data-x="' + x + '"]').forEach(function (b) { b.addEventListener("click", fn); }); }

  function sheetAdd() {
    var box = openSheet('<h2 class="sh-t">Agregar planta</h2><p class="auth-s sh-s">¿Cómo quieres encontrarla?</p>' +
      '<button class="way" type="button" data-x="text"><span class="way-ic">' + SEARCH + '</span><span><b>Buscar por nombre</b><small>Nombre común o científico</small></span></button>' +
      '<button class="way gold" type="button" data-x="photo"><span class="way-ic">' + CAM + '</span><span><b>Identificar con foto</b><small>Saca una foto o elígela de tu galería</small></span></button>');
    on(box, "text", function () { sheetSearch(); });
    on(box, "photo", idPick);
  }
  function idPick() { pickPhoto(sheetIdentify); }

  // Buscador: nombre, otros nombres y nombre científico, sin importar tildes. Si nada calza, busca parecidos (errores de tipeo).
  var idx = null;
  function words(s) { return N(s).split(/[^a-z0-9]+/).filter(Boolean); }
  function index() {
    if (!idx) idx = (window.PLANTS || []).map(function (p) {
      var d = DATA[p[0]] || {};
      var f = [{ k: 0, t: p[0] }].concat((d.sin || []).map(function (s) { return { k: 1, t: s }; }), d.sci ? [{ k: 2, t: d.sci }] : []);
      f.forEach(function (x) { x.w = words(x.t); });
      return { p: p, full: words(p[0]).join(" "), f: f };
    });
    return idx;
  }
  // Distancia entre palabras: letra de más, de menos, cambiada o dos letras invertidas
  function dist(a, b) {
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) {
      d[i] = [i];
      for (j = 1; j <= b.length; j++) {
        if (!i) { d[i][j] = j; continue; }
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[a.length][b.length];
  }
  function score(it, terms, fuzzy) {
    var sum = 0, hint = it.p[0];
    for (var i = 0; i < terms.length; i++) {
      var t = terms[i], best = 99, bh = hint;
      it.f.forEach(function (x) {
        x.w.forEach(function (w) {
          var s = 99;
          if (!fuzzy) s = w === t ? 0 : (w.indexOf(t) === 0 ? 1 : (t.length > 2 && w.indexOf(t) > 0 ? 3 : 99));
          else if (t.length > 3) {
            var max = t.length > 6 ? 2 : 1, e = Math.min(dist(t, w), w.length > t.length ? dist(t, w.slice(0, t.length)) + 0.5 : 99);
            if (e <= max + 0.5) s = e * 4;
          } else if (w.indexOf(t) === 0) s = 1;
          s += x.k * 0.4;
          if (s < best) { best = s; bh = x.t; }
        });
      });
      if (best > 90) return null;
      sum += best; hint = bh;
    }
    return { p: it.p, s: sum + (it.full === terms.join(" ") ? -2 : 0), hint: hint };
  }
  function buscar(q) {
    var terms = words(q);
    if (!terms.length) return { list: index().map(function (x) { return { p: x.p }; }), fuzzy: false };
    function run(fz) {
      return index().map(function (x) { return score(x, terms, fz); }).filter(Boolean)
        .sort(function (a, b) { return a.s - b.s || a.p[0].length - b.p[0].length; });
    }
    var r = run(false); if (r.length) return { list: r, fuzzy: false };
    r = run(true); return { list: r.slice(0, 8), fuzzy: r.length > 0 };
  }

  function sheetSearch(q0) {
    var PL = window.PLANTS || [];
    var box = openSheet(head("Buscar por nombre") +
      '<input class="auth-i" id="gq" type="search" placeholder="Por ejemplo: monstera" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Buscar planta por nombre">' +
      '<p class="sh-n" id="gnote" role="status" aria-live="polite"></p><ul class="g-pick" id="gpick"></ul>' +
      '<button class="id-alt" type="button" data-x="photo">No la encuentro: probar con foto</button>');
    var q = box.querySelector("#gq"), ul = box.querySelector("#gpick"), nt = box.querySelector("#gnote");
    // Las fotos se piden solo cuando la fila se ve, para no bajar cientos de imágenes
    var io = window.IntersectionObserver ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); fotos(e.target); } });
    }, { root: ul }) : null;
    function paint() {
      var r = buscar(q.value), out = r.list.slice(0, 60);
      nt.innerHTML = r.fuzzy ? "¿Quisiste decir <b>“" + E(r.list[0].hint) + "”</b>?" : (q.value.trim() ? "" : PL.length + " plantas en el catálogo");
      ul.innerHTML = out.length ? out.map(function (x) {
        var p = x.p, sci = (DATA[p[0]] || {}).sci || "", alt = x.hint && x.hint !== p[0] && x.hint !== sci ? "También: " + x.hint : "";
        return '<li class="c-' + catOfP(p) + '"><button type="button" data-i="' + PL.indexOf(p) + '"><span class="pphoto th" data-ref="' + E(p[0]) + '">' + LEAF + '</span>' +
          '<span class="nm"><b>' + E(p[0]) + "</b><i>" + E(sci) + "</i>" + (alt ? "<small>" + E(alt) + "</small>" : "") + "</span>" + rangoHTML(p) + "</button></li>";
      }).join("") : '<li class="g-none"><b>No encontré esa planta</b><span>Prueba con otro nombre o identifícala con una foto.</span></li>';
      ul.scrollTop = 0;
      if (io) { io.disconnect(); ul.querySelectorAll("li").forEach(function (li) { io.observe(li); }); }
    }
    q.value = q0 || ""; q.addEventListener("input", paint); paint();
    if (window.matchMedia && matchMedia("(pointer: fine)").matches) q.focus();
    on(box, "back", sheetAdd); on(box, "photo", idPick);
    ul.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-i]"), v = q.value;
      if (b) sheetAddName(PL[+b.getAttribute("data-i")], null, function () { sheetSearch(v); });
    });
  }

  // Foto -> función de Supabase (ahí vive la clave de Pl@ntNet) -> opciones para confirmar
  var ID_ERR = {
    sesion: ["Tu sesión se cerró", "Vuelve a entrar a tu cuenta para identificar plantas con foto."],
    foto: ["No pude leer esa foto", "Prueba con otra imagen."],
    limite_persona: ["Llegaste al máximo de hoy", "Son 10 fotos por persona al día. Mientras tanto puedes buscarla por nombre."],
    limite_total: ["Se acabaron las fotos de hoy", "EVA llegó a su límite diario de identificaciones. Prueba mañana o búscala por nombre."],
    nada: ["No reconocí la planta", "Prueba más cerca de una hoja o flor, con buena luz y sin otras plantas detrás."],
    red: ["No hay conexión", "Revisa tu internet e inténtalo de nuevo con la misma foto."],
    lento: ["Está tardando demasiado", "Inténtalo de nuevo en un momento."],
    servicio: ["No pude identificarla ahora", "El servicio no respondió. Inténtalo de nuevo o búscala por nombre."]
  };
  function idAsk(blob, signal) {
    var CFG = window.EVA_CONFIG || {};
    return getClient().then(function (c) { return c.auth.getSession(); }).then(function (r) {
      var t = r.data && r.data.session && r.data.session.access_token; if (!t) throw { k: "sesion" };
      var fd = new FormData(); fd.append("images", blob, "planta.jpg");
      return fetch(CFG.supabaseUrl + "/functions/v1/eva-identificar", { method: "POST", headers: { Authorization: "Bearer " + t, apikey: CFG.supabaseAnonKey }, body: fd, signal: signal })
        .catch(function () { throw { k: "red" }; });
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (d) {
        if (!res.ok) throw { k: ID_ERR[d.error] ? d.error : (res.status === 401 ? "sesion" : "servicio") };
        if (!d.results || !d.results.length) throw { k: "nada" };
        return d;
      });
    });
  }
  function photoTop(url) { return '<div class="pphoto sh-photo has"><img class="on" alt="Tu foto" src="' + url + '"></div>'; }
  function sheetIdentify(blob) {
    var url = URL.createObjectURL(blob), ctl = window.AbortController ? new AbortController() : null, over = false;
    var row = '<li class="sk-row"><span class="skel sk-th"></span><span class="sk-tx"><span class="skel"></span><span class="skel"></span></span></li>';
    var box = openSheet(photoTop(url) + '<div class="id-wait" role="status"><h2 class="sh-t">Identificando tu planta…</h2><p class="auth-s sh-s">Suele tardar unos segundos</p></div>' +
      '<ul class="g-pick" aria-hidden="true">' + row + row + row + '</ul><button class="id-alt" type="button" data-x="cancel">Cancelar</button>');
    // Termina una sola vez: con respuesta, con error, por tiempo o porque la persona canceló o cerró la hoja
    function end(fn) { if (over) return; over = true; clearTimeout(tm); if (box.isConnected) fn(); }
    var tm = setTimeout(function () { end(function () { idError("lento", blob, url); }); if (ctl) ctl.abort(); }, 35000);
    on(box, "cancel", function () { end(sheetAdd); if (ctl) ctl.abort(); });
    idAsk(blob, ctl ? ctl.signal : undefined).then(function (d) { end(function () { sheetChoose(d, blob, url); }); })
      .catch(function (e) { end(function () { idError(e && ID_ERR[e.k] ? e.k : "servicio", blob, url); }); });
  }
  function idError(k, blob, url) {
    var m = ID_ERR[k], again = k === "red" || k === "lento" || k === "servicio", byName = k.indexOf("limite") === 0;
    var main = k === "sesion" ? ["close", "ENTENDIDO"] : (byName ? ["text", "BUSCAR POR NOMBRE"] : (again ? ["again", "REINTENTAR"] : ["photo", "PROBAR OTRA FOTO"]));
    var box = openSheet(photoTop(url) + '<div class="id-err" role="alert"><span class="warn-ic">' + WARN + '</span><h2 class="sh-t">' + m[0] + '</h2><p class="auth-s">' + m[1] + "</p></div>" +
      '<button class="inst-btn" type="button" data-x="' + main[0] + '"><span>' + main[1] + "</span></button>" +
      (k !== "sesion" && !byName ? '<button class="id-alt" type="button" data-x="text">Buscar por nombre</button>' : ""));
    on(box, "close", closeSheet); on(box, "again", function () { sheetIdentify(blob); }); on(box, "photo", idPick); on(box, "text", function () { sheetSearch(); });
  }
  function sheetChoose(d, blob, url) {
    var seen = {}, opts = [];
    d.results.forEach(function (r) {
      var sp = r.species || {}, i = window.evaMatchPlant ? window.evaMatchPlant(sp) : -1, p = i > -1 ? window.PLANTS[i] : null;
      var sci = sp.scientificNameWithoutAuthor || "", name = p ? p[0] : ((sp.commonNames || [])[0] || sci), s = Math.round((r.score || 0) * 100);
      if (!sci || seen[name] || opts.length > 4 || (opts.length && s < 1)) return;
      seen[name] = 1; opts.push({ p: p, sci: sci, name: name.charAt(0).toUpperCase() + name.slice(1), s: s, im: r.images && r.images[0] && r.images[0].url || null });
    });
    if (!opts.length) return idError("nada", blob, url);
    function back() { sheetChoose(d, blob, url); }
    var box = openSheet('<h2 class="sh-t">¿Cuál es tu planta?</h2><p class="auth-s sh-s">' + (opts[0].s < 60 ? "No estoy seguro. Compara bien y toca la correcta." : "Compara y toca la correcta.") + '</p>' +
      '<div class="pphoto sh-mine has"><img class="on" alt="Tu foto" src="' + url + '"></div><ul class="g-pick id-pick">' +
      opts.map(function (o, i) {
        return '<li><button type="button" data-i="' + i + '"><span class="pphoto th"' + (!o.im && o.p ? ' data-ref="' + E(o.p[0]) + '"' : "") + ">" + LEAF + '</span>' +
          '<span class="nm"><b>' + E(o.name) + "</b><i>" + E(o.sci) + "</i>" + (o.p ? "" : "<small>No está en el catálogo</small>") + '<span class="conf" aria-hidden="true"><span style="width:' + Math.max(2, o.s) + '%"></span></span></span>' +
          '<span class="pc">' + (o.s < 1 ? "&lt;1" : o.s) + "%</span></button></li>";
      }).join("") + '</ul><button class="id-alt" type="button" data-x="photo">Ninguna: probar otra foto</button><p class="id-credit">Identificación con <a href="https://plantnet.org" target="_blank" rel="noopener">Pl@ntNet</a>' +
      (d.quedan != null ? " · te " + (d.quedan === 1 ? "queda 1 foto" : "quedan " + E(d.quedan) + " fotos") + " hoy" : "") + "</p>");
    fotos(box);
    box.querySelectorAll("button[data-i]").forEach(function (b) {
      var o = opts[+b.getAttribute("data-i")];
      if (o.im) showImg(b.querySelector(".pphoto"), o.im.s || o.im.m || o.im.o, "Foto de referencia de " + o.name);
      b.addEventListener("click", function () { if (o.p) sheetAddName(o.p, blob, back); else sheetBasic(o, blob, url, back); });
    });
    on(box, "photo", idPick);
  }
  // Especie que no está en el catálogo: se guarda con su nombre científico y un rango general (30–60%)
  // Si ya tienes esa especie, sugiere un nombre para distinguirlas ("Potus 2"); es solo una sugerencia, se puede cambiar o borrar.
  // Devuelve "" si es la primera de esa especie.
  function suggestName(species, base) {
    var mine = plants.filter(function (q) { return q.species === species; });
    if (!mine.length) return "";
    base = String(base || species).replace(/\s*\([^)]*\)\s*$/, "").trim().slice(0, 55) || String(species).slice(0, 55);
    var used = {}; plants.forEach(function (q) { used[N(q.nickname || q.species)] = 1; });
    for (var k = mine.length + 1; k < 1000; k++) { var s = base + " " + k; if (!used[N(s)]) return s; }
    return "";
  }
  function nameField(sug) {
    return '<label class="auth-l">Ponle un nombre (opcional)<input class="auth-i" name="nick" maxlength="60" placeholder="Ej: Monstera del living" autocomplete="off" value="' + E(sug) + '"></label>' +
      (sug ? '<p class="auth-h nick-h">Ya tienes esta especie. Te sugerimos este nombre para distinguirlas; puedes cambiarlo o borrarlo.</p>' : '');
  }
  function sheetBasic(o, blob, url, back) {
    var sug = suggestName(o.sci.slice(0, 80), o.name);
    var box = openSheet((potCols ? flowHTML(1) : '') + '<h2 class="sh-t" style="margin-bottom:2px">' + E(o.name) + '</h2><p class="psci">' + E(o.sci) + "</p>" + photoTop(url) +
      '<p class="nosens">' + WARN + "<span>Esta especie aún no está en el catálogo. Puedes agregarla con un rango general de <b>30–60%</b>, que no es específico de ella.</span></p>" + (sug ? nameField(sug) : '') +
      (potCols ? '<h3 class="pot-sec">Háblanos de tu maceta</h3>' + potQ(null) + '<p class="auth-msg" role="status" aria-live="polite"></p>' : '') +
      '<button class="inst-btn" type="button" data-x="go"><span>AGREGAR Y MEDIR</span></button><button class="id-alt" type="button" data-x="back">Elegir otra planta</button>');
    on(box, "back", back);
    var pot = box.querySelector(".pot-q") ? bindPotQ(box) : null;
    on(box, "go", function () {
      if (pot && (pot.hole == null || !pot.size)) return msgIn(box, "Responde las dos preguntas de la maceta.");
      var nf = box.querySelector("[name=nick]"), own = nf ? nf.value.trim().slice(0, 60) : "";
      savePlant(o.sci.slice(0, 80), own || (o.name !== o.sci ? o.name.slice(0, 60) : null), blob, box.querySelector('[data-x="go"]'), pot);
    });
  }
  // pot: { hole, size } de las preguntas de la maceta (si las columnas existen)
  function savePlant(species, nick, shot, btn, pot) {
    lock(btn, true);
    var row = { species: species, nickname: nick };
    if (pot && potCols) { row.pot_hole = pot.hole; row.pot_size = pot.size; row.pot_asked = true; }
    getClient().then(function (c) { return c.from("user_plants").insert(row).select().single(); }).then(function (r) {
      if (r.error) throw r.error;
      var np = r.data; plants.push(np);
      // Con sensor: va a la ficha y sigue directo con la primera medición. Sin sensor (Venus, Nepenthes, berro): como antes.
      function next(msg) {
        if (sinSensor(spOf(np))) { closeSheet(); render(); toast(msg || "Planta agregada"); return; }
        listY = 0; showFicha(np.id); sheetMeasure(np.id, { first: true });
        if (msg) toast(msg);
      }
      if (!shot) return next();
      return uploadPhoto(np, shot).then(function () { next(); })
        .catch(function () { next("Planta agregada, pero la foto no se pudo subir. Añádela desde su ficha."); });
    }).catch(function (er) { lock(btn, false); fail(er); });
  }

  // preset: foto opcional que viene de la identificación con Pl@ntNet
  // back: a dónde vuelve "Elegir otra planta" (resultados o búsqueda)
  function sheetAddName(p, preset, back) {
    var d = DATA[p[0]] || {}, c = catOfP(p), conPot = potCols && !sinSensor(p);
    var box = openSheet((conPot ? flowHTML(1) : '') + '<div class="c-' + c + '"><h2 class="sh-t" style="margin-bottom:2px">' + E(p[0]) + '</h2><p class="psci">' + E(d.sci || "") + (sinSensor(p) ? ' · solo cuidados' : ' · rango ideal <b>' + p[2] + "–" + p[3] + '%</b>') + '</p></div>' + notaHTML(p) +
      '<div class="pphoto sh-photo empty" id="gph">' + LEAF + '</div>' +
      '<button class="btn2 ph-add" type="button" data-x="photo">' + CAM + '<span>Añadir foto de tu planta</span></button>' +
      '<p class="ph-hint">Opcional. Puedes agregarla o cambiarla después.</p>' +
      '<button class="id-alt" type="button" data-x="nophoto" hidden>No usar esta foto</button>' +
      '<form novalidate>' + (conPot ? '<h3 class="pot-sec">Háblanos de tu maceta</h3>' + potQ(null) : '') + nameField(suggestName(p[0], p[0])) +
      '<p class="auth-msg" role="status" aria-live="polite"></p><button class="inst-btn" type="submit"><span>' + (sinSensor(p) ? "AGREGAR A MIS PLANTAS" : "GUARDAR Y MEDIR") + '</span></button></form>' +
      '<button class="id-alt" type="button" data-x="again">Elegir otra planta</button>');
    var shot = null, gph = box.querySelector("#gph"), pbtn = box.querySelector('[data-x="photo"]');
    var hint = box.querySelector(".ph-hint"), nob = box.querySelector('[data-x="nophoto"]');
    function setShot(blob, txt) {
      var o = gph.querySelector("img"); if (o) o.remove();
      shot = blob; gph.classList.toggle("empty", !blob); gph.classList.remove("has");
      if (blob) showImg(gph, URL.createObjectURL(blob), "Tu foto");
      pbtn.querySelector("span").textContent = blob ? "Cambiar foto" : "Añadir foto de tu planta";
      hint.textContent = txt; nob.hidden = !blob;
    }
    if (preset) setShot(preset, "Es la foto que identificaste. Puedes cambiarla o no usarla.");
    nob.addEventListener("click", function () { setShot(null, "Opcional. Puedes agregarla o cambiarla después."); });
    pbtn.addEventListener("click", function () {
      pickPhoto(function (blob) { setShot(blob, "Opcional. Puedes cambiarla después."); });
    });
    box.querySelector('[data-x="again"]').addEventListener("click", back || sheetAdd);
    var pot = box.querySelector(".pot-q") ? bindPotQ(box) : null;
    box.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      if (pot && (pot.hole == null || !pot.size)) return msgIn(box, "Responde las dos preguntas de la maceta.");
      savePlant(p[0], box.querySelector("[name=nick]").value.trim() || null, shot, box.querySelector("button[type=submit]"), pot);
    });
  }

  // Un solo formulario: riego y/o humedad, con una sola fecha (por defecto ahora, escondida tras "Cambiar fecha").
  // opt.measure: viene de "Anotar humedad" (la casilla de humedad parte marcada).
  function sheetRegister(id, opt) {
    opt = opt || {};
    var p = findPlant(id), sp = spOf(p), sin = sinSensor(sp), t0 = localInput(new Date());
    var box = openSheet('<h2 class="sh-t">Registrar</h2><p class="auth-s">' + E(p.nickname || p.species) + (sin ? '' : general(p) ? ' · rango general' : ' · rango ideal <b>' + sp[2] + "–" + sp[3] + '%</b>') + '</p>' +
      '<form novalidate>' +
      '<label class="rg-opt"><input type="checkbox" name="w"' + (opt.water || sin ? " checked" : "") + '><span class="rg-box" aria-hidden="true"></span><span class="rg-l">' + DROP + 'Regué</span></label>' +
      (usesPot(p) && riegoTxt(p) ? '<div class="pot-box rg-riego"' + (opt.water ? "" : " hidden") + '><div class="pot-h"><b>Cómo regar</b></div><p class="pot-tags">' + E(potTags(p)) + '</p>' + riegoHTML(p) + '</div>' : '') +
      '<label class="rg-opt"' + (sin ? " hidden" : "") + '><input type="checkbox" name="mm"' + (opt.measure ? " checked" : "") + '><span class="rg-box" aria-hidden="true"></span><span class="rg-l">' + GAUGE + 'Medí la humedad</span></label>' +
      '<div class="rg-pct"' + (opt.measure ? "" : " hidden") + '><details class="more rg-how"><summary>¿Cómo medir correctamente?</summary><div class="panel"></div></details>' +
      '<label class="auth-l">Humedad que marca tu medidor (%)<input class="auth-i rg-num" name="m" type="text" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="55"></label>' +
      '<input class="rg-range" type="range" min="0" max="100" step="1" value="50" aria-label="Deslizar para elegir la humedad"></div>' +
      '<p class="rg-when">Fecha: <b>Ahora</b> · <button class="rg-link" type="button" data-x="when">Cambiar fecha</button></p>' +
      '<label class="auth-l rg-t" hidden>Fecha y hora<input class="auth-i" name="t" type="datetime-local" value="' + t0 + '" max="' + localInput(new Date(Date.now() + 6e4)) + '"></label>' +
      '<label class="auth-l">Nota (opcional)<input class="auth-i" name="n" maxlength="300" autocomplete="off" placeholder="Ej: con abono, hojas caídas"></label>' +
      '<p class="auth-msg" role="status" aria-live="polite"></p><button class="inst-btn" type="submit"><span>GUARDAR</span></button></form>');
    var f = box.querySelector("form"), pctBox = box.querySelector(".rg-pct"), range = box.querySelector(".rg-range");
    if (f.querySelector("[name=m]")) keepBtn(f, f.querySelector("[name=m]"), false);
    var pasos = document.querySelector(".measure .m-body"); if (pasos) box.querySelector(".rg-how .panel").appendChild(pasos.cloneNode(true));
    range.addEventListener("input", function () { f.m.value = range.value; });
    f.m.addEventListener("input", function () { var n = parseFloat(f.m.value.replace(",", ".")); if (n >= 0 && n <= 100) range.value = n; });
    f.mm.addEventListener("change", function () { pctBox.hidden = !f.mm.checked; });
    var rgRiego = box.querySelector(".rg-riego");
    if (rgRiego) f.w.addEventListener("change", function () { rgRiego.hidden = !f.w.checked; });
    box.querySelector('[data-x="when"]').addEventListener("click", function () {
      box.querySelector(".rg-when").hidden = true; box.querySelector(".rg-t").hidden = false; f.t.focus();
    });
    function note(t, m) { var el = box.querySelector(".auth-msg"); el.className = "auth-msg " + t; el.textContent = m; }
    var wSaved = false; // el riego ya quedó guardado en un intento anterior (falló solo la humedad)
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var doW = f.w.checked, doM = f.mm.checked, v = null;
      if (!doW && !doM) return note("err", sin ? "Marca “Regué”." : "Marca “Regué”, “Medí la humedad” o ambas.");
      if (doM) { v = parseFloat(String(f.m.value).trim().replace(",", ".")); if (isNaN(v) || v < 0 || v > 100) return note("err", "Escribe la humedad: un número entre 0 y 100."); }
      var when = f.t.value === t0 ? new Date() : new Date(f.t.value); // si no cambió la hora, se usa el instante exacto
      if (!f.t.value || isNaN(when)) return note("err", "Revisa la fecha y la hora.");
      if (when.getTime() > Date.now() + 6e4) return note("err", "La fecha no puede ser futura.");
      var txt = f.n.value.trim() || null, btn = f.querySelector("button[type=submit]"), c, wOk = false, wRow = null, first = false;
      lock(btn, true);
      getClient().then(function (cl) {
        c = cl;
        if (!doW) return null;
        return c.from("waterings").insert({ plant_id: id, watered_at: when.toISOString(), note: txt }).select().single().then(function (r) {
          if (r.error) throw { stage: "w", e: r.error };
          addWater(id, r.data); wOk = wSaved = true; wRow = r.data; first = firstWater(id, r.data);
        }, function (er) { throw { stage: "w", e: er }; });
      }).then(function () {
        if (!doM) return null;
        // con riego y humedad a la vez, la medición queda 1 segundo después: así se lee "regué y luego medí"
        var t = doW || wSaved ? new Date(when.getTime() + 1000) : when;
        return c.from("readings").insert({ plant_id: id, moisture: v, measured_at: t.toISOString(), note: txt }).select().single().then(function (r) {
          if (r.error) throw { stage: "m", e: r.error };
          addRead(id, r.data); maybeAfter(id, r.data);
        }, function (er) { throw { stage: "m", e: er }; });
      }).then(function () {
        closeSheet(); render();
        if (first && wRow) return sheetFirstWater(id, wRow.id);
        toast(doW && doM ? "Riego y humedad guardados" : (doW ? "Riego guardado" : "Humedad guardada"));
      }).catch(function (x) {
        lock(btn, false);
        var why = errText(x && x.e ? x.e : x);
        if (x && x.stage === "m" && wOk) {
          // El riego quedó guardado y la humedad no: se avisa y se desmarca el riego para no repetirlo al reintentar
          render(); f.w.checked = false;
          note("err", "Se guardó el riego, pero NO la humedad (" + why + "). Toca Guardar para intentar de nuevo solo la humedad.");
        } else {
          note("err", (doW && doM ? "No se guardó nada: ni el riego ni la humedad (" : "No se guardó (") + why + "). Inténtalo de nuevo.");
        }
      });
    });
  }
  function errText(e) {
    var m = ((e && e.message) || "").toLowerCase();
    return m.indexOf("fetch") > -1 || m.indexOf("network") > -1 ? "sin conexión" : "error del servidor";
  }
  function addRead(id, row) {
    (reads[id] = reads[id] || []).push(row);
    reads[id].sort(function (a, b) { return new Date(b.measured_at) - new Date(a.measured_at); });
  }

  // ---------- Medir humedad en 3 puntos ----------
  // Pide los 3 valores uno por uno y guarda el promedio como UNA medición en "readings" (la misma tabla del historial y la estimación).
  // Los 3 valores van en la columna "points" si existe (ver supabase-mediciones.sql); si aún no existe, se guarda solo el promedio.
  var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5l10 -10"/></svg>';
  // El mismo dibujo de la guía "Cómo medir correctamente", con el punto que toca resaltado
  function potSVG(st) {
    var src = document.querySelector(".measure .pot"); if (!src) return "";
    var s = src.cloneNode(true); s.removeAttribute("role"); s.removeAttribute("aria-label"); s.setAttribute("aria-hidden", "true");
    var g = s.querySelectorAll(".pt");
    for (var i = 0; i < g.length; i++) g[i].setAttribute("class", "pt" + (st[i] ? " " + st[i] : ""));
    return s.outerHTML;
  }
  // Escala del medidor: menos de 20 % seco, de 20 a 50 % medio, más de 50 % húmedo
  function palabra(v) { return v < 20 ? ["Seco", "seco"] : (v <= 50 ? ["Medio", "mod"] : ["Húmedo", "hum"]); }
  function insertReading(c, row) {
    return c.from("readings").insert(row).select().single().then(function (r) {
      var er = r.error;
      if (er && row.points && (er.code === "PGRST204" || /points/i.test(er.message || ""))) {
        var sin = {}; for (var k in row) if (k !== "points") sin[k] = row[k];
        return c.from("readings").insert(sin).select().single();
      }
      return r;
    });
  }
  // Indicador de pasos al crear una planta: maceta → medición → riego (n = 4: todo listo)
  var FLOW = ["Maceta", "Medición", "Riego"];
  function flowHTML(n) {
    return '<div class="flow" role="img" aria-label="' + (n > 3 ? "Listo" : "Paso " + n + " de 3: " + FLOW[n - 1]) + '"><p class="flow-t">' +
      (n > 3 ? "Listo" : "Paso " + n + " de 3 · " + FLOW[n - 1]) + '</p><ol class="flow-b" aria-hidden="true">' +
      FLOW.map(function (l, k) { return '<li class="' + (k + 1 < n ? "ok" : (k + 1 === n ? "on" : "")) + '"><i></i><span>' + l + '</span></li>'; }).join("") + '</ol></div>';
  }
  // Escala del medidor (seco · medio · húmedo) con la marca del promedio
  function scaleHTML(v, tone) {
    var seg = ["seco", "mod", "hum"].map(function (t) { return '<i class="' + t + (t === tone ? " on" : "") + '"></i>'; }).join("");
    return '<div class="m3-scale ' + tone + '" aria-hidden="true"><div class="m3-sc-b">' + seg + '<b style="left:' + Math.max(0, Math.min(100, v)) + '%"></b></div>' +
      '<div class="m3-sc-l"><span>Seco</span><span>Medio</span><span>Húmedo</span></div></div>';
  }

  // "Medir humedad": pide 3 puntos y guarda el promedio.
  // opt.first: primera medición de la planta (al crearla o desde "Falta la primera medición" en la ficha):
  //   título "Midamos tu…", botón "Medir más tarde" y, según el resultado, "Riega ahora" (con "Listo, regué")
  //   o "Todavía no necesita agua".
  function sheetMeasure(id, opt) {
    opt = opt || {};
    var p = findPlant(id); if (!p) return;
    var sp = spOf(p), gen = general(p), mn = sp[2], mx = sp[3], vals = [], i = 0, dir = 1, first = !!opt.first;
    var name = p.nickname || p.species, steps = first && usesPot(p) && potKnown(p);
    var rng = (gen ? "rango general" : "rango ideal") + " (" + mn + "–" + mx + "%)";
    var pa = afterPend(p), aviso = !pa ? ''
      : !pa.ready ? '<p class="nosens m3-warn">' + WARN + '<span><b>Espera al menos 30 minutos después de regar antes de medir.</b> Podrás medir desde las ' + E(horaFin(pa.at)) + '</span></p>'
      : '<p class="after-note">' + GAUGE + '<span>Esta medición quedará como la humedad <b>después de regar</b> de tu planta.</span></p>';
    var head = first
      ? (steps ? flowHTML(2) : '') + '<h2 class="sh-t">Midamos tu ' + E(name) + '</h2><p class="auth-s">Así EVA sabe cómo está la tierra hoy y si toca regar.</p>'
      : '<h2 class="sh-t">Medir humedad</h2><p class="auth-s">' + E(name) + ' · ' + (gen ? 'rango general' : 'rango ideal') + ' <b>' + mn + '–' + mx + '%</b></p>';
    var box = openSheet(head + aviso + '<div class="m3"></div>');
    var body = box.querySelector(".m3");
    function pane(html) { body.innerHTML = '<div class="m3-pane' + (dir < 0 ? " back" : "") + '">' + html + '</div>'; }
    function setFlow(n) { var fl = box.querySelector(".flow"); if (fl) fl.outerHTML = flowHTML(n); }
    function ask(focus) {
      var st = [0, 1, 2].map(function (k) { return k < i ? "ok" : (k === i ? "on" : "wait"); });
      var chips = [0, 1, 2].map(function (k) { return '<li class="' + st[k] + '">Punto ' + (k + 1) + (k < i ? ": " + pct(vals[k]) + "%" : "") + '</li>'; }).join("");
      var tip = i === 0
        ? "Introduce el medidor a 8 cm de profundidad, entre el tallo y el borde (nunca pegado al borde), y toca el botón del sensor."
        : "Retíralo, limpia la punta y mide en otro punto, como muestra el dibujo. No uses el mismo hoyo.";
      pane('<div class="m3-pot">' + potSVG(st) + '</div><ol class="m3-chips" aria-hidden="true">' + chips + '</ol>' +
        '<form novalidate><p class="m3-step">Punto ' + (i + 1) + ' de 3</p><p class="m3-tip">' + tip + '</p>' +
        '<label class="auth-l">¿Qué marca tu medidor? (%)<input class="auth-i rg-num" name="v" type="text" inputmode="decimal" enterkeyhint="' + (i < 2 ? "next" : "done") + '" autocomplete="off" placeholder="0 a 100"></label>' +
        '<p class="auth-msg" role="status" aria-live="polite"></p>' +
        '<button class="inst-btn" type="submit"><span>' + (i < 2 ? "SIGUIENTE PUNTO" : "VER RESULTADO") + '</span></button>' +
        (i ? '<button class="id-alt" type="button" data-x="prev">Corregir el punto ' + i + '</button>'
           : (first ? '' : '<button class="id-alt" type="button" data-x="other">Anotar un solo valor, con riego o en otra fecha</button>')) +
        (first ? '<button class="id-alt m3-later" type="button" data-x="later">Medir más tarde</button>' : '') + '</form>');
      var f = body.querySelector("form"), inp = f.querySelector("[name=v]");
      if (vals[i] != null) inp.value = pct(vals[i]);
      keepBtn(f, inp, focus);
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var raw = inp.value.trim().replace(",", "."), n = raw === "" ? NaN : Number(raw);
        if (!isFinite(n) || n < 0 || n > 100) { msgIn(f, "Escribe un número entre 0 y 100."); inp.focus(); return; }
        vals[i] = Math.round(n * 10) / 10; dir = 1;
        if (i < 2) { i++; ask(true); } else result();
      });
      on(f, "prev", function () { i--; dir = -1; ask(true); });
      on(f, "other", function () { sheetRegister(id, { measure: true }); });
      on(f, "later", closeSheet);
    }
    function result() {
      var avg = Math.round((vals[0] + vals[1] + vals[2]) / 3 * 10) / 10, w = palabra(avg), saved = false;
      var top = '<div class="m3-res"><p class="m3-big ' + w[1] + '">' + pct(avg) + '<span>%</span></p><p class="m3-word ' + w[1] + '">' + w[0] + '</p>' +
        scaleHTML(avg, w[1]) + '<p class="m3-pts">Promedio de ' + vals.map(pct).join(" · ") + ' %</p>';
      var row = { plant_id: id, moisture: avg, measured_at: new Date().toISOString(), points: vals.slice() }, btn, m;
      if (first) {
        pane(top + '<p class="auth-msg" role="status" aria-live="polite"></p><div class="m3-act"></div></div>');
      } else {
        var ver = avg < mn ? ["go", DROP, "Toca regar", "El promedio está bajo su " + rng + "."]
          : avg > mx ? ["wet", DROP, "No riegues todavía", "Está sobre su " + rng + ". Deja que la tierra se seque un poco."]
          : ["ok", CHECK, "No hace falta regar", "Está dentro de su " + rng + "."];
        if (gen) ver[3] += " Esta especie no está en el catálogo: es una referencia general.";
        pane(top + '<div class="m3-ver ' + ver[0] + '">' + ver[1] + '<div><b>' + ver[2] + '</b><span>' + E(ver[3]) + '</span></div></div>' +
          (ver[0] === "go" && usesPot(p) && riegoTxt(p) ? '<div class="pot-box due m3-riego"><div class="pot-h"><b>Así se riega</b></div><p class="pot-tags">' + E(potTags(p)) + '</p>' + riegoHTML(p) + '</div>' : '') +
          '<p class="auth-msg" role="status" aria-live="polite"></p>' +
          '<button class="inst-btn" type="button" data-x="done"><span>LISTO</span></button>' +
          '<button class="id-alt" type="button" data-x="again">Medir de nuevo</button></div>');
        btn = body.querySelector('[data-x="done"]');
        btn.addEventListener("click", function () { if (saved) closeSheet(); else save(); });
        on(body, "again", function () { vals = []; i = 0; dir = -1; ask(); });
      }
      m = body.querySelector(".auth-msg");
      // Primera medición: según el resultado, "Riega ahora" o "Todavía no necesita agua"
      function firstActs() {
        var act = body.querySelector(".m3-act");
        if (avg < mn) {
          setFlow(steps ? 3 : 0);
          // Una sola tarjeta: "Riega ahora", por qué, y cómo regar según su maceta
          act.innerHTML = '<div class="pot-box due m3-riego"><div class="pot-h"><b>Riega ahora</b></div><p class="pot-tags">' + E("El promedio está bajo su " + rng + ".") +
            (usesPot(p) && riegoTxt(p) ? " " + E(potTags(p)) + ".</p>" + riegoHTML(p) : "</p>") + '</div>' +
            '<button class="inst-btn" type="button" data-x="watered">' + DROP + '<span>LISTO, REGUÉ</span></button>' +
            '<button class="id-alt m3-later" type="button" data-x="notyet">Regaré más tarde</button>';
          on(act, "watered", function () { doWater(id, act.querySelector('[data-x="watered"]'), true, steps); });
          on(act, "notyet", closeSheet);
        } else {
          setFlow(steps ? 4 : 0);
          act.innerHTML = '<div class="m3-ver ok">' + CHECK + '<div><b>Todavía no necesita agua</b><span>EVA te avisará cuando tenga sed.</span></div></div>' +
            '<button class="inst-btn" type="button" data-x="see"><span>VER MI PLANTA</span></button>';
          on(act, "see", closeSheet);
        }
      }
      function save() {
        m.className = "auth-msg"; m.textContent = "Guardando…"; lock(btn, true);
        if (first) body.querySelector(".m3-act").innerHTML = "";
        getClient().then(function (c) { return insertReading(c, row); }).then(function (r) {
          if (r.error) throw r.error;
          addRead(id, r.data); saved = true; var aft = maybeAfter(id, r.data); render();
          var nota = box.querySelector(".after-note, .m3-warn"); if (nota) nota.remove();
          m.className = "auth-msg ok";
          m.textContent = first ? "Primera medición guardada." : (aft ? "Guardado en el historial y como humedad después de regar." : "Guardado en el historial.");
          if (first) return firstActs();
          lock(btn, false); btn.querySelector("span").textContent = "LISTO";
        }).catch(function (er) {
          m.className = "auth-msg err"; m.textContent = "No se guardó (" + errText(er) + "). Toca Reintentar.";
          if (first) {
            var act = body.querySelector(".m3-act");
            act.innerHTML = '<button class="inst-btn" type="button" data-x="retry"><span>REINTENTAR</span></button><button class="id-alt m3-later" type="button" data-x="later">Medir más tarde</button>';
            on(act, "retry", save); on(act, "later", closeSheet);
            return;
          }
          lock(btn, false); btn.querySelector("span").textContent = "REINTENTAR";
        });
      }
      save();
    }
    ask();
  }

  // ---------- Maceta (hoyo y tamaño), cómo regar y humedad después del primer riego ----------
  // Usa columnas nuevas de user_plants (supabase-maceta.sql). Si aún no existen, todo esto queda oculto y la app funciona como antes.
  // No aplica a las plantas sin sensor (Venus atrapamoscas, Nepenthes, berro): su ficha de cuidados ya dice cómo regarlas.
  var potCols = false, potAsked = {};
  var POT_SIZES = [["chica", "Chica", "hasta 15 cm"], ["mediana", "Mediana", "15 a 25 cm"], ["grande", "Grande", "más de 25 cm"]];
  var AFTER_WAIT = 30 * 6e4, AFTER_WINDOW = 48 * 36e5; // medir desde 30 min después del primer riego, hasta 48 h
  function usesPot(p) { return potCols && !!p && !sinSensor(spOf(p)); }
  function potKnown(p) { return p.pot_hole != null && !!p.pot_size; }
  function needsPot(p) { return usesPot(p) && !potKnown(p) && !p.pot_asked && !potAsked[p.id]; }
  function potTags(p) {
    var s = POT_SIZES.filter(function (x) { return x[0] === p.pot_size; })[0];
    return "Maceta " + (p.pot_hole ? "con hoyo" : "sin hoyo") + (s ? " · " + s[1].toLowerCase() + " (" + s[2] + ")" : "");
  }
  function riegoTxt(p) {
    if (!potKnown(p)) return null;
    if (p.pot_hole) return { main: "Riega despacio hasta que salga un poco de agua por abajo. A los 15 minutos, bota el agua que quede en el plato." };
    return { main: { chica: "Riega con medio vaso de agua (aprox. 125 ml).", mediana: "Riega con un vaso de agua (aprox. 250 ml).", grande: "Riega con unos 500 ml de agua." }[p.pot_size],
      extra: "Tu maceta no tiene hoyo: usa solo esta cantidad, porque el agua que sobra se queda abajo y puede pudrir las raíces." };
  }
  function riegoHTML(p) {
    var t = riegoTxt(p); if (!t) return "";
    return '<p class="pot-i">' + DROP + '<span>' + E(t.main) + '</span></p>' + (t.extra ? '<p class="pot-w">' + WARN + '<span>' + E(t.extra) + '</span></p>' : '');
  }
  // Ficha: "Cómo regar" (due: toca regar, va arriba de los botones y resaltado)
  function potBox(p, due) {
    if (!usesPot(p)) return "";
    var k = potKnown(p);
    return '<div class="pot-box' + (due && k ? " due" : "") + '"><div class="pot-h"><b>' + (due && k ? "Toca regar: así" : "Cómo regar") + '</b>' +
      '<button class="id-alt" type="button" data-a="pot">' + (k ? "Editar maceta" : "Indicar maceta") + '</button></div>' +
      (k ? '<p class="pot-tags">' + E(potTags(p)) + '</p>' + riegoHTML(p) : '<p class="pot-i none">Indica si su maceta tiene hoyo y su tamaño, y EVA te dirá cuánta agua usar.</p>') + '</div>';
  }
  // Preguntas con botones grandes (al agregar la planta, al editar y la primera vez en plantas que ya existían)
  function potQ(p) {
    var h = p ? p.pot_hole : null, s = p ? p.pot_size : null;
    return '<div class="pot-q"><p class="pot-l" id="pqh">¿Tu maceta tiene hoyo abajo?</p><div class="seg seg2" role="group" aria-labelledby="pqh">' +
      [[true, "Sí"], [false, "No"]].map(function (o) { return '<button class="seg-b" type="button" data-k="hole" data-v="' + o[0] + '" aria-pressed="' + (h === o[0]) + '">' + o[1] + '</button>'; }).join("") + '</div>' +
      '<p class="pot-l" id="pqs">¿De qué tamaño es la maceta?</p><div class="seg seg3" role="group" aria-labelledby="pqs">' +
      POT_SIZES.map(function (o) { return '<button class="seg-b" type="button" data-k="size" data-v="' + o[0] + '" aria-pressed="' + (s === o[0]) + '"><b>' + o[1] + '</b><small>' + o[2] + '</small></button>'; }).join("") + '</div>' +
      '<p class="pot-ref">Mide la boca de la maceta de lado a lado (diámetro).</p></div>';
  }
  function bindPotQ(box) {
    var v = { hole: null, size: null };
    box.querySelectorAll(".pot-q .seg-b").forEach(function (b) {
      var k = b.getAttribute("data-k"), val = k === "hole" ? b.getAttribute("data-v") === "true" : b.getAttribute("data-v");
      if (b.getAttribute("aria-pressed") === "true") v[k] = val;
      b.addEventListener("click", function () {
        v[k] = val;
        b.parentNode.querySelectorAll(".seg-b").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      });
    });
    return v;
  }
  function updPlant(id, ch) {
    return getClient().then(function (c) { return c.from("user_plants").update(ch).eq("id", id); }).then(function (r) {
      if (r.error) throw r.error;
      var p = findPlant(id); if (p) for (var k in ch) p[k] = ch[k];
    });
  }
  // opt.first: se pide sola, una única vez (queda marcada como preguntada aunque toque "Ahora no" o cierre la hoja)
  // opt.then: qué hacer después de guardar u omitir (p. ej. seguir con el riego)
  function sheetPot(id, opt) {
    opt = opt || {}; var p = findPlant(id); if (!p) return;
    potAsked[id] = 1;
    if (opt.first) updPlant(id, { pot_asked: true }).catch(function () {});
    var box = openSheet('<h2 class="sh-t">' + (opt.first ? "Háblanos de tu maceta" : "Tu maceta") + '</h2><p class="auth-s">' + E(p.nickname || p.species) +
      (opt.first ? " · así EVA te dice cómo regarla." : "") + '</p>' + potQ(p) +
      '<p class="auth-msg" role="status" aria-live="polite"></p><button class="inst-btn" type="button" data-x="save"><span>GUARDAR</span></button>' +
      (opt.first ? '<button class="id-alt" type="button" data-x="skip">Ahora no</button>' : ''));
    var v = bindPotQ(box), btn = box.querySelector('[data-x="save"]');
    function next() { closeSheet(); render(); if (opt.then) opt.then(); }
    on(box, "save", function () {
      if (v.hole == null || !v.size) return msgIn(box, "Responde las dos preguntas.");
      lock(btn, true);
      updPlant(id, { pot_hole: v.hole, pot_size: v.size, pot_asked: true }).then(function () { toast("Maceta guardada"); next(); })
        .catch(function (er) { lock(btn, false); msgIn(box, "No se guardó (" + errText(er) + "). Inténtalo de nuevo."); });
    });
    on(box, "skip", next);
  }
  // Al abrir la ficha: si la planta no tiene los datos de su maceta, se piden (una sola vez)
  function askPot(id) { var p = findPlant(id); if (p && needsPot(p)) sheetPot(id, { first: true }); }
  // Hoja "Cómo regar" antes de guardar el riego (después de contestar lo de la maceta)
  function sheetWater(id) {
    var p = findPlant(id); if (!p) return;
    if (!riegoTxt(p)) return doWater(id, null);
    var box = openSheet('<h2 class="sh-t">Cómo regar</h2><p class="auth-s">' + E(p.nickname || p.species) + '</p><div class="pot-box due"><p class="pot-tags">' + E(potTags(p)) + '</p>' + riegoHTML(p) + '</div>' +
      '<button class="inst-btn" type="button" data-x="go">' + DROP + '<span>LISTO, REGUÉ</span></button><button class="id-alt" type="button" data-x="no">Todavía no</button>');
    on(box, "go", function () { doWater(id, box.querySelector('[data-x="go"]'), true); });
    on(box, "no", closeSheet);
  }

  // Primer riego de cada planta (el primero que se registra desde que existe este dato): pide medir 30 min después.
  // Esa medición queda como la humedad "después de regar" (after_water) y la estimación parte de ella tras cada riego.
  // Hora al final de una frase: sin punto doble si la hora ya termina en "p. m."
  function horaFin(d) { var h = hhmm(d); return /\.$/.test(h) ? h : h + "."; }
  function afterPend(p) {
    if (!usesPot(p) || p.after_water != null || !p.after_ask_at) return null;
    var t = +new Date(p.after_ask_at), w = lastW(p.id);
    if (!isFinite(t) || Date.now() - t > AFTER_WINDOW) return null;
    if (w && +new Date(w.watered_at) > t + 6e4) return null; // ya hubo otro riego: no se pide más
    return { at: new Date(t + AFTER_WAIT), ready: Date.now() >= t + AFTER_WAIT };
  }
  function firstWater(id, row) {
    var p = findPlant(id);
    if (!usesPot(p) || p.after_ask_at || p.after_water != null) return false;
    p.after_ask_at = row.watered_at; p._afterW = row.id;
    updPlant(id, { after_ask_at: row.watered_at }).catch(function () {});
    return true;
  }
  function maybeAfter(id, row) {
    var p = findPlant(id), pa = p && afterPend(p);
    if (!pa || +new Date(row.measured_at) < +pa.at) return false;
    p.after_water = +row.moisture;
    updPlant(id, { after_water: +row.moisture }).catch(function () { p.after_water = null; render(); });
    return true;
  }
  function sheetFirstWater(id, wid, flow) {
    var p = findPlant(id), pa = afterPend(p);
    var box = openSheet((flow ? flowHTML(4) : '') + '<h2 class="sh-t">Riego guardado</h2><p class="auth-s">' + E(p.nickname || p.species) + ' · primer riego</p>' +
      '<div class="after-box"><b>Mide la humedad después de este riego</b><span>Así EVA aprende cuánta humedad le queda a tu planta después de regar y estima mejor los próximos días.</span></div>' +
      '<p class="nosens">' + WARN + '<span><b>Espera al menos 30 minutos después de regar antes de medir.</b>' + (pa ? " Podrás medir desde las " + E(horaFin(pa.at)) : "") + '</span></p>' +
      '<button class="inst-btn" type="button" data-x="ok"><span>ENTENDIDO</span></button>' + (wid ? '<button class="id-alt" type="button" data-x="undo">Deshacer riego</button>' : ''));
    on(box, "ok", closeSheet);
    on(box, "undo", function () { closeSheet(); undoWater(id, wid); });
  }
  function afterBox(p) {
    var pa = afterPend(p); if (!pa) return "";
    return '<div class="after-box' + (pa.ready ? " ready" : "") + '"><b>' + (pa.ready ? "Mide ahora: después del primer riego" : "Mide después del primer riego") + '</b><span>' +
      (pa.ready ? "Ya pasaron 30 minutos. Toca Medir humedad: EVA aprende cuánta humedad queda después de regar."
        : "Espera al menos 30 minutos después de regar antes de medir. Podrás medir desde las " + E(horaFin(pa.at))) + '</span></div>';
  }
  function afterLine(p) {
    var pa = afterPend(p); if (!pa) return "";
    return '<p class="pmeta after">' + (pa.ready ? '<b>Mide ahora</b> · después del primer riego' : 'Mide después del riego: <b>desde las ' + E(hhmm(pa.at)) + '</b>') + '</p>';
  }

  function addWater(id, row) {
    (waters[id] = waters[id] || []).push(row);
    waters[id].sort(function (a, b) { return new Date(b.watered_at) - new Date(a.watered_at); });
  }
  function undoWater(id, wid) {
    getClient().then(function (c) { return c.from("waterings").delete().eq("id", wid); }).then(function (r) {
      if (r.error) throw r.error;
      waters[id] = (waters[id] || []).filter(function (x) { return x.id !== wid; });
      // si era el primer riego que pedía medir después, deja de pedirlo (lo pedirá el próximo riego)
      var p = findPlant(id);
      if (p && p._afterW === wid && p.after_water == null) { p.after_ask_at = null; p._afterW = null; updPlant(id, { after_ask_at: null }).catch(function () {}); }
      render(); toast("Riego deshecho");
    }).catch(fail);
  }

  // "Regué" (en la tarjeta y en la ficha): guarda el riego ahora. El aviso ofrece anotar la humedad o deshacer el riego.
  // Si la planta aún no tiene los datos de su maceta, se piden una sola vez antes de regar y luego se muestra cómo regarla
  function quickWater(id, btn) {
    var p = findPlant(id);
    if (p && needsPot(p)) return sheetPot(id, { first: true, then: function () { sheetWater(id); } });
    doWater(id, btn);
  }
  // inSheet: viene de una hoja ("Cómo regar" o "Riega ahora"): se cierra al guardar, o pasa directo al aviso del primer riego
  // flow: viene de crear la planta (muestra el indicador de pasos)
  function doWater(id, btn, inSheet, flow) {
    if (btn && btn.disabled) return; lock(btn, true);
    var p = findPlant(id);
    getClient().then(function (c) { return c.from("waterings").insert({ plant_id: id }).select().single(); }).then(function (r) {
      if (r.error) throw r.error;
      addWater(id, r.data);
      var first = firstWater(id, r.data); render();
      if (first) return sheetFirstWater(id, r.data.id, flow);
      if (inSheet) closeSheet();
      var acts = [{ l: "Deshacer riego", fn: function () { undoWater(id, r.data.id); } }];
      if (!sinSensor(spOf(p))) acts.unshift({ l: "Anotar humedad", fn: function () { sheetMeasure(id); } });
      toast("Riego guardado: " + (p.nickname || p.species), acts);
    }).catch(function (er) { lock(btn, false); fail(er); });
  }

  function sheetRename(id) {
    var p = findPlant(id);
    var box = openSheet('<h2 class="sh-t">Cambiar nombre</h2><form novalidate><label class="auth-l">Nombre de tu planta<input class="auth-i" name="nick" maxlength="60" autocomplete="off" placeholder="' + E(p.species) + '"></label>' +
      '<p class="auth-msg" role="status" aria-live="polite"></p><button class="inst-btn" type="submit"><span>GUARDAR</span></button></form>');
    box.querySelector("[name=nick]").value = p.nickname || "";
    box.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault(); var btn = box.querySelector("button[type=submit]"); lock(btn, true);
      var nick = box.querySelector("[name=nick]").value.trim() || null;
      getClient().then(function (c) { return c.from("user_plants").update({ nickname: nick }).eq("id", id); }).then(function (r) {
        if (r.error) throw r.error; p.nickname = nick; closeSheet(); render();
      }).catch(function (er) { lock(btn, false); fail(er); });
    });
  }

  function removeRow(table, id, plantId, store, key) {
    getClient().then(function (c) { return c.from(table).delete().eq("id", id); }).then(function (r) {
      if (r.error) throw r.error;
      store[plantId] = (store[plantId] || []).filter(function (x) { return x.id !== id; }); render(); toast("Registro eliminado");
    }).catch(fail);
  }
  function deletePlant(id) {
    var p = findPlant(id);
    if (!window.confirm("¿Eliminar «" + (p.nickname || p.species) + "» y todo su historial? Esto no se puede deshacer.")) return;
    getClient().then(function (c) { return c.from("user_plants").delete().eq("id", id); }).then(function (r) {
      if (r.error) throw r.error;
      if (p.photo_path) getClient().then(function (c) { c.storage.from(BUCKET).remove([p.photo_path]); });
      plants = plants.filter(function (x) { return x.id !== id; }); delete reads[id]; delete waters[id];
      view = "list"; curId = null; render(); toast("Planta eliminada");
    }).catch(fail);
  }

  // ---------- navegación ----------
  function openFicha(id) {
    listY = window.pageYOffset || 0; showFicha(id); askPot(id);
  }
  function showFicha(id) {
    curId = id; view = "ficha"; secs[id] = {}; // cada vez que se abre, las secciones parten cerradas
    try { history.pushState({ evaFicha: 1 }, "", location.href); } catch (e) {}
    render(); pageTo(0);
  }
  function backToList() {
    if (history.state && history.state.evaFicha) history.back(); else { view = "list"; order = null; render(); }
  }
  // Al volver a la lista se recalcula el orden por urgencia (por si cambió algo en la ficha)
  window.addEventListener("popstate", function () { if (view === "ficha") { closeSheet(); view = "list"; order = null; render(); } });

  // Abrir una planta desde un aviso (toque en la notificación): ?planta=ID o mensaje del service worker
  function abrirPlanta(id) {
    if (!id) return;
    if (location.hash !== "#mis-plantas") { try { location.hash = "#mis-plantas"; } catch (e) {} }
    if (loaded && findPlant(id)) {
      pendingPlant = null; closeSheet(); listY = 0; curId = id; view = "ficha";
      try { history.pushState({ evaFicha: 1 }, "", location.href); } catch (e) {}
      render(); pageTo(0); askPot(id);
    } else pendingPlant = id;
  }
  // Desde la identificación con Pl@ntNet (index.html): abre Mis plantas con la especie ya elegida.
  // Sin sesión, queda pendiente y se abre apenas la persona entra y cargan sus plantas.
  function addFromCatalog(name, blob) {
    var p = plantOf(name); if (!p) return;
    var tab = document.querySelector('.eva-tab[data-v="mis"]'); if (tab && tab.getAttribute("aria-selected") !== "true") tab.click();
    if (!uid || !loaded) {
      pendingAdd = { name: name, blob: blob || null };
      if (!uid) toast("Entra a tu cuenta para agregar " + name);
      return;
    }
    if (view !== "list") { view = "list"; render(); }
    pageTo(0);
    if (!blob) return sheetAddName(p);
    shrink(blob).then(function (b) { sheetAddName(p, b); }).catch(function () { sheetAddName(p); });
  }
  window.EvaPlantas = {
    add: addFromCatalog, summary: summary, openAdd: function () { if (uid && loaded) sheetAdd(); },
    open: function (id) { if (findPlant(id)) openFicha(id); },
    waterSheet: function (id) {
      var p = findPlant(id); if (!p) return;
      if (needsPot(p)) sheetPot(id, { first: true, then: function () { sheetRegister(id, { water: true }); } });
      else sheetRegister(id, { water: true });
    }
  };

  var qp = /[?&]planta=([\w-]+)/.exec(location.search);
  if (qp) { pendingPlant = qp[1]; try { history.replaceState(null, "", location.pathname + "#mis-plantas"); } catch (e) {} }
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("message", function (e) { if (e.data && e.data.type === "eva-abrir") abrirPlanta(e.data.plant); });
  }

  document.addEventListener("click", function (e) {
    if (!root || !root.contains(e.target)) return;
    var a = e.target.closest("[data-a]");
    if (a) {
      var k = a.getAttribute("data-a");
      if (k === "add") sheetAdd();
      else if (k === "retry") load();
      else if (k === "back") backToList();
      else if (k === "fwater") quickWater(curId, a);
      else if (k === "qwater") quickWater(a.getAttribute("data-id"), a);
      else if (k === "qmeasure") sheetMeasure(a.getAttribute("data-id"));
      else if (k === "register") { if (sinSensor(spOf(findPlant(curId)))) sheetRegister(curId); else sheetMeasure(curId); }
      else if (k === "zoom") zoomPhoto(a);
      else if (k === "pot") sheetPot(curId);
      else if (k === "firstm") sheetMeasure(curId, { first: true });
      else if (k === "histmore") {
        var n = (secs[curId] && secs[curId].histN) || HIST_FIRST;
        secSet("histN", n === HIST_FIRST ? HIST_STEP : n + HIST_STEP); render();
      }
      else if (k === "rename") sheetRename(curId);
      else if (k === "photo") changePhoto(curId);
      else if (k === "rmphoto") { if (window.confirm("¿Quitar la foto de esta planta?")) removePhoto(curId); }
      else if (k === "delete") deletePlant(curId);
      else if (k === "delr") { if (window.confirm("¿Eliminar esta medición?")) removeRow("readings", a.getAttribute("data-id"), curId, reads); }
      else if (k === "delw") { if (window.confirm("¿Eliminar este riego?")) removeRow("waterings", a.getAttribute("data-id"), curId, waters); }
      return;
    }
    if (e.target.closest(".gl-a")) return; // el espacio entre Regar y Medir no abre la ficha
    var card = e.target.closest(".g-card"); if (card) openFicha(card.getAttribute("data-id"));
  });
  document.addEventListener("keydown", function (e) {
    if (!(e.key === "Enter" || e.key === " ") || !e.target.classList) return;
    if (e.target.classList.contains("g-card")) { e.preventDefault(); openFicha(e.target.getAttribute("data-id")); }
    else if (e.target.classList.contains("fi-photo") && e.target.getAttribute("data-a") === "zoom") { e.preventDefault(); zoomPhoto(e.target); }
  });
  // Recuerda qué secciones de la ficha estaban abiertas (para que no se cierren al registrar algo)
  document.addEventListener("toggle", function (e) {
    var d = e.target; if (!root || !root.contains(d) || !d.getAttribute) return;
    var k = d.getAttribute("data-sec"); if (k && curId) secSet(k, d.open);
  }, true);

  // Si la sesión ya estaba abierta cuando cargó este archivo
  setTimeout(function () { var s = window.EvaAuth && EvaAuth.session && EvaAuth.session(); if (s && s.user.id !== uid) { uid = s.user.id; load(); } }, 0);
})();
