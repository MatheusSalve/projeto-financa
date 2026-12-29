// Centavos de ponto flutuante, plano com atrasadas de vários meses, % de categoria com cartão.
const { launch } = require("./common.js");
let falhas = 0;
const ok = (c, m) => { console.log((c ? "OK     " : "FALHOU ") + m); if (!c) falhas++; };
(async () => {
  const base = { metas: [], orc: [], folgas: [], cfg: [], prefs: [], pagos: [], vals: [] };
  let r = await launch({ w: 420, h: 900, today: "2026-12-25T10:00:00", wait: 200, rm: true, data: { ...base,
    lanc: [
      { id: "g", tipo: "ganho", data: "2026-12-20", valor: 838.28, categoria: "Trabalho", desc: "" },
      { id: "x1", tipo: "gasto", data: "2026-12-21", valor: 3.72, categoria: "Outros", desc: "" },
      { id: "x2", tipo: "gasto", data: "2026-12-22", valor: 8.24, categoria: "Outros", desc: "" },
    ],
    contas: [{ id: "l", nome: "Luz", valor: 826.32, n: 0, ini: "2026-12", dia: 28 }] } });
  await r.p.evaluate(() => go("con")); await r.p.waitForTimeout(1500);
  let t = await r.p.$eval("#conhero", (e) => e.textContent.replace(/\s+/g, " "));
  ok(!/-R\$\s*0,00/.test(t) && /já tem o valor|JÁ TEM/i.test(t), "sem '-R$ 0,00' e reconhece que já tem o valor: " + t.slice(0, 160));
  await r.b.close();
  r = await launch({ w: 420, h: 900, today: "2027-03-05T10:00:00", wait: 200, rm: true, data: { ...base, lanc: [],
    contas: [{ id: "a", nome: "Aluguel", valor: 100, n: 0, ini: "2026-12", dia: 10 }] } });
  const pl = await r.p.evaluate(() => conNext().P && conNext().P.steps.length);
  ok(pl === 2, "plano considera as duas próximas contas, com as atrasadas primeiro: " + pl);
  await r.b.close();
  r = await launch({ w: 420, h: 900, today: "2026-12-25T10:00:00", wait: 200, rm: true, data: { ...base, contas: [],
    lanc: [{ id: "c", tipo: "gasto", data: "2026-12-20", valor: 200, categoria: "Alimentação", desc: "", cc: true }] } });
  const ins = await r.p.evaluate(() => { go("sum"); return document.getElementById("ins") ? document.getElementById("ins").textContent : document.body.textContent; });
  ok(!/Infinity|NaN/.test(ins), "indicadores sem Infinity/NaN");
  await r.b.close();
  // pagamento de um mês em que a conta já não cobra continua saindo do saldo
  r = await launch({ w: 420, h: 900, today: "2026-12-25T10:00:00", wait: 200, rm: true, data: { ...base,
    lanc: [{ id: "g", tipo: "ganho", data: "2026-12-20", valor: 3000, categoria: "Trabalho", desc: "" }],
    contas: [{ id: "m", nome: "Cartão", valor: 1207.92, n: 0, ini: "2027-01", dia: 23 },
             { id: "z", nome: "Moto", valor: 690, n: 0, ini: "2026-12", dia: 28 }],
    pagos: [{ id: "m_0", conta: "m", mes: 0, data: "2026-12-20", v: 1420 }] } });
  const dsp = await r.p.evaluate(() => conNext().disp);
  ok(dsp === 1580, "pagamento de conta que mudou de mês ainda abate o saldo: " + dsp);
  await r.b.close();
  if (falhas) process.exit(1);
})();
