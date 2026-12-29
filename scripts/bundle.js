// Junta src/js/parts/*.js (em ordem) em src/js/app.js. Uso: npm run bundle
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "..", "src", "js", "parts");
const aviso =
  "/* ARQUIVO GERADO por scripts/bundle.js a partir de src/js/parts/*.js. Edite os arquivos de parts e rode: npm run bundle */\n";
const corpo = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith(".js"))
  .sort()
  .map((f) => "/* ---- parts/" + f + " ---- */\n" + fs.readFileSync(path.join(dir, f), "utf8"))
  .join("\n");
fs.writeFileSync(path.join(__dirname, "..", "src", "js", "app.js"), aviso + corpo);
console.log("src/js/app.js gerado");
