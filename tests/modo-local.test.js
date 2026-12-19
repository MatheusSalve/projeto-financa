// Roda o app com a plataforma local (sem banco falso): deve usar o localStorage, importar e baixar backups.
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const FILE = "file://" + path.join(__dirname, "..", "index.html");
const DADOS = path.join(__dirname, "..", "data", fs.existsSync(path.join(__dirname, "..", "data", "meus-dados.json")) ? "meus-dados.json" : "exemplo.json");
let falhas = 0;
const ok = (c, m) => { console.log((c ? "OK     " : "FALHOU ") + m); if (!c) falhas++; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 420, height: 900 }, acceptDownloads: true });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push("PAGEERR " + e.message));
  p.on("console", (m) => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
  await p.goto(FILE);
  await p.waitForTimeout(1500);
  ok(await p.evaluate(() => window.CF_LOCAL === true), "modo local ativo");
  ok(/navegador/.test(await p.textContent("#sync")), "rótulo de sincronização fala em navegador");
  ok((await p.evaluate(() => document.documentElement.getAttribute("data-theme"))) === "dark", "abre no tema escuro");

  await p.setInputFiles("#imp", DADOS);
  await p.waitForTimeout(1200);
  const esperado = JSON.parse(fs.readFileSync(DADOS, "utf8"));
  const n1 = await p.evaluate(() => [S.lanc.length, S.contas.length]);
  ok(n1[0] === esperado.lanc.length && n1[1] === esperado.contas.length, "importou " + path.basename(DADOS) + ": " + n1[0] + " lançamentos, " + n1[1] + " contas");

  await p.reload();
  await p.waitForTimeout(1500);
  const n2 = await p.evaluate(() => [S.lanc.length, S.contas.length]);
  ok(n2[0] === n1[0] && n2[1] === n1[1], "dados continuam depois de recarregar (localStorage)");

  await p.evaluate(() => put("lanc", { id: "teste1", tipo: "gasto", data: iso(new Date()), valor: 12.5, categoria: "Alimentação", desc: "Teste" }));
  await p.reload();
  await p.waitForTimeout(1200);
  ok(await p.evaluate(() => S.lanc.some((e) => e.id === "teste1")), "novo lançamento persiste");

  await p.click("[data-t=mais]");
  await p.evaluate(() => document.querySelectorAll("details.acc").forEach((d) => (d.open = true)));
  const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 8000 }), p.click("[data-a=bkp]")]);
  const arq = await dl.path();
  const bk = JSON.parse(fs.readFileSync(arq, "utf8"));
  ok(dl.suggestedFilename() === "backup-controle-financeiro.json" && bk.lanc.length === n1[0] + 1, "backup baixado: " + dl.suggestedFilename() + " (" + bk.lanc.length + " lançamentos)");

  const [csv] = await Promise.all([p.waitForEvent("download", { timeout: 8000 }), p.click("[data-a=csv]")]);
  ok(csv.suggestedFilename() === "lancamentos.csv", "CSV baixado");
  ok(errs.length === 0, "sem erros no console" + (errs.length ? ": " + errs.join(" | ") : ""));
  await b.close();
  process.exit(falhas ? 1 : 0);
})();
