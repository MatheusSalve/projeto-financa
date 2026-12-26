// Resumo com período (semana/mês/ano/intervalo), emoji de conta paga e máscara de valores.
const { launch, SC } = require("./common.js");
let falhas = 0;
const ok = (c, m) => { console.log((c ? "OK     " : "FALHOU ") + m); if (!c) falhas++; };
(async () => {
  const lanc = [
    { id: "a1", tipo: "ganho", data: "2026-12-21", valor: 100, categoria: "Trabalho", desc: "99" },
    { id: "a2", tipo: "ganho", data: "2026-12-16", valor: 200, categoria: "Trabalho", desc: "" },
    { id: "a3", tipo: "gasto", data: "2026-12-22", valor: 30, categoria: "Alimentação", desc: "" },
    { id: "a4", tipo: "ganho", data: "2026-11-30", valor: 500, categoria: "Renda extra", desc: "" },
    { id: "a5", tipo: "gasto", data: "2026-12-10", valor: 40, categoria: "Transporte", desc: "" },
  ];
  const { b, p, errs } = await launch({
    w: 420, h: 900, today: "2026-12-21T12:00:00", wait: 1800, rm: true,
    data: { lanc, contas: [], pagos: [], metas: [], orc: [], folgas: [], vals: [], cfg: [], prefs: [] },
  });
  await p.evaluate(() => go("sum")); await p.waitForTimeout(1200);

  const txt = () => p.$eval("#cards", (e) => e.innerText.replace(/\s+/g, " "));
  const sel = async (k) => { await p.click("[data-rgx=" + k + "]"); await p.waitForTimeout(2000); };

  // Semana (seg 21/12 a dom 27/12): ganho 100, gasto 30
  await sel("sem");
  ok((await p.textContent("#rgl")).includes("21/12/2026 a 27/12/2026"), "semana: rótulo " + (await p.textContent("#rgl")));
  let t = await txt();
  ok(/Ganhos R\$\s*100,00/i.test(t) && /Gastos R\$\s*30,00/i.test(t), "semana: ganhos 100 e gastos 30 → " + t.slice(0, 60));
  await p.click("[data-rgx=prev]"); await p.waitForTimeout(2000);
  t = await txt();
  ok((await p.textContent("#rgl")).startsWith("14/12/2026") && /Ganhos R\$\s*200,00/i.test(t), "semana anterior: 200 de ganhos (16/12)");
  // Ano 2026
  await sel("ano");
  t = await txt();
  ok((await p.textContent("#rgl")) === "2026" && /Ganhos R\$\s*800,00/i.test(t), "ano 2026: ganhos 800 → " + t.slice(0, 40));
  // Período livre
  await sel("per");
  await p.fill("#rga", "2026-12-15"); await p.fill("#rgb", "2026-12-22"); await p.waitForTimeout(2000);
  t = await txt();
  ok(/Ganhos R\$\s*300,00/i.test(t) && /Gastos R\$\s*30,00/i.test(t), "intervalo 15/12 a 22/12: ganhos 300, gastos 30");
  ok(await p.evaluate(() => document.querySelectorAll("#list .li").length) === 3, "lista só com lançamentos do intervalo (3)");
  ok(await p.evaluate(() => rptHtml().includes("15/12/2026") && rptHtml().includes("22/12/2026")), "relatório usa o intervalo");
  ok(await p.isHidden("#mt"), "cards só do mês ficam ocultos fora do mês");
  // Volta ao mês
  await sel("mes");
  ok(await p.isVisible("#mt"), "mês: meta volta a aparecer");

  // Conta paga com emoji no dia
  await p.evaluate(() => { put("contas", { id: "k1", nome: "Internet", valor: 100, n: 0, ini: "2026-12", dia: 28 }); });
  await p.evaluate(() => go("con")); await p.waitForTimeout(1800);
  await p.click("#conhero [data-a=paga2]"); await p.waitForTimeout(700);
  ok(await p.isVisible("#pgc"), "Paguei abre a pergunta de dia e tipo de pagamento");
  ok((await p.inputValue("#pgd")) === "2026-12-21", "dia do pagamento começa em hoje");
  await p.click("#pgb"); await p.waitForTimeout(700);
  const pg = await p.evaluate(() => S.pagos.map((x) => x.data));
  ok(pg.length === 1 && pg[0] === "2026-12-21", "pagamento guarda a data: " + pg);
  await p.evaluate(() => go("cal")); await p.waitForTimeout(900);
  ok((await p.$$eval(".dy .pd", (e) => e.length)) === 1, "emoji ✅ aparece no calendário no dia do pagamento");
  const dia = await p.$eval(".dy .pd", (e) => e.parentElement.querySelector("b").textContent.trim());
  ok(dia.startsWith("21"), "emoji no dia 21");
  await p.evaluate(() => { dsel = "2026-12-21"; dopen = true; render(); }); await p.waitForTimeout(600);
  ok((await p.textContent("#dayv")).includes("Contas pagas neste dia"), "dia 21 lista a conta paga");

  // Pagamento parcial: pergunta o dia, soma o que foi pago e mostra quanto falta
  await p.evaluate(() => { put("contas", { id: "k3", nome: "Escola", valor: 500, n: 0, ini: "2026-12", dia: 29 }); go("con"); });
  await p.waitForTimeout(1800);
  await p.evaluate(() => popen(find("contas", "k3"), 0)); await p.waitForTimeout(500);
  await p.click("#pgt [data-v=p]"); await p.waitForTimeout(300);
  ok(await p.isVisible("#pgv"), "parcial mostra o campo de valor");
  await p.fill("#pgv", ""); await p.type("#pgv", "20000"); await p.waitForTimeout(200);
  ok((await p.textContent("#pgf")).includes("300,00"), "mostra quanto falta depois do parcial: " + (await p.textContent("#pgf")));
  await p.fill("#pgd", "2026-12-18"); await p.click("#pgb"); await p.waitForTimeout(800);
  const pp = await p.evaluate(() => S.pagos.filter((x) => x.conta === "k3").map((x) => [x.v, x.data, !!x.parcial]));
  ok(pp.length === 1 && pp[0][0] === 200 && pp[0][1] === "2026-12-18" && pp[0][2], "parcial guardado com valor e dia: " + JSON.stringify(pp));
  ok(await p.evaluate(() => !paga({ id: "k3" }, 0)), "conta continua em aberto após pagamento parcial");
  ok(await p.evaluate(() => pgRest(find("contas", "k3"), 0)) === 300, "faltam 300");
  await p.waitForTimeout(1500);
  const rowt = await p.evaluate(() => [...document.querySelectorAll(".cro")].find((e) => /Escola/.test(e.innerText)).innerText.replace(/\s+/g, " "));
  ok(/parcial/i.test(rowt) && /300,00/.test(rowt) && /Pagar o resto/i.test(rowt), "linha da conta mostra parcial e 'Pagar o resto': " + rowt);
  await p.evaluate(() => popen(find("contas", "k3"), 0)); await p.waitForTimeout(400);
  await p.click("#pgb"); await p.waitForTimeout(800);
  ok(await p.evaluate(() => paga({ id: "k3" }, 0)), "pagar o resto quita a conta");
  await p.evaluate(() => pgUndo(find("contas", "k3"), 0)); await p.waitForTimeout(600);
  ok(await p.evaluate(() => S.pagos.filter((x) => x.conta === "k3").length) === 0, "desfazer remove parcial e quitação");
  await p.evaluate(() => rem("contas", "k3"));

  // Próxima conta e valor por dia mudam com os lançamentos / com o dia
  await p.evaluate(() => { dopen = false; put("contas", { id: "k2", nome: "Aluguel", valor: 1000, n: 0, ini: "2027-01", dia: 10 }); go("con"); });
  await p.waitForTimeout(2000);
  const h1 = await p.$eval("#conhero", (e) => e.innerText.replace(/\s+/g, " "));
  ok(/Aluguel/.test(h1) && /por dia/i.test(h1), "próxima conta (Aluguel) com valor por dia → " + h1.slice(0, 120));
  await p.evaluate(() => put("lanc", { id: "g9", tipo: "ganho", data: "2026-12-21", valor: 400, categoria: "Trabalho", desc: "" }));
  await p.waitForTimeout(2000);
  const h2 = await p.$eval("#conhero", (e) => e.innerText.replace(/\s+/g, " "));
  ok(h1 !== h2, "valor por dia muda ao lançar ganho");

  // Máscara
  await p.evaluate(() => go("res")); await p.waitForTimeout(800);
  const dig = async (id, s) => { await p.click(id); await p.fill(id, ""); await p.type(id, s); return p.inputValue(id); };
  ok((await dig("#hv", "6999")) === "69,99", "6999 → 69,99");
  ok((await dig("#hv", "699999")) === "6.999,99", "699999 → 6.999,99");
  ok((await dig("#hv", "12345678")) === "123.456,78", "12345678 → 123.456,78");
  ok((await dig("#hv", "5")) === "0,05", "5 → 0,05");
  await p.fill("#hv", ""); await p.type("#hv", "18000"); await p.fill("#hd", "teste");
  await p.click("#hgo"); await p.waitForTimeout(500);
  ok(await p.evaluate(() => S.lanc.some((e) => e.desc == "teste" && e.valor === 180)), "valor mascarado 180,00 é gravado como 180");
  // edição preenche com máscara
  await p.evaluate(() => { var e = S.lanc.find((x) => x.id == "a2"); openLan(); resetF(); $("vl").value = e.valor; });
  ok((await p.inputValue("#vl")) === "200,00", "valor programático 200 → 200,00");
  await p.evaluate(() => { $("vl").value = 1234.5; });
  ok((await p.inputValue("#vl")) === "1.234,50", "valor programático 1234.5 → 1.234,50");
  ok(errs.length === 0, "sem erros no console" + (errs.length ? ": " + errs.join(" | ") : ""));
  await b.close();
  process.exit(falhas ? 1 : 0);
})();
