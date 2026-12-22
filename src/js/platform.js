/*
 * Camada de plataforma.
 *
 * O app conversa com o armazenamento e com os downloads por um objeto global `cfPlat`:
 *   cfPlat.use("db")         -> banco remoto (collection/doc/onSnapshot) ou null
 *   cfPlat.use("downloads")  -> { save({ filename, data }) }
 *
 * Aqui definimos a versão local, que roda em qualquer navegador:
 *  - `db` retorna null  -> o app usa o modo local (dados no localStorage, chave "cf27");
 *  - `downloads` salva arquivos pelo próprio navegador (backup JSON, CSV e relatório).
 */
(function () {
  if (typeof window.cfPlat !== "undefined") return;

  // Verifica se estamos no Electron
  var isElectron = typeof window.electronAPI !== "undefined";
  window.CF_LOCAL = !isElectron;

  function salvarArquivo(opts) {
    return new Promise(function (ok, erro) {
      try {
        var tipo = /\.json$/i.test(opts.filename)
          ? "application/json"
          : /\.csv$/i.test(opts.filename)
            ? "text/csv;charset=utf-8"
            : "text/html;charset=utf-8";
        var url = URL.createObjectURL(new Blob([opts.data], { type: tipo }));
        var a = document.createElement("a");
        a.href = url;
        a.download = opts.filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () {
          URL.revokeObjectURL(url);
        }, 4000);
        ok();
      } catch (e) {
        erro(e);
      }
    });
  }

  window.cfPlat = {
    use: function (nome) {
      if (nome === "downloads") return Promise.resolve({ save: salvarArquivo });
      // Se precisar de lógica para salvar/carregar dados via Electron,
      // pode ser adicionado aqui integrando com window.electronAPI
      return Promise.resolve(null);
    },
  };
})();
