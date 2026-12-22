// Service worker de EVA Plantas: permite abrir la guía sin internet.
// Cuando agregues plantas o cambies algo, sube el número de VERSION para renovar el caché.
var VERSION = "eva-plantas-v23";
var SHELL = ["./", "index.html", "logo.png", "logo-eva.png", "logo-eva-oscuro.png", "manifest.json", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "fonts/fraunces-medium-latin.woff2", "sensor-full.png", "sensor-head.png", "eva-app.css", "eva-app.js", "eva-especies.js", "eva-config.js", "eva-auth.js", "eva-plantas.js", "eva-estimar.js", "eva-push.js"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function fromCache(req) { return caches.match(req, { ignoreSearch: true }); }

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);

  // La página: primero la red (así ves las plantas nuevas), y si no hay señal, la copia guardada.
  if (req.mode === "navigate" || (url.origin === location.origin && /\/(index\.html)?$/.test(url.pathname))) {
    e.respondWith(
      Promise.race([
        fetch(req, { cache: "no-cache" }).then(function (res) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put("index.html", copy); });
          return res;
        }),
        new Promise(function (_, rej) { setTimeout(rej, 4000); })
      ]).catch(function () { return caches.match("index.html"); })
    );
    return;
  }

  // Código de EVA (eva-*.js y eva-*.css): primero la red, así los cambios se ven al tiro; sin señal, la copia guardada.
  if (url.origin === location.origin && /\/eva-[\w-]+\.(js|css)$/.test(url.pathname)) {
    e.respondWith(
      Promise.race([
        fetch(req, { cache: "no-cache" }).then(function (res) {
          if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
          return res;
        }),
        new Promise(function (_, rej) { setTimeout(rej, 4000); })
      ]).catch(function () { return fromCache(req); })
    );
    return;
  }

  // Resto (logo, íconos, tipografías): copia guardada al tiro y se actualiza en segundo plano.
  var isFont = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (url.origin === location.origin || isFont) {
    e.respondWith(
      fromCache(req).then(function (hit) {
        var net = fetch(req).then(function (res) {
          if (res && (res.ok || res.type === "opaque")) {
            var copy = res.clone();
            caches.open(VERSION).then(function (c) { c.put(req, copy); });
          }
          return res;
        }).catch(function () { return hit; });
        return hit || net;
      })
    );
  }
});

// ---------- Avisos (etapa 5) ----------
// Llega un aviso desde el servidor: se muestra aunque la app esté cerrada.
self.addEventListener("push", function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "EVA Plantas", {
    body: d.body || "",
    icon: "icon-192.png",
    badge: "icon-192.png",
    tag: d.tag || "eva",
    data: { plant: d.plant || null }
  }));
});

// Al tocar el aviso: abre EVA directo en la ficha de la planta (o en Mis plantas).
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var plant = e.notification.data && e.notification.data.plant;
  var scope = self.registration.scope;
  var url = scope + (plant ? "?planta=" + encodeURIComponent(plant) : "") + "#mis-plantas";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].url.indexOf(scope) === 0 && "focus" in list[i]) {
        list[i].postMessage({ type: "eva-abrir", plant: plant });
        return list[i].focus();
      }
    }
    return self.clients.openWindow(url);
  }));
});
