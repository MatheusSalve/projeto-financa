// Importação com itens malformados, dados corrompidos, paste de valor, ANOFF inicial, foco nas folhas.
const { launch } = require("./common.js");
const fs = require("fs");
let falhas = 0;
const ok = (c, m) => { console.log((c ? "OK     " : "FALHOU ") + m); if (!c) falhas++; };
(async () => {
  const base = { lanc: [], metas: [], orc: [], folgas: [], cfg: [], prefs: [], contas: [], pagos: [], vals: [] };
  const { b, p, errs } = await launch({ w: 420, h: 900, today: "2026-12-25T10:00:00", wait: 200, data: base });
  ok(!(await p.evaluate(() => document.documentElement.classList.contains("noanim"))), "animações ligadas por padrão (sem classe noanim)");
  // importação com itens ruins
  const f = "/tmp/imp_ruim.json";
  fs.writeFileSync(f, JSON.stringify({
    lanc: [
      { id: "a", tipo: "ganho", data: null, valor: 5 },
      { id: "b", tipo: "ganho", data: "2026-12-20", valor: 50, categoria: "Trabalho", desc: 7 },
      { id: "c", tipo: "xx", data: "2026-12-20", valor: 5 },
      { id: "d", tipo: "gasto", data: "2026-12-21", valor: "abc" },
    ],
    contas: [{ id: "k", nome: "Luz", valor: 90 }, { id: "k2", nome: "Água", valor: 40, ini: "2026-12", dia: 10, n: 0 }],
  }));
  await p.evaluate(() => go("mais"));
  await p.setInputFiles("#imp", f);
  await p.waitForTimeout(600);
  const st = await p.evaluate(() => document.getElementById("impst").textContent);
  ok(/2 itens importados/.test(st) && /4 ignorados/.test(st), "importa só os válidos: " + st);
  await p.evaluate(() => go("res")); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.body.innerText.length > 400), "tela continua renderizada");
  // colar valores
  await p.evaluate(() => go("res"));
  const vals = {};
  for (const t of ["1234.5", "12,5", "R$ 1.234,56"]) {
    await p.fill("#hv", "");
    await p.evaluate((t) => { const e = document.getElementById("hv"); e.focus(); const dt = new DataTransfer(); dt.setData("text", t); e.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true })); }, t);
    vals[t] = await p.inputValue("#hv");
  }
  ok(vals["1234.5"] === "1.234,50" && vals["12,5"] === "12,50" && vals["R$ 1.234,56"] === "1.234,56", "colar valor: " + JSON.stringify(vals));
  // foco nas folhas
  await p.evaluate(() => { go("con"); });
  await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector("[data-x=cnew]").click());
  await p.waitForTimeout(300);
  const dlg = await p.evaluate(() => { const e = document.querySelector(".sheet"); return e && e.getAttribute("role") + "/" + e.getAttribute("aria-modal"); });
  ok(dlg === "dialog/true", "folha é um diálogo modal: " + dlg);
  for (let i = 0; i < 60; i++) await p.keyboard.press("Tab");
  ok(await p.evaluate(() => !!document.activeElement.closest(".sheet")), "Tab fica preso na folha");
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !document.querySelector(".sheet:not(.ghostx)")), "Esc fecha a folha");
  ok(errs.length === 0, "sem erros: " + errs.join("|"));
  await b.close();
  // dados corrompidos no armazenamento
  const r = await launch({ w: 420, h: 900, today: "2026-12-25T10:00:00", wait: 200, rm: true, data: base });
  await r.p.evaluate(() => { localStorage.setItem("fluxo", JSON.stringify({ lanc: "x", contas: [null, { id: 1 }] })); });
  await r.p.reload(); await r.p.waitForTimeout(1200);
  const txt = await r.p.evaluate(() => document.body.innerText.length);
  ok(r.errs.length === 0 && txt > 300, "armazenamento com forma errada não quebra: " + r.errs.join("|"));
  await r.b.close();
  if (falhas) process.exit(1);
})();
