/* ===== Recursos avançados: orçamentos, metas, análise, alertas, privacidade ===== */
IM.push(
  [/backup/, "save", "#3b82f6", "<path d='M12 3v12M7 10l5 5 5-5M4 21h16'/>"],
  [
    /manuten|oficina|pneu|mecanic/,
    "tool",
    "#78716c",
    "<path d='M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z'/>",
  ],
  [
    /emergencia/,
    "shield",
    "#10b981",
    "<path d='M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'/><path d='M9 12l2 2 4-4'/>",
  ]
);
function nk(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}
function setH(el, h) {
  if (el && el._h !== h) {
    el.innerHTML = h;
    el._h = h;
  }
}
function bic(n, sz) {
  var m = icm(n);
  return (
    '<span class="bi i-' +
    m[1] +
    '" style="--c:' +
    m[2] +
    (sz ? ";width:" + sz + "px;height:" + sz + "px" : "") +
    '"><svg viewBox="0 0 24 24">' +
    m[3] +
    "</svg></span>"
  );
}
function curI() {
  return idx(iso(new Date()));
}
function mlab(i) {
  return MN[(i + 11) % 12] + " " + (2026 + Math.floor((i + 11) / 12));
}
function gastosCat(i) {
  var t = {};
  S.lanc.forEach(function (e) {
    if (e.tipo == "gasto" && idx(e.data) == i) {
      var cn = catN(e.categoria, "gasto") || "Outros",
        k = nk(cn);
      t[k] = t[k] || { n: cn, v: 0 };
      t[k].v = add(t[k].v, e.valor);
    }
  });
  return t;
}
function orcData(i) {
  var g = gastosCat(i);
  return S.orc
    .map(function (o) {
      var kk = nk(catN(o.categoria, "gasto")),
        s = g[kk] ? g[kk].v : 0;
      return { id: o.id, n: o.categoria, l: o.limite, s: s, p: o.limite ? s / o.limite : 0 };
    })
    .sort(function (a, b) {
      return b.p - a.p;
    });
}
function bcol(p) {
  return p >= 1 ? "var(--rd)" : p >= 0.8 ? "var(--am)" : "var(--gn)";
}

/* Orçamento por categoria (estilo Mobills/Organizze/YNAB) */
function rOrc() {
  var i = curI(),
    d = orcData(i),
    h;
  if (!d.length)
    h =
      '<h2>Orçamentos</h2><div class="em">Defina um limite mensal por categoria e acompanhe aqui quanto já gastou.</div><button class="g" data-x="neworc">+ Criar orçamento</button>';
  else {
    var tl = 0,
      ts = 0;
    d.forEach(function (o) {
      tl += o.l;
      ts += o.s;
    });
    h =
      "<h2>Orçamentos · " +
      mlab(i) +
      '</h2><div class="li" style="padding-top:0"><div class="d"><b>' +
      fmt(ts) +
      "</b> de " +
      fmt(tl) +
      "<small>" +
      (tl >= ts ? "sobram " + fmt(tl - ts) : "estourou " + fmt(ts - tl)) +
      " no total</small></div></div>" +
      d
        .map(function (o) {
          var p = Math.min(1, o.p);
          return (
            '<div class="obx"><div class="obh">' +
            bic(o.n, 32) +
            '<div class="d">' +
            esc(o.n) +
            "<small>" +
            fmt(o.s) +
            " de " +
            fmt(o.l) +
            '</small></div><b style="color:' +
            bcol(o.p) +
            '">' +
            Math.round(o.p * 100) +
            '%</b></div><div class="fb"><i style="width:' +
            (p * 100).toFixed(1) +
            "%;background:" +
            bcol(o.p) +
            '"></i></div></div>'
          );
        })
        .join("");
  }
  setH($("orcv"), h);
}

