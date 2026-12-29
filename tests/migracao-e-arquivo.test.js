// Dados da versão antiga (cf27) são aproveitados, e o app de computador recebe cada gravação.
const { chromium } = require("playwright");
const path = require("path");
let falhas = 0;
const ok = (c, m) => { console.log((c ? "OK     " : "FALHOU ") + m); if (!c) falhas++; };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext()).newPage();
  await p.addInitScript(() => {
    window.__salvos = [];
    window.electronAPI = { saveData: (d) => window.__salvos.push(d) };
    if (!localStorage.getItem("cf27"))
      localStorage.setItem("cf27", JSON.stringify({ lanc: [{ id: "g1", tipo: "ganho", data: "2027-01-02", valor: 50, categoria: "Trabalho", desc: "" }], contas: [] }));
  });
  await p.goto("file://" + path.join(__dirname, "..", "index.html"));
  await p.waitForTimeout(1200);
  ok(await p.evaluate(() => S.lanc.length === 1 && S.lanc[0].valor === 50), "lançamento da versão antiga aparece");
  ok(await p.evaluate(() => !!localStorage.getItem("cf27")), "dados antigos não são apagados");
  await p.evaluate(() => put("lanc", { id: "g2", tipo: "ganho", data: "2027-01-03", valor: 70, categoria: "Trabalho", desc: "" }));
  ok(await p.evaluate(() => window.__salvos.some((d) => JSON.parse(d).lanc.length === 2)), "gravação chega ao arquivo do app de computador");
  await p.reload(); await p.waitForTimeout(1000);
  ok(await p.evaluate(() => S.lanc.length === 2), "dados novos não são sobrescritos pelos antigos ao reabrir");
  await b.close();
  if (falhas) process.exit(1);
})();
