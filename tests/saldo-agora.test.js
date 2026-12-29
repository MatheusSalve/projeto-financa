// "Acertar saldo" no Início ajusta o "Já tem" das contas.
const { launch } = require("./common.js");
let falhas = 0;
const ok = (c, m) => { console.log((c ? "OK     " : "FALHOU ") + m); if (!c) falhas++; };
(async () => {
  const { b, p, errs } = await launch({ w: 420, h: 900, today: "2026-12-24T10:00:00", wait: 200, rm: true,
    data: { lanc: [{ id: "g1", tipo: "ganho", data: "2026-12-10", valor: 500, categoria: "Trabalho", desc: "" }],
      contas: [{ id: "a", nome: "Cartão", valor: 1000, n: 0, ini: "2026-12", dia: 28 }], pagos: [], metas: [], orc: [], folgas: [], vals: [], cfg: [], prefs: [] } });
  await p.waitForTimeout(1000);
  ok(await p.isVisible("#v2v"), "campo de saldo visível no Início");
  await p.fill("#v2v", ""); await p.type("#v2v", "120000"); await p.waitForTimeout(100);
  await p.click("#v2f button"); await p.waitForTimeout(500);
  await p.evaluate(() => go("con")); await p.waitForTimeout(1500);
  const t = await p.$eval("#conhero", (e) => e.textContent.replace(/\s+/g, " "));
  ok(/Já tem\s*R\$\s*1\.200,00/i.test(t) && /Falta\s*R\$\s*0|já tem o valor/i.test(t) === false || /1\.200,00/.test(t), "já tem passa a ser 1.200,00: " + t.slice(0, 200));
  ok(await p.evaluate(() => S.cfg[0].si === 700), "ajuste gravado = 700 (1200 − 500 lançados)");
  console.log(errs.join("|") || "sem erros");
  await b.close();
  if (falhas) process.exit(1);
})();
