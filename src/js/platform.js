/*
 * Camada de plataforma.
 *
 * O app conversa com o armazenamento e com os downloads por um objeto global `cfPlat`:
 *   cfPlat.use("db")         -> banco remoto (collection/doc/onSnapshot) ou null
 *   cfPlat.use("downloads")  -> { save({ filename, data }) }
 *
 * Aqui definimos a versão local, que roda em qualquer navegador:
 *  - `db` retorna null  -> o app usa o modo local (dados no localStorage, chave "fluxo");
 *  - `downloads` salva arquivos pelo próprio navegador (backup JSON, CSV e relatório).
 *
 * Se um dia você trocar o armazenamento (IndexedDB, uma API própria, etc.), é aqui que a troca
 * acontece: implemente `use("db")` com `collection(nome).doc(id).set/delete` e `onSnapshot`,
 * que é a interface que o app já consome (veja docs/ARQUITETURA.md).
 */
(function () {
  if (typeof window.cfPlat !== "undefined") return; // já fornecido por outro ambiente (ex.: testes)

  window.CF_LOCAL = true;

  /* Versões antigas guardavam tudo em "cf27...": copia para "fluxo..." sem apagar o original. */
  try {
    ["", "bk", "pv", "an", "rg", "rm", "snap", "tema"].forEach(function (k) {
      var antigo = localStorage.getItem("cf27" + k);
      if (antigo !== null && localStorage.getItem("fluxo" + k) === null)
        localStorage.setItem("fluxo" + k, antigo);
    });
  } catch (e) {}

  /* Instalável no celular e offline quando servido por http(s) (não em file://). */
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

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
      return Promise.resolve(null);
    },
  };
})();