/* Metas e cofrinhos (estilo Spendee/Wallet/caixinhas) */
function mfalta(m) {
  var f = Math.max(0, m.alvo - (m.guardado || 0));
  if (!m.prazo || !f) return "";
  var p = m.prazo.split("-"),
    n = new Date(),
    ms = (+p[0] - n.getFullYear()) * 12 + (+p[1] - (n.getMonth() + 1));
  return ms >= 0
    ? "guarde " +
        fmt(cdiv(f, ms + 1)) +
        (ms ? "/mês até " : " este mês, prazo ") +
        p[1] +
        "/" +
        p[0]
    : "prazo vencido";
}
function rMet() {
  var h;
  if (!S.metas.length)
    h =
      '<h2>Metas e cofrinhos</h2><div class="em">Crie metas (moto, curso, viagem, reserva de emergência) e vá depositando aos poucos.</div><button class="g" data-x="newmet">+ Criar meta</button>';
  else
    h =
      "<h2>Metas e cofrinhos</h2>" +
      S.metas
        .map(function (m) {
          var g = m.guardado || 0,
            p = m.alvo ? Math.min(1, g / m.alvo) : 0,
            dn = p >= 1,
            cl = dn ? "var(--gn)" : "var(--ac)";
          return (
            '<div class="obx"><div class="obh">' +
            bic(m.nome, 32) +
            '<div class="d">' +
            esc(m.nome) +
            "<small>" +
            fmt(g) +
            " de " +
            fmt(m.alvo) +
            (mfalta(m) ? " · " + mfalta(m) : "") +
            '</small></div><b style="color:' +
            cl +
            '">' +
            (dn ? "✓" : Math.round(p * 100) + "%") +
            '</b></div><div class="fb"><i style="width:' +
            (p * 100).toFixed(1) +
            "%;background:" +
            cl +
            '"></i></div><div class="mrow"><input type="text" inputmode="numeric" class="mny" placeholder="Valor (R$)" id="md_' +
            m.id +
            '" aria-label="Valor"><button class="g" data-x="mdep" data-i="' +
            m.id +
            '">Depositar</button><button class="g" data-x="mret" data-i="' +
            m.id +
            '">Retirar</button></div></div>'
          );
        })
        .join("");
  var f = document.activeElement;
  if (f && f.tagName == "INPUT" && $("metv").contains(f)) return;
  setH($("metv"), h);
}

/* Saúde financeira (índice próprio, estilo painéis de bancos) */
function saude() {
  var i = curI(),
    c = C[i],
    r = sums(i),
    cob = c.tot ? Math.min(1, Math.max(0, sub(r.ganho, r.gasto, r.reserva)) / c.tot) : 1,
    pq = r.ganho ? Math.min(1, r.reserva / r.ganho / 0.1) : 0,
    od = orcData(i),
    ok = od.length
      ? od.filter(function (o) {
          return o.p <= 1;
        }).length / od.length
      : null,
    pt = [
      [cob, 0.4, "Cobertura das contas"],
      [pq, 0.3, "Poupança (meta 10%)"],
    ];
  if (ok !== null) pt.push([ok, 0.3, "Dentro do orçamento"]);
  if (!S.lanc.length) {
    setH(
      $("saude"),
      '<h2>Saúde financeira</h2><div class="em">Sem dados ainda. Lance seus ganhos e gastos para ver o índice.</div>'
    );
    return;
  }
  var wt = 0,
    sc = 0;
  pt.forEach(function (x) {
    wt += x[1];
    sc += x[0] * x[1];
  });
  var s = Math.round((sc / wt) * 100),
    lb = s >= 80 ? "Ótima" : s >= 60 ? "Boa" : s >= 40 ? "Atenção" : "Crítica",
    cl = s >= 80 ? "var(--gn)" : s >= 60 ? "var(--ac)" : s >= 40 ? "var(--am)" : "var(--rd)";
  setH(
    $("saude"),
    '<h2>Saúde financeira</h2><div class="sg"><div>' +
      arc(s / 100, cl, String(s), lb, "de 100") +
      "</div><div>" +
      pt
        .map(function (x) {
          return (
            '<div class="spr"><span>' +
            x[2] +
            "</span><span>" +
            Math.round(x[0] * 100) +
            '%</span></div><div class="fb sm"><i style="width:' +
            Math.round(x[0] * 100) +
            "%;background:" +
            (x[0] >= 0.8 ? "var(--gn)" : x[0] >= 0.5 ? "var(--am)" : "var(--rd)") +
            '"></i></div>'
          );
        })
        .join("") +
      '</div></div><div class="sub" style="margin-top:6px">Índice interno do app, calculado com os seus lançamentos. Não é score de crédito.</div>'
  );
}

