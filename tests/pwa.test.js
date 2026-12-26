// Servido por http: manifesto válido, service worker registra e o app abre offline.
const { chromium } = require("playwright");
const http = require("http");
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
let falhas = 0;
const ok = (c, m) => { console.log((c ? "OK     " : "FALHOU ") + m); if (!c) falhas++; };
const tipos = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webmanifest": "application/manifest+json", ".json": "application/json" };
(async () => {
  const srv = http.createServer((q, r) => {
    let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]));
    if (f.endsWith(path.sep)) f += "index.html";
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
    r.setHeader("Content-Type", tipos[path.extname(f)] || "application/octet-stream");
    r.end(fs.readFileSync(f));
  }).listen(0);
  const url = "http://localhost:" + srv.address().port + "/";
  const b = await chromium.launch();
  const ctx = await b.newContext({ serviceWorkers: "allow" });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(url);
  await p.waitForTimeout(1500);
  const m = await p.evaluate(async () => { const l = document.querySelector("link[rel=manifest]"); const j = await (await fetch(l.href)).json(); return [j.name, j.display, j.icons.length]; });
  ok(m[0] === "Controle Financeiro 2027" && m[1] === "standalone" && m[2] === 3, "manifesto lido: " + m.join(","));
  const icones = await p.evaluate(async () => (await Promise.all(["icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"].map((u) => fetch(u).then((r) => r.status)))).join(","));
  ok(icones === "200,200,200", "ícones existem: " + icones);
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.reload(); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => !!navigator.serviceWorker.controller), "service worker ativo");
  await ctx.setOffline(true);
  await p.reload(); await p.waitForTimeout(1800);
  ok(await p.evaluate(() => typeof render === "function" && !!document.getElementById("kpi")), "abre offline");
  ok(errs.length === 0, "sem erros" + (errs.length ? ": " + errs.join("|") : ""));
  await b.close(); srv.close();
  process.exit(falhas ? 1 : 0);
})();
