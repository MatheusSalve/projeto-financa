/* Service worker: deixa o app abrir sem internet. Troque a versão ao publicar mudanças. */
var VERSAO = "cf27-v14";
var BASE = ["./", "./index.html", "./src/css/styles.css", "./src/js/platform.js", "./src/js/app.js", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(VERSAO).then(function (c) {
      return c.addAll(BASE);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (ks) {
      return Promise.all(
        ks.filter(function (k) { return k !== VERSAO; }).map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

/* Arquivos do app: tenta a rede (para pegar atualizações) e cai no cache se estiver offline. */
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET") return;
  var u = new URL(r.url);
  if (u.origin !== location.origin) return;
  e.respondWith(
    fetch(r)
      .then(function (res) {
        if (res.ok && res.type === "basic") {
          var cp = res.clone();
          caches.open(VERSAO).then(function (c) { c.put(r, cp); }).catch(function () {});
        }
        return res;
      })
      .catch(function () {
        return caches.match(r).then(function (m) { return m || caches.match("./index.html"); });
      })
  );
});