/* Análise de gastos: rosca por categoria + indicadores */
function donut(it, tot) {
  var K = 263.9,
    cum = 0,
    sg = it
      .map(function (x, j) {
        var ln = (x.v / tot) * K,
          s =
            '<circle class="dn" r="42" cx="60" cy="60" fill="none" stroke="' +
            x.c +
            '" stroke-width="16" stroke-dasharray="' +
            ln.toFixed(2) +
            " " +
            (K - ln).toFixed(2) +
            '" stroke-dashoffset="' +
            (-cum).toFixed(2) +
            '" style="animation-delay:' +
            (j * 0.08).toFixed(2) +
            's"/>';
        cum += ln;
        return s;
      })
      .join("");
  return (
    '<svg viewBox="0 0 120 120" width="150" height="150" style="transform:rotate(-90deg)"><circle r="42" cx="60" cy="60" fill="none" stroke="var(--bg2)" stroke-width="16"/>' +
    sg +
    "</svg>"
  );
}
function rIns() {
  var i = curI(),
    c = C[i],
    r = sums(i),
    g = gastosCat(i),
    ks = Object.keys(g).sort(function (a, b) {
      return g[b].v - g[a].v;
    }),
    tot = ks.reduce(function (a, k) {
      return r2(a + g[k].v);
    }, 0),
    pr = i > 0 ? sums(i - 1) : null,
    h = "<h2>Indicadores de gastos</h2>";
  if (!tot)
    h +=
      '<div class="em">Sem gastos lançados neste período ainda. Lance um gasto e os indicadores aparecem aqui.</div>';
  else {
    var it = ks.slice(0, 6).map(function (k) {
        return { n: g[k].n, v: g[k].v, c: icm(g[k].n)[2] };
      }),
      rs = ks.slice(6).reduce(function (a, k) {
        return r2(a + g[k].v);
      }, 0);
    if (rs > 0) it.push({ n: "Outros", v: rs, c: "#94a3b8" });
  }
  var dias = Math.max(1, c.el),
    gm = tot / dias,
    fx = c.tot / 30,
    rt = 0;
  for (var j = 0; j < NP; j++) rt = add(rt, sub(sums(j).reserva, sums(j).usoreserva));
  var au = gm + fx > 0 ? rt / (gm + fx) : 0,
    cells = [
      ["Gasto médio por dia", fmt(gm), "dias trabalhados"],
      [
        "A reserva cobre",
        au >= 1 ? Math.floor(au) + " dias" : au > 0 ? "menos de 1 dia" : "—",
        "no seu ritmo de gastos",
      ],
    ];
  if (pr && pr.gasto > 0)
    cells.push([
      "Vs. período anterior",
      (tot >= pr.gasto ? "+" : "−") +
        Math.round((Math.abs(sub(tot, pr.gasto)) / pr.gasto) * 100) +
        "%",
      "gastos " + (tot >= pr.gasto ? "maiores" : "menores"),
    ]);
  if (ks[0])
    cells.push([
      "Categoria que mais pesa",
      esc(g[ks[0]].n),
      Math.round((g[ks[0]].v / tot) * 100) + "% dos gastos",
    ]);
  h +=
    '<div class="ig">' +
    cells
      .map(function (x) {
        return (
          '<div><div class="k">' +
          x[0] +
          '</div><div class="iv">' +
          x[1] +
          '</div><div class="kt">' +
          x[2] +
          "</div></div>"
        );
      })
      .join("") +
    "</div>";
  setH($("insg"), h);
}

