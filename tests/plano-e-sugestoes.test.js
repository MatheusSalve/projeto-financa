// Plano das contas (soma até o fim do mês, por dia pela conta mais exigente) e sugestões de descrição.
const { launch } = require("./common.js");
let falhas = 0;
const ok = (c, m) => { console.log((c ? "OK     " : "FALHOU ") + m); if (!c) falhas++; };
(async () => {
  const lanc = [
    { id: "g1", tipo: "ganho", data: "2026-12-10", valor: 1000, categoria: "Trabalho", desc: "99" },
    { id: "g2", tipo: "ganho", data: "2026-12-11", valor: 100, categoria: "Trabalho", desc: "Italian" },
    { id: "g3", tipo: "ganho", data: "2026-12-12", valor: 100, categoria: "Trabalho", desc: "99" },
    { id: "g4", tipo: "ganho", data: "2026-12-12", valor: 50, categoria: "Renda extra", desc: "Bico" },
    { id: "x1", tipo: "gasto", data: "2026-12-12", valor: 50, categoria: "Transporte", desc: "Gasolina" },
    { id: "x2", tipo: "gasto", data: "2026-12-13", valor: 30, categoria: "Alimentação", desc: "Mercado" },
  ];
  const { b, p, errs } = await launch({
    w: 420, h: 900, today: "2026-12-24T10:00:00", wait: 200, rm: true,
    data: { lanc, contas: [
      { id: "a", nome: "Cartão Amanda", valor: 712, n: 0, ini: "2026-12", dia: 25 },
      { id: "b", nome: "Moto Amanda", valor: 690, n: 0, ini: "2026-12", dia: 28 },
      { id: "c", nome: "Aluguel", valor: 1800, n: 0, ini: "2027-01", dia: 14 },
    ], pagos: [], metas: [], orc: [], folgas: [], vals: [], cfg: [], prefs: [] },
  });
  // disp = 1250 - 80 = 1170. Total dez = 1402. Falta 232.
  // Cartão 25/12: acumulado 712 -> já tem -> garantida. Moto 28/12: acumulado 1402, falta 232, 4 dias (24..27) = 58/dia
  await p.evaluate(() => go("con")); await p.waitForTimeout(1500);
  const t = await p.$eval("#conhero", (e) => e.innerText.replace(/\s+/g, " "));
  ok(/FALTA R\$\s*232,00/i.test(t), "falta = soma das contas de dezembro (1402) - já tem (1170): " + t.slice(0, 260));
  ok(/POR DIA R\$\s*58,00/i.test(t), "por dia = 232 / 4 dias = 58,00");
  ok(/garantida/.test(t) && /até aqui falta R\$\s*232,00 · R\$\s*58,00 por dia/.test(t), "detalhe por conta: Cartão garantida, Moto falta 232");
  ok(/total R\$\s*1\.402,00/i.test(t), "mostra o total até 28/12");
  ok(!/Aluguel/.test(t), "contas de janeiro ficam fora do plano de dezembro");
  await p.evaluate(() => go("res")); await p.waitForTimeout(1200);
  const i = await p.$eval("#prox", (e) => e.innerText.replace(/\s+/g, " "));
  ok(/58,00 por dia/.test(i) && /28\/12/.test(i), "Início usa o mesmo plano: " + i.slice(0, 200));
  // sugestões
  await p.evaluate(() => go("res")); await p.waitForTimeout(300);
  let s = await p.$$eval("#hds .ds1", (e) => e.map((x) => x.textContent));
  ok(s.join() === "99,Italian,Bico", "ganho/Trabalho: 99 (mais usada) e Italian primeiro, depois as de outras categorias: " + s);
  await p.fill("#hd", "ita"); await p.waitForTimeout(200);
  s = await p.$$eval("#hds .ds1", (e) => e.map((x) => x.textContent));
  ok(s.join() === "Italian", "filtra enquanto digita: " + s);
  await p.fill("#hd", "");
  await p.click("#hts [data-v=gasto]"); await p.waitForTimeout(200);
  s = await p.$$eval("#hds .ds1", (e) => e.map((x) => x.textContent));
  ok(s[0] === "Mercado" && s.includes("Gasolina"), "gasto: a da categoria primeiro e as demais depois: " + s);
  await p.click("#hds .ds1"); await p.waitForTimeout(150);
  ok((await p.inputValue("#hd")).length > 0, "tocar na sugestão preenche a descrição");
  await p.fill("#hv", "10"); await p.click("#hgo"); await p.waitForTimeout(500);
  console.log(errs.join("|") || "sem erros");
  await b.close();
  if (falhas) process.exit(1);
})();
