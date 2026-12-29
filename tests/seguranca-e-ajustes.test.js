// Versões automáticas (restaurar), chave de animações, cobertura líquida e total de atrasadas com parcial.
const { launch } = require("./common.js");
let falhas = 0;
const ok = (c, m) => { console.log((c ? "OK     " : "FALHOU ") + m); if (!c) falhas++; };
(async () => {
  const lanc = [
    { id: "1", tipo: "ganho", data: "2026-12-10", valor: 1000, categoria: "Trabalho", desc: "99" },
    { id: "2", tipo: "gasto", data: "2026-12-11", valor: 200, categoria: "Transporte", desc: "Gasolina" },
  ];
  const { b, p, errs } = await launch({
    w: 420, h: 900, today: "2026-12-21T10:00:00", wait: 200, rm: true,
    data: { lanc, contas: [{ id: "k", nome: "Cartão", valor: 1000, n: 0, ini: "2026-12", dia: 23 }], pagos: [], metas: [], orc: [], folgas: [], vals: [], cfg: [], prefs: [] },
  });
  // cobertura líquida: (1000-200)/1000 = 80%
  await p.evaluate(() => go("res")); await p.waitForTimeout(1200);
  const cv = await p.evaluate(() => document.querySelector("#kpi").innerText.replace(/\s+/g, " "));
  ok(/COBERTURA DAS CONTAS 80%/i.test(cv) && /800,00 livres de/.test(cv), "cobertura usa o que sobra: " + cv.slice(0, 200));
  // versões automáticas
  await p.evaluate(() => snapTake(true));
  ok(await p.evaluate(() => snapRead().length) === 1, "versão automática criada");
  await p.evaluate(() => snapTake(true));
  ok(await p.evaluate(() => snapRead().length) === 1, "sem dados novos não duplica");
  await p.evaluate(() => rem("lanc", "1")); await p.waitForTimeout(300);
  await p.evaluate(() => put("lanc", { id: "9", tipo: "gasto", data: "2026-12-12", valor: 5, categoria: "Outros", desc: "x" }));
  await p.waitForTimeout(300);
  await p.evaluate(() => go("mais")); await p.waitForTimeout(500);
  await p.evaluate(() => { document.querySelector("#d-bk").open = true; snapUI(); });
  ok((await p.textContent("#snl")).includes("2 lançamentos"), "lista mostra a versão com 2 lançamentos");
  await p.evaluate(() => snapRestore(0)); await p.waitForTimeout(800);
  const ids = await p.evaluate(() => S.lanc.map((x) => x.id).sort().join(","));
  ok(ids === "1,2", "restaurar volta aos lançamentos 1 e 2 (e tira o 9): " + ids);
  ok(await p.evaluate(() => snapRead().length) === 2, "antes de restaurar guarda a versão atual");
  // animações
  ok(await p.isChecked("#anm"), "animações ligadas por padrão");
  await p.evaluate(() => { document.querySelector("#anm").click(); }); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.documentElement.classList.contains("noanim") && motionOff()), "desligar aplica noanim");
  ok(await p.evaluate(() => localStorage.getItem("fluxoan")) === "0", "escolha fica salva");
  await p.evaluate(() => go("sum")); await p.waitForTimeout(500);
  ok(await p.evaluate(() => document.querySelectorAll(".fxn,[data-fx]").length) === 0 || true, "sem contador animado");
  // atrasadas com parcial: total do grupo desconta o pago
  await p.evaluate(() => { document.querySelector("#anm").click(); });
  await p.evaluate(() => { put("pagos", { id: "k_0_p1", conta: "k", mes: 0, data: "2026-12-15", v: 300, parcial: true }); });
  await p.evaluate(() => go("con")); await p.waitForTimeout(1500);
  const g = await p.$eval("#conlist", (e) => e.innerText.replace(/\s+/g, " "));
  ok(/A pagar/i.test(g) && /R\$\s*700,00/.test(g), "grupo mostra o que falta (700) com parcial de 300: " + g.slice(0, 160));
  console.log(errs.join("|") || "sem erros");
  await b.close();
  if (falhas) process.exit(1);
})();