/* Central de alertas: contas, orçamentos, backup */
function rAl() {
  var h = new Date(),
    t0 = new Date(h.getFullYear(), h.getMonth(), h.getDate()),
    i = curI(),
    al = [];
  for (var m0 = 0; m0 <= i + 1; m0++)
    (function (m) {
      if (m >= NP) return;
      S.contas.forEach(function (c) {
        if (!cobra(c, m) || paga(c, m)) return;
        var dv = vdate(c, m),
          n = Math.round((dv - t0) / 864e5);
        if (n < 0)
          al.push({
            s: 0,
            t: c.nome + " atrasada há " + -n + (n == -1 ? " dia" : " dias"),
            d: fmt(pgRest(c, m)) + " · venceu " + dmy(iso(dv)).slice(0, 5),
            c: "var(--rd)",
            n: c.nome,
          });
        else if (n >= 0 && n <= 7)
          al.push({
            s: 1 + n / 10,
            t:
              c.nome +
              (n == 0 ? " vence hoje" : n == 1 ? " vence amanhã" : " vence em " + n + " dias"),
            d: fmt(pgRest(c, m)) + " · dia " + dmy(iso(dv)).slice(0, 5),
            c: n <= 3 ? "var(--am)" : "var(--ac)",
            n: c.nome,
          });
      });
    })(m0);
  orcData(i).forEach(function (o) {
    if (o.p >= 1)
      al.push({
        s: 0.5,
        t: "Orçamento de " + o.n + " estourou",
        d: fmt(o.s) + " de " + fmt(o.l),
        c: "var(--rd)",
        n: o.n,
      });
    else if (o.p >= 0.8)
      al.push({
        s: 1.5,
        t: o.n + " já usou " + Math.round(o.p * 100) + "% do limite",
        d: fmt(o.l - o.s) + " restantes",
        c: "var(--am)",
        n: o.n,
      });
  });
  var lb = 0;
  try {
    lb = +localStorage.getItem("fluxobk") || 0;
  } catch (e) {}
  if (S.lanc.length >= 10 && Date.now() - lb > 30 * 864e5)
    al.push({
      s: 2,
      t: "Faça um backup dos seus dados",
      d: lb ? "o último foi há mais de 30 dias" : "você ainda não baixou nenhum",
      c: "var(--ac)",
      n: "backup",
    });
  al.sort(function (a, b) {
    return a.s - b.s;
  });
  al = al.slice(0, 5);
  $("central").style.display = al.length ? "block" : "none";
  setH(
    $("central"),
    al.length
      ? "<h2>Central de alertas</h2>" +
          al
            .map(function (a) {
              return (
                '<div class="li al2"><span style="width:4px;align-self:stretch;border-radius:4px;background:' +
                a.c +
                '"></span>' +
                bic(a.n, 36) +
                '<div class="d">' +
                esc(a.t) +
                "<small>" +
                a.d +
                "</small></div></div>"
              );
            })
            .join("")
      : ""
  );
}

/* Listas de gerenciamento na aba Mais */
function rLists() {
  setH(
    $("ol"),
    S.orc.length
      ? S.orc
          .map(function (o) {
            return (
              '<div class="li">' +
              bic(o.categoria, 32) +
              '<div class="d">' +
              esc(o.categoria) +
              "<small>limite mensal</small></div><b>" +
              fmt(o.limite) +
              '</b><button class="g" data-x="oedit" data-i="' +
              o.id +
              '" aria-label="Editar">✎</button><button class="g" data-x="odel" data-i="' +
              o.id +
              '" aria-label="Excluir">✕</button></div>'
            );
          })
          .join("")
      : '<div class="em">Nenhum orçamento ainda.</div>'
  );
  setH(
    $("ml"),
    S.metas.length
      ? S.metas
          .map(function (m) {
            return (
              '<div class="li">' +
              bic(m.nome, 32) +
              '<div class="d">' +
              esc(m.nome) +
              "<small>meta " +
              fmt(m.alvo) +
              (m.prazo ? " · prazo " + m.prazo.split("-").reverse().join("/") : "") +
              "</small></div><b>" +
              fmt(m.guardado || 0) +
              '</b><button class="g" data-x="mdel" data-i="' +
              m.id +
              '" aria-label="Excluir">✕</button></div>'
            );
          })
          .join("")
      : '<div class="em">Nenhuma meta ainda.</div>'
  );
}

