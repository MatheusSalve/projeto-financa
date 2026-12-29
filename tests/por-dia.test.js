// "Por dia" = quanto falta / dias corridos de hoje até a véspera do vencimento.
const { launch } = require("./common.js");
let falhas = 0;
const ok = (c, m) => { console.log((c ? "OK     " : "FALHOU ") + m); if (!c) falhas++; };
(async () => {
  const { b, p, errs } = await launch({
    w: 420, h: 900, today: "2026-12-21T10:00:00", wait: 200, rm: true,
    data: { lanc: [], contas: [{ id: "a", nome: "Aluguel", valor: 1562, n: 0, ini: "2026-12", dia: 28 }], pagos: [], metas: [], orc: [], folgas: [{ id: "2026-12-24", data: "2026-12-24" }], vals: [], cfg: [], prefs: [] },
  });
  await p.evaluate(() => go("con")); await p.waitForTimeout(1500);
  const t = await p.$eval("#conhero", (e) => e.innerText.replace(/\s+/g, " "));
  ok(/223,15/.test(t) && /7 dias/.test(t), "1562 até 28/12 a partir de 21/12 = 223,15 por dia (arredonda para cima) em 7 dias (mesmo com folga e segunda): " + t.slice(0, 220));
  await p.evaluate(() => put("lanc", { id: "g", tipo: "ganho", data: "2026-12-21", valor: 200, categoria: "Trabalho", desc: "" }));
  await p.waitForTimeout(1500);
  const t2 = await p.$eval("#conhero", (e) => e.innerText.replace(/\s+/g, " "));
  ok(/194,58/.test(t2), "depois de ganhar 200: (1562-200)/7 = 194,58 → " + t2.slice(0, 200));
  console.log(errs.join("|") || "sem erros");
  await b.close();
  if (falhas) process.exit(1);
})();
