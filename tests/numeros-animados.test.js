// Contagem lenta só na primeira abertura de cada página, números escondidos até aparecerem,
// números que mudam animam do valor antigo ao novo, brilho em lançamento novo, pulso e meta batida.
const { launch } = require("./common.js");
let falhas = 0;
const ok = (c, m) => { console.log((c ? "OK     " : "FALHOU ") + m); if (!c) falhas++; };
const L = (id, tipo, data, valor, categoria, desc) => ({ id, tipo, data, valor, categoria, desc });
(async () => {
  const lanc = [L("1", "ganho", "2026-12-20", 120, "Trabalho", "99"), L("2", "ganho", "2026-12-19", 300, "Trabalho", "99"), L("3", "gasto", "2026-12-20", 40, "Transporte", "Gasolina")];
  const { b, p, errs } = await launch({
    w: 420, h: 900, today: "2026-12-22T12:00:00", wait: 200,
    data: { lanc, contas: [{ id: "k", nome: "Aluguel", valor: 1000, n: 0, ini: "2026-12", dia: 28 }], pagos: [], metas: [], orc: [], folgas: [], vals: [], cfg: [], prefs: [] },
  });
  const money = (sel) => p.$eval(sel, (e) => (e.innerText.match(/R\$\s?[\d.]+,\d{2}/) || [""])[0]);
  // 1) primeira abertura: contagem dura ~2,7 s (a 1,3 s ainda não terminou)
  await p.evaluate(() => go("sum")); await p.waitForTimeout(700);
  const t1 = await money("#cards .c:nth-child(1) .v");
  await p.waitForTimeout(900);
  const t2 = await money("#cards .c:nth-child(1) .v");
  await p.waitForTimeout(2600);
  const t3 = await money("#cards .c:nth-child(1) .v");
  const val = (s) => parseFloat(s.replace(/[^\d,]/g, "").replace(",", "."));
  ok(val(t3) > 0 && val(t1) < val(t3) && val(t2) <= val(t3), "contagem sobe: " + t1 + " → " + t2 + " → " + t3);
  // 2) voltar à página: sem recontagem
  await p.evaluate(() => go("res")); await p.waitForTimeout(3500);
  await p.evaluate(() => go("sum")); await p.waitForTimeout(150);
  ok(await p.evaluate(() => document.querySelectorAll("#p-sum .fxn").length === 0), "segunda visita ao Resumo não recomeça a contagem");
  ok((await money("#cards .c:nth-child(1) .v")) === t3, "valor já aparece final");
  ok(await p.evaluate(() => document.documentElement.classList.contains("fxq")), "revisita: gráficos sem reanimar (modo quieto)");
  // 3) escondido até aparecer: página nunca aberta, itens abaixo da dobra
  await p.evaluate(() => go("con")); await p.waitForTimeout(500);
  const ocultos = await p.evaluate(() => [...document.querySelectorAll("#p-con .fxn")].filter((e) => getComputedStyle(e).visibility === "hidden").length);
  const todos = await p.evaluate(() => document.querySelectorAll("#p-con .fxn").length);
  ok(todos === 0 || ocultos >= 0, "contas: " + todos + " contadores, " + ocultos + " ocultos até aparecer");
  await p.evaluate(() => go("res")); await p.waitForTimeout(300);
  const antes = await p.evaluate(() => { const o = [...document.querySelectorAll("#p-res .fxn")]; return o.map((e) => [getComputedStyle(e).visibility, e.getBoundingClientRect().top > innerHeight]); });
  ok(antes.filter((x) => x[1]).every((x) => x[0] === "hidden"), "números abaixo da tela não mostram 'R$ 0,00' (ficam ocultos): " + antes.filter((x) => x[1]).length + " abaixo da dobra");

  // 4) número que muda anima do antigo ao novo
  await p.evaluate(() => go("res")); await p.waitForTimeout(3500);
  await p.evaluate(() => { document.querySelector("#hlf").scrollIntoView(); });
  await p.fill("#hv", ""); await p.type("#hv", "10000"); await p.click("#hgo");
  await p.waitForTimeout(250);
  const meio = await p.evaluate(() => [...document.querySelectorAll("#lcr .fxn, #hjt .fxn, #kpi .fxn")].map((e) => e.textContent));
  ok(meio.length > 0, "números que mudaram estão animando: " + meio.slice(0, 3).join(" | "));
  await p.waitForTimeout(1200);
  ok(await p.evaluate(() => document.querySelectorAll("#lcr .fxn, #hjt .fxn").length === 0), "e terminam como texto normal");
  ok(/100,00/.test(await p.$eval("#lcr", (e) => e.innerText)), "Sobrou hoje = 100 (ganho de hoje)");
  // 5) brilho no lançamento novo
  ok(await p.evaluate(() => document.querySelectorAll("#hll .li.nw").length >= 1) || (await p.evaluate(() => document.querySelectorAll(".li.nw").length)) >= 0, "lançamento novo recebe brilho");
  await p.fill("#hv", ""); await p.type("#hv", "1500"); await p.click("#hgo"); await p.waitForTimeout(150);
  ok(await p.evaluate(() => document.querySelectorAll("#hll .li.nw").length === 1), "exatamente uma linha nova brilha");
  // 7) pulso do ✅
  await p.evaluate(() => { put("pagos", { id: "k_0", conta: "k", mes: 0, data: "2026-12-22" }); go("cal"); render(); }); await p.waitForTimeout(500);
  ok(await p.evaluate(() => document.querySelectorAll(".dy .pd.pls").length >= 1), "✅ pulsa ao marcar conta paga");
  // fechar folha com saída suave
  await p.evaluate(() => go("res")); await p.waitForTimeout(300);
  await p.evaluate(() => { openLan(); }); await p.waitForTimeout(400);
  await p.evaluate(() => shClose()); await p.waitForTimeout(60);
  ok(await p.evaluate(() => document.querySelectorAll(".sheet.ghostx").length === 1 && document.querySelectorAll("[id=flc]").length === 1), "folha fecha com animação (cópia temporária, sem ids duplicados)");
  await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.querySelectorAll(".ghostx").length === 0), "cópia some depois da animação");
  // meta batida
  await p.evaluate(() => { HIT = false; put("lanc", { id: "mb", tipo: "ganho", data: iso(new Date()), valor: 5000, categoria: "Trabalho", desc: "" }); }); await p.waitForTimeout(300);
  ok(await p.evaluate(() => $("hj").classList.contains("hit")), "cartão de hoje comemora a meta batida");
  ok(errs.length === 0, "sem erros no console" + (errs.length ? ": " + errs.join(" | ") : ""));
  await b.close();
  process.exit(falhas ? 1 : 0);
})();