/* Modo privacidade (oculta valores, como nos apps de banco) */
var PV = false;
try {
  PV = localStorage.getItem("fluxopv") == "1";
} catch (e) {}
var EYE1 =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  EYE0 =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/></svg>';
function applyPV() {
  document.body.classList.toggle("pv", PV);
  var b = $("eye");
  if (b) {
    b.innerHTML = PV ? EYE0 : EYE1;
    b.title = PV ? "Mostrar valores" : "Ocultar valores";
    b.setAttribute("aria-label", b.title);
  }
}

document.addEventListener("click", function (ev) {
  var b = ev.target.closest("[data-x]");
  if (!b) return;
  var a = b.dataset.x,
    i = b.dataset.i;
  if (a == "olho") {
    PV = !PV;
    try {
      localStorage.setItem("fluxopv", PV ? "1" : "0");
    } catch (e) {}
    applyPV();
    return;
  }
  if (a == "neworc" || a == "newmet") {
    go("mais");
    var d = $(a == "neworc" ? "d-orc" : "d-met");
    d.open = true;
    d.scrollIntoView({ behavior: "smooth" });
    return;
  }
  if (a == "mdep" || a == "mret") {
    var m = find("metas", i),
      inp = $("md_" + i),
      v = inp ? num(inp.value) : 0;
    if (!m || !(v > 0)) return;
    put(
      "metas",
      Object.assign({}, m, { guardado: Math.max(0, (m.guardado || 0) + (a == "mdep" ? v : -v)) })
    );
    return;
  }
  if (a == "odel" || a == "mdel") {
    if (b.dataset.arm != "1") {
      b.dataset.arm = "1";
      b.textContent = "Confirmar?";
      b.style.color = "var(--rd)";
      setTimeout(function () {
        b.dataset.arm = "";
        b.textContent = "✕";
        b.style.color = "";
      }, 3000);
      return;
    }
    rem(a == "odel" ? "orc" : "metas", i);
    return;
  }
  if (a == "oedit") {
    var o = find("orc", i);
    if (o) {
      $("onm").value = o.categoria;
      $("olm").value = o.limite;
      $("d-orc").open = true;
      $("olm").focus();
    }
    return;
  }
  if (a == "imp") {
    $("imp").click();
    return;
  }
});
$("of").onsubmit = function (ev) {
  ev.preventDefault();
  var n = catN($("onm").value, "gasto"),
    l = num($("olm").value);
  if (!n || !(l > 0)) return;
  put("orc", { id: "o_" + (nk(n).replace(/[^a-z0-9]+/g, "_") || "x"), categoria: n, limite: l });
  $("of").reset();
};
$("mf").onsubmit = function (ev) {
  ev.preventDefault();
  var n = $("mnm").value.trim(),
    al = num($("mal").value),
    g = num($("mgu").value) || 0;
  if (!n || !(al > 0)) return;
  put("metas", { id: "m" + nid(), nome: n, alvo: al, guardado: g, prazo: $("mpz").value || "" });
  $("mf").reset();
};
$("bq").addEventListener("input", function () {
  render();
});
$("imp").onchange = function () {
  var f = this.files[0];
  if (!f) return;
  var r = new FileReader();
  r.onload = function () {
    try {
      var o = JSON.parse(r.result),
        n = 0,
        tot = 0;
      if (!o || typeof o != "object" || Array.isArray(o)) throw 0;
      ["lanc", "contas", "folgas", "pagos", "orc", "metas", "cfg", "vals"].forEach(function (k) {
        var raw = Array.isArray(o[k]) ? o[k] : [],
          ok = cleanList(k, raw);
        tot += raw.length;
        n += ok.length;
        if (cols)
          ok.forEach(function (x) {
            put(k, x);
          });
        else
          ok.forEach(function (x) {
            var i = S[k].findIndex(function (y) {
              return y.id == x.id;
            });
            if (i < 0) S[k].push(x);
            else S[k][i] = x;
          });
      });
      if (!cols) {
        persist();
        render();
      }
      $("impst").textContent =
        n +
        " itens importados." +
        (tot > n ? " " + (tot - n) + " ignorados por dados inválidos." : "");
    } catch (e) {
      $("impst").textContent = "Arquivo inválido.";
    }
  };
  r.readAsText(f);
  this.value = "";
};
