// Saldo inicial entra no "Já tem" e no plano das contas.
const fs = require("fs");
const { launch } = require("./common.js");
let falhas = 0;
const ok = (c, m) => { console.log((c ? "OK     " : "FALHOU ") + m); if (!c) falhas++; };
(async () => {
  const lanc = [{ id: "g1", tipo: "ganho", data: "2026-12-10", valor: 500, categoria: "Trabalho", desc: "" }];
  const { b, p, errs } = await launch({
    w: 420, h: 900, today: "2026-12-24T10:00:00", wait: 200, rm: true,
    data: { lanc, contas: [{ id: "a", nome: "Cartão", valor: 1000, n: 0, ini: "2026-12", dia: 28 }], pagos: [], metas: [], orc: [], folgas: [], vals: [], cfg: [], prefs: [] },
  });
  await p.evaluate(() => go("con")); await p.waitForTimeout(1500);
  let t = await p.$eval("#conhero", (e) => e.innerText.replace(/\s+/g, " "));
  ok(/JÁ TEM R\$\s*500,00/i.test(t) && /FALTA R\$\s*500,00/i.test(t), "sem saldo inicial: já tem 500, falta 500");
  await p.evaluate(() => go("mais")); await p.waitForTimeout(500);
  await p.evaluate(() => { for (let d = document.getElementById("gsi").closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true; });
  await p.fill("#gsi", ""); await p.type("#gsi", "30000"); await p.waitForTimeout(200);
  ok((await p.inputValue("#gsi")) === "300,00", "campo usa a máscara de dinheiro");
  await p.evaluate(() => document.querySelector("[data-a=cfg]").click()); await p.waitForTimeout(600);
  await p.evaluate(() => go("con")); await p.waitForTimeout(1500);
  t = await p.$eval("#conhero", (e) => e.innerText.replace(/\s+/g, " "));
  ok(/JÁ TEM R\$\s*800,00/i.test(t) && /FALTA R\$\s*200,00/i.test(t), "com saldo inicial 300: já tem 800, falta 200: " + t.slice(0, 200));
  console.log(errs.join("|") || "sem erros");
  await b.close();
  if (falhas) process.exit(1);
})();
