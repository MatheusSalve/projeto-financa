// Regressões da revisão: parcial no Resumo, valor do mês na página do dia, pagamentos órfãos,
// valor editado não reescreve meses pagos, virada de mês, "Paguei" de conta variável.
const { launch } = require("./common.js");
let falhas = 0;
const ok = (c, m) => { console.log((c ? "OK     " : "FALHOU ") + m); if (!c) falhas++; };
(async () => {
  const base = { lanc: [], metas: [], orc: [], folgas: [], cfg: [], prefs: [] };
  // 1) parcial no Resumo + valor do mês na página do dia
  let r = await launch({
    w: 420, h: 900, today: "2026-12-25T10:00:00", wait: 200, rm: true,
    data: { ...base,
      contas: [
        { id: "a", nome: "Aluguel", valor: 1000, n: 0, ini: "2026-12", dia: 20 },
        { id: "w", nome: "Agua", valor: 100, n: 0, ini: "2026-12", dia: 28, vr: true },
      ],
      pagos: [{ id: "a_0_p1", conta: "a", mes: 0, data: "2026-12-20", v: 300, parcial: true }],
      vals: [{ id: "w_0", conta: "w", mes: 0, v: 180 }] },
  });
  let p = r.p;
  const vp = await p.evaluate(() => { go("sum"); return document.getElementById("cards").textContent.replace(/\s+/g, " "); });
  ok(/pagas R\$\s*300,00/.test(vp), "Resumo conta o pagamento parcial: " + vp.slice(0, 160));
  const dia = await p.evaluate(() => { go("cal"); dsel = "2026-12-28"; dopen = true; render(); return document.getElementById("dayv").textContent.replace(/\s+/g, " "); });
  ok(/R\$\s*180,00/.test(dia), "página do dia usa o valor ajustado do mês");
  ok(r.errs.length == 0, "sem erros: " + r.errs.join("|"));
  await r.b.close();
  // 2) pagamento órfão não vira ✅
  r = await launch({
    w: 420, h: 900, today: "2027-03-10T10:00:00", wait: 200, rm: true,
    data: { ...base,
      contas: [{ id: "x", nome: "Internet", valor: 100, n: 0, ini: "2027-03", dia: 5 }],
      pagos: [{ id: "x_1", conta: "x", mes: 1, data: "2027-01-05", v: 100 }], vals: [] },
  });
  p = r.p;
  const dp = await p.evaluate(() => { go("cal"); dsel = "2027-01-05"; dopen = true; render(); return document.getElementById("dayv").textContent; });
  ok(!/Contas pagas neste dia/.test(dp), "pagamento fora do período da conta não aparece");
  await r.b.close();
  // 3) editar o valor preserva meses pagos
  r = await launch({
    w: 420, h: 900, today: "2027-03-10T10:00:00", wait: 200, rm: true,
    data: { ...base,
      contas: [{ id: "x", nome: "Internet", valor: 100, n: 0, ini: "2027-01", dia: 5 }],
      pagos: [{ id: "x_1", conta: "x", mes: 1, data: "2027-01-05", v: 100 }, { id: "x_2", conta: "x", mes: 2, data: "2027-02-05", v: 100 }], vals: [] },
  });
  p = r.p;
  await p.evaluate(() => { go("con"); document.querySelector("[data-a=cedit],[data-x=cedit]") });
  const v3 = await p.evaluate(() => {
    var c = find("contas", "x");
    ced = "x"; document.getElementById("cnm").value = "Internet";
    document.getElementById("cv").value = "150,00"; document.getElementById("cv").dispatchEvent(new Event("input"));
    document.getElementById("cf").dispatchEvent(new Event("submit", { cancelable: true }));
    return [vm(find("contas", "x"), 1), vm(find("contas", "x"), 2), vm(find("contas", "x"), 3)];
  });
  ok(v3[0] === 100 && v3[1] === 100 && v3[2] === 150, "reajuste vale só dali em diante: " + v3);
  await r.b.close();
  // 4) virada de mês com o app aberto
  r = await launch({
    w: 420, h: 900, today: "2026-12-31T23:58:00", wait: 200, rm: true,
    data: { ...base, contas: [], pagos: [], vals: [] },
  });
  p = r.p;
  const s0 = await p.evaluate(() => sel);
  await p.evaluate(() => { var D = Date, off = 5 * 60000; window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } }; virou(); });
  const s1 = await p.evaluate(() => sel);
  ok(s0 === 0 && s1 === 1, "Resumo acompanha a virada do mês (" + s0 + " → " + s1 + ")");
  await r.b.close();
  if (falhas) process.exit(1);
})();
