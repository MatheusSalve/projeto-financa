// Contas atrasadas de qualquer mês aparecem no topo de Contas, mesmo vendo outro mês.
const { launch } = require("./common.js");
let falhas = 0;
const ok = (c, m) => { console.log((c ? "OK     " : "FALHOU ") + m); if (!c) falhas++; };
(async () => {
  const { b, p, errs } = await launch({
    w: 420, h: 900, today: "2027-03-15T12:00:00", wait: 200, rm: true,
    data: { lanc: [], contas: [
      { id: "a", nome: "Internet", valor: 100, n: 0, ini: "2027-01", dia: 5 },
      { id: "b", nome: "Escola", valor: 300, n: 0, ini: "2027-01", dia: 10 },
      { id: "c", nome: "Aluguel", valor: 1000, n: 0, ini: "2027-04", dia: 10 },
    ], pagos: [{ id: "a_2", conta: "a", mes: 2, data: "2027-02-06" }], metas: [], orc: [], folgas: [], vals: [], cfg: [], prefs: [] },
  });
  await p.evaluate(() => go("con")); await p.waitForTimeout(1500);
  const t = await p.$eval("#conlist", (e) => e.innerText.replace(/\s+/g, " "));
  // atrasadas: Internet out (m=-?); índice 0 = dez/2026. Meses anteriores a dez não existem no calendário.
  const n = await p.evaluate(() => lateAll(t0d()).map((o) => o.c.nome + ":" + o.m));
  // Jan=1, Fev=2, Mar=3. Internet: jan e mar atrasadas (fev paga). Escola: jan, fev, mar atrasadas.
  ok(n.length === 5, "5 vencidas no total: " + n);
  ok(n.includes("Internet:1") && n.includes("Escola:1") && n.includes("Escola:2"), "inclui meses anteriores ao exibido");
  ok(await p.evaluate(() => cmm()) === 3, "mês exibido é março");
  ok(/Atrasadas/i.test(t) && (t.match(/Escola/g) || []).length >= 3, "grupo Atrasadas mostra as 3 Escolas atrasadas");
  const alr = await p.evaluate(() => typeof alertas === "function" ? alertas().filter((x) => /atrasada/.test(x.t)).length : -1);
  ok(alr === -1 || alr === 5, "central de alertas também vê as atrasadas: " + alr);
  console.log(errs.join("|") || "sem erros");
  await b.close();
  if (falhas) process.exit(1);
})();
