/* ===== v5: desfazer, primeiros passos, contexto do mês, relatório ===== */
function toastU(t, fn) {
  var e = $("toast");
  if (!e) return;
  e.textContent = "";
  e.appendChild(document.createTextNode(t));
  var b = document.createElement("button");
  b.type = "button";
  b.className = "tu";
  b.textContent = "Desfazer";
  b.onclick = function () {
    fn();
    toast("Desfeito");
  };
  e.appendChild(b);
  e.classList.add("on", "u");
  clearTimeout(e._t);
  e._t = setTimeout(function () {
    e.classList.remove("on", "u");
  }, 6500);
}
function onb() {
  var p = $("p-res");
  if (!p) return;
  var emp = !S.lanc.length && !S.contas.length;
  p.classList.toggle("empty", emp);
  p.classList.toggle("few", S.lanc.length < 5);
  var e = $("onb");
  if (e && !e.dataset.r) {
    e.dataset.r = "1";
    e.innerHTML =
      '<h2>Comece por aqui</h2><div class="sub">Três passos rápidos para o app trabalhar por você.</div><div class="ob"><button type="button" class="g" data-x="onc"><span>1</span><div><b>Cadastre suas contas fixas</b><small>Aluguel, internet, parcelas, cartão…</small></div></button><button type="button" class="g" data-x="onq"><span>2</span><div><b>Lance seu primeiro ganho</b><small>Leva poucos toques, aqui no Início</small></div></button><button type="button" class="g" data-x="onm"><span>3</span><div><b>Defina sua meta diária</b><small>Quanto você quer ganhar por dia</small></div></button></div>';
  }
  var c = $("ctx");
  if (c) {
    var i = curI(),
      d = new Date(),
      tot = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    c.innerHTML = "<b>" + mlab(i) + "</b> · hoje é dia " + d.getDate() + " de " + tot;
  }
}
function rptHtml() {
  var P = rgInfo(),
    i = sel,
    c = P.mes ? C[i] : { s: P.a, e: P.b },
    r = P.mes ? sums(i) : rgSums(P),
    L = S.lanc
      .filter(function (e) {
        return inPer(e);
      })
      .sort(function (a, b) {
        return a.data < b.data ? -1 : 1;
      }),
    ds = P.mes ? dueM(i) : rgDue(P);
  var cat = function (t) {
    return ctot(
      L.filter(function (e) {
        return e.tipo == t;
      })
    ).map(function (g) {
      return [g.n, g.v, subsOf(g.l)];
    });
  };
  var T = function (h, rows) {
    return (
      "<table><tr>" +
      h
        .map(function (x, j) {
          return (
            "<th" + (j == h.length - 1 && h.length > 1 ? ' class="n"' : "") + ">" + x + "</th>"
          );
        })
        .join("") +
      "</tr>" +
      (rows.length
        ? rows.join("")
        : '<tr><td colspan="' + h.length + '" style="color:#777">Sem registros</td></tr>') +
      "</table>"
    );
  };
  var cr = function (a) {
    var o = [];
    a.forEach(function (x) {
      o.push(
        "<tr><td><b>" + esc(x[0]) + '</b></td><td class="n"><b>' + fmt(x[1]) + "</b></td></tr>"
      );
      if (!(x[2].length == 1 && x[2][0].k == ""))
        x[2].forEach(function (q) {
          o.push(
            '<tr><td style="padding-left:22px;color:#555">↳ ' +
              esc(q.n) +
              '</td><td class="n" style="color:#555">' +
              fmt(q.v) +
              "</td></tr>"
          );
        });
    });
    return o;
  };
  var pago = 0,
    prev = 0;
  ds.forEach(function (o) {
    prev = add(prev, o.v);
    if (o.ok) pago = add(pago, o.v);
    else pago = add(pago, o.pp || 0);
  });
  var res = sub(r.ganho, r.gasto, r.reserva, prev);
  var kp = function (a, v, cl) {
    return "<div><small>" + a + '</small><b class="' + (cl || "") + '">' + v + "</b></div>";
  };
  var h =
    '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Relatório ' +
    P.lab +
    "</title><style>body{font:14px/1.5 system-ui,Segoe UI,Arial,sans-serif;color:#111;max-width:820px;margin:32px auto;padding:0 20px}h1{font-size:26px;margin:0}h2{font-size:15px;margin:28px 0 8px;border-bottom:2px solid #111;padding-bottom:4px}table{width:100%;border-collapse:collapse}td,th{padding:6px 8px;border-bottom:1px solid #ddd;text-align:left}th{font-size:12px;text-transform:uppercase;color:#555}.n{text-align:right;font-variant-numeric:tabular-nums}.k{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px}.k div{border:1px solid #ccc;border-radius:8px;padding:10px}.k small{color:#666;display:block;font-size:11px}.k b{font-size:16px}.g{color:#0a7a3d}.r{color:#b3261e}.f{margin-top:32px;color:#777;font-size:12px}@media print{body{margin:0}}</style></head><body>";
  h +=
    '<h1>Relatório financeiro</h1><div style="color:#555">' +
    P.lab +
    " · " +
    dmy(c.s) +
    " a " +
    dmy(c.e) +
    "</div>";
  h +=
    '<h2>Resumo</h2><div class="k">' +
    kp("Ganhos", fmt(r.ganho), "g") +
    kp("Gastos", fmt(r.gasto), "r") +
    kp("Reserva", fmt(r.reserva)) +
    kp("Contas pagas", fmt(pago)) +
    kp("Saldo livre", fmt(res), res < 0 ? "r" : "g") +
    "</div>";
  h += "<h2>Ganhos por categoria</h2>" + T(["Categoria", "Total"], cr(cat("ganho")));
  h += "<h2>Gastos por categoria</h2>" + T(["Categoria", "Total"], cr(cat("gasto")));
  h +=
    "<h2>Contas do período · previsto " +
    fmt(prev) +
    "</h2>" +
    T(
      ["Conta", "Vencimento", "Situação", "Valor"],
      ds.map(function (o) {
        return (
          "<tr><td>" +
          esc(o.c.nome) +
          "</td><td>" +
          dmy(iso(o.d)) +
          "</td><td>" +
          (o.ok ? "Paga" : o.pp > 0 ? "Parcial (pago " + fmt(o.pp) + ")" : "Em aberto") +
          '</td><td class="n">' +
          fmt(o.v) +
          "</td></tr>"
        );
      })
    );
  h +=
    "<h2>Lançamentos</h2>" +
    T(
      ["Data", "Tipo", "Categoria", "Descrição", "Valor"],
      L.map(function (e) {
        return (
          "<tr><td>" +
          dmy(e.data) +
          "</td><td>" +
          esc(e.tipo) +
          "</td><td>" +
          esc(e.categoria || "") +
          "</td><td>" +
          esc(e.desc || "") +
          '</td><td class="n">' +
          fmt(e.valor) +
          "</td></tr>"
        );
      })
    );
  var n = new Date();
  h +=
    '<div class="f">Gerado em ' +
    dmy(iso(n)) +
    " às " +
    ("0" + n.getHours()).slice(-2) +
    ":" +
    ("0" + n.getMinutes()).slice(-2) +
    " · Fluxo. Para PDF, abra o arquivo e use Imprimir.</div></body></html>";
  return h;
}
document.addEventListener("click", function (ev) {
  var b = ev.target.closest("[data-x]");
  if (!b) return;
  var a = b.dataset.x;
  if (a == "onc") {
    go("con");
    setTimeout(cnew, 80);
    return;
  }
  if (a == "onq") {
    openQk();
    return;
  }
  if (a == "onm") {
    go("mais");
    var d = document.querySelector("#p-mais details.acc");
    if (d) d.open = true;
    return;
  }
  if (a == "rpt") {
    if (!DL) {
      msg("Download indisponível neste modo.");
      return;
    }
    DL.save({
      filename:
        "relatorio-" +
        rgInfo()
          .lab.toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") +
        ".html",
      data: rptHtml(),
    })
      .then(function () {
        toast("Relatório baixado");
      })
      .catch(function () {
        msg("Não foi possível baixar.");
      });
  }
});
document.addEventListener("keydown", function (ev) {
  if (ev.key == "Escape" && document.querySelector(".sheet:not(.ghostx)") && window.shClose)
    shClose();
});
