// Executa todos os testes de fumaça (*.test.js) e resume. Uso: npm test
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const arqs = fs.readdirSync(__dirname).filter((f) => f.endsWith(".test.js")).sort();
let falhou = 0;
for (const f of arqs) {
  const t0 = Date.now();
  const r = spawnSync("node", [path.join(__dirname, f)], { encoding: "utf8", timeout: 300000 });
  const saida = (r.stdout || "") + (r.stderr || "");
  const ruim = r.status !== 0 || /FALHOU|PAGEERR|CONSOLE |TimeoutError|Error:/.test(saida);
  console.log((ruim ? "✗ " : "✓ ") + f + "  (" + ((Date.now() - t0) / 1000).toFixed(1) + "s)");
  if (ruim) { falhou++; console.log(saida.split("\n").slice(-15).join("\n")); }
}
console.log(falhou ? "\n" + falhou + " teste(s) com problema" : "\nTodos os testes passaram");
process.exit(falhou ? 1 : 0);
