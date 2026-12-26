// Lucro do dia, atalhos/repetir, fechar o dia, plataformas, reembolso e fatura do cartão.
const { launch, SC } = require("./common.js");
let falhas = 0;
const ok = (c, m) => { console.log((c ? "OK     " : "FALHOU ") + m); if (!c) falhas++; };
(async () => {
  const L = (id, tipo, data, valor, categoria, desc, extra) => Object.assign({ id, tipo, data, valor, categoria, desc }, extra || {});
  const lanc = [
    L("1", "ganho", "2026-12-21", 100, "Trabalho", "99"),
    L("2", "ganho", "2026-12-20", 120, "Trabalho", "Italian"),
    L("3", "ganho", "2026-12-19", 80, "Trabalho", "Italin"),
    L("4", "ganho", "2026-12-18", 90, "Trabalho", "99"),
    L("5", "gasto", "2026-12-21", 20, "Transporte", "Gasolina"),
    L("6", "gasto", "2026-12-20", 20, "Transporte", "Gasolina"),
    L("7", "gasto", "2026-12-19", 20, "Transporte", "Gasolina"),
    L("8", "ganho", "2026-12-17", 75, "Renda extra", "Reembolso Amanda"),
  ];
  const { b, p, errs } = await launch({
    w: 420, h: 900, today: "2026-12-21T12:00:00", wait: 1800,
    data: { lanc, contas: [], pagos: [], metas: [], orc: [], folgas: [], vals: [], cfg: [], prefs: [] },
  });
  const sobra = () => p.evaluate(() => S.lanc.length);
  await p.evaluate(() => go("res")); await p.waitForTimeout(1600);

  // 1) lucro do dia
  const lcr = await p.$eval("#lcr", (e) => e.innerText.replace(/\s+/g, " "));
  ok(/Sobrou hoje/i.test(lcr) && /80,00/.test(lcr), "lucro do dia: ganhou 100 − gastou 20 = 80 → " + lcr.slice(0, 90));
  ok(/Na semana/i.test(lcr), "lucro da semana aparece");

  // 3) atalhos e repetir
  await p.waitForTimeout(1500);
  const sc = await p.evaluate(() => scList().map((o) => o.e.desc + "|" + o.e.valor));
  ok(sc.includes("Gasolina|20") && (await p.$$eval("#hsc .qc", (e) => e.length)) >= 1, "atalho de gasolina aparece: " + sc.join(" ; "));
  const n0 = await sobra();
  await p.click("#hsc .qc"); await p.waitForTimeout(500);
  ok((await sobra()) === n0 + 1, "tocar no atalho lança hoje");
  await p.click("#toast .tu"); await p.waitForTimeout(400);
  ok((await sobra()) === n0, "desfazer remove o lançamento do atalho");
  await p.click("#hll [data-a=rep]"); await p.waitForTimeout(500);
  ok((await sobra()) === n0 + 1, "botão ↻ repete o lançamento");

  // 4) reembolso
  const rm = await p.$eval("#rmg", (e) => e.textContent.replace(/\s+/g, " "));
  ok(/Reembolsos encontrados/i.test(rm) && /75,00/.test(rm), "aviso de reembolso detectado");
  const g0 = await p.evaluate(() => sums(idx("2026-12-17")).ganho);
  await p.click("#rmg [data-hx=rmc]"); await p.waitForTimeout(700);
  const r1 = await p.evaluate(() => { const e = S.lanc.find((x) => x.id == "8"); return [e.tipo, e.categoria, sums(idx("2026-12-17")).ganho, sums(idx("2026-12-17")).gasto]; });
  ok(r1[0] === "reembolso" && r1[1] === "Reembolso" && r1[2] === g0 - 75, "reembolso convertido sai do ganho (" + g0 + " → " + r1[2] + ")");
  ok(await p.isHidden("#rmg"), "aviso some depois de converter");
  // reembolso pelo formulário inline
  await p.click("[data-hx=t][data-v=reembolso]");
  ok((await p.textContent("#hgo")) === "Lançar reembolso" && !(await p.isVisible("#hcats")), "inline: reembolso sem categorias");
  const gasto0 = await p.evaluate(() => sums(idx("2026-12-21")).gasto);
  await p.fill("#hv", ""); await p.type("#hv", "1000"); await p.click("#hgo"); await p.waitForTimeout(500);
  const gasto1 = await p.evaluate(() => sums(idx("2026-12-21")).gasto);
  ok(Math.abs(gasto0 - gasto1 - 10) < 0.001, "reembolso de 10 reduz o gasto líquido");

  // 2) fechar o dia
  await p.click("[data-hx=fd]"); await p.waitForTimeout(500);
  ok(await p.isVisible("#fdc"), "fechar o dia abre");
  const nomes = await p.$$eval("#fdg .fdr > span", (e) => e.map((x) => x.textContent.trim()).filter(Boolean));
  ok(nomes.includes("99") && nomes.includes("Italian"), "plataformas mais usadas vêm de graça: " + nomes.join(","));
  await p.type("#fdp0", "5000"); await p.type("#fdx0", "1500");
  await p.waitForTimeout(100);
  const tot = await p.$eval("#fdt", (e) => e.innerText.replace(/\s+/g, " "));
  ok(/50,00/.test(tot) && /15,00/.test(tot) && /35,00/.test(tot), "total ao vivo: " + tot);
  await p.fill("#fdon", "Rappi"); await p.type("#fdov", "3000");
  const n1 = await sobra();
  await p.click("#fdc button[type=submit]"); await p.waitForTimeout(600);
  const novos = await p.evaluate((n) => S.lanc.slice(n).map((e) => [e.tipo, e.categoria, e.desc, e.valor].join("|")), n1);
  ok(novos.length === 3 && novos.some((x) => x.startsWith("gasto|Transporte|Gasolina|15")) && novos.some((x) => x.includes("Rappi|30")), "criou 3 lançamentos: " + novos.join(" ; "));
  ok(await p.isHidden("#fdc"), "sheet fecha");

  // 5) plataformas + unificar
  await p.evaluate(() => go("sum")); await p.waitForTimeout(1500);
  const pl = await p.$eval("#plt", (e) => e.innerText.replace(/\s+/g, " "));
  ok(/Ganho por plataforma/i.test(pl) && /99/.test(pl) && /Italian/.test(pl), "card de plataformas: " + pl.slice(0, 110));
  ok(/parecem a mesma plataforma/.test(pl), "detecta Italin ≈ Italian");
  await p.click("#plt [data-hx=plm]"); await p.waitForTimeout(600);
  ok(await p.evaluate(() => S.lanc.filter((e) => /^italin$/i.test(e.desc)).length === 0), "unificou os nomes");
  await p.click("#toast .tu"); await p.waitForTimeout(400);
  ok(await p.evaluate(() => S.lanc.filter((e) => /^italin$/i.test(e.desc)).length === 1), "desfazer restaura");

  // 6) cartão
  await p.evaluate(() => { put("contas", { id: "cart", nome: "Cartão Matheus", valor: 500, n: 0, ini: "2026-12", dia: 23, fech: 16 }); });
  await p.evaluate(() => { put("lanc", { id: "cc1", tipo: "gasto", data: "2026-12-10", valor: 200, categoria: "Compras", desc: "Tênis", cc: true }); put("lanc", { id: "cc2", tipo: "gasto", data: "2026-12-12", valor: 50, categoria: "Lazer", desc: "Cinema", cc: true }); put("lanc", { id: "cc3", tipo: "gasto", data: "2026-12-18", valor: 99, categoria: "Compras", desc: "Fora do ciclo", cc: true }); });
  await p.waitForTimeout(500);
  const fat = await p.evaluate(() => { const c = S.contas.find((x) => x.id == "cart"); return [vm(c, 0), vm(c, 1), sums(0).cartao, sums(0).gasto]; });
  ok(fat[0] === 250, "fatura de dez = compras 10/11 a 16/12 = 250 (veio " + fat[0] + ")");
  ok(fat[1] === 99, "compra de 18/12 cai na fatura seguinte (" + fat[1] + ")");
  const gastoSemCartao = await p.evaluate(() => S.lanc.filter((e) => e.tipo == "gasto" && !e.cc && e.data <= "2026-12-31").reduce((a, e) => a + e.valor, 0));
  const reemb = await p.evaluate(() => S.lanc.filter((e) => e.tipo == "reembolso").reduce((a, e) => a + e.valor, 0));
  ok(Math.abs(fat[3] - (gastoSemCartao - reemb)) < 0.001, "gastos do mês não duplicam compras do cartão");
  await p.evaluate(() => go("con")); await p.waitForTimeout(1500);
  const fc = await p.$eval("#fatc", (e) => e.innerText.replace(/\s+/g, " "));
  ok(/Fatura do cartão/i.test(fc) && /fecha dia 16/.test(fc), "card da fatura na tela Contas: " + fc.slice(0, 100));
  // marcador 💳 e checkbox no formulário completo
  await p.evaluate(() => go("res")); await p.waitForTimeout(800);
  await p.click("[data-hx=t][data-v=gasto]");
  ok(await p.isVisible("#hccw"), "checkbox 'Foi no cartão' aparece em gasto");
  await p.fill("#hv", ""); await p.type("#hv", "3000"); await p.check("#hcc"); await p.click("#hgo"); await p.waitForTimeout(500);
  ok(await p.evaluate(() => S.lanc.some((e) => e.cc && e.valor === 30 && e.data === "2026-12-21")), "gasto inline no cartão grava cc");
  ok(errs.length === 0, "sem erros no console" + (errs.length ? ": " + errs.join(" | ") : ""));
  await p.evaluate(() => go("res")); await p.waitForTimeout(600);
  await p.evaluate(() => { document.querySelector("#hlf").scrollIntoView(); });
  await p.screenshot({ path: SC + "melhorias_inicio.png" });
  await b.close();
  process.exit(falhas ? 1 : 0);
})();
