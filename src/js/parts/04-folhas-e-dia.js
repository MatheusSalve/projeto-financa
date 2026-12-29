/* ===== Folhas de edição (abrem sem rolar a página) e página do dia ===== */
var dopen = false,
  DW = [
    "Domingo",
    "Segunda-feira",
    "Terça-feira",
    "Quarta-feira",
    "Quinta-feira",
    "Sexta-feira",
    "Sábado",
  ];
function shOpen(id) {
  var op0 = document.activeElement;
  shClose();
  shOpen._op = op0;
  var e = $(id);
  if (!e) return;
  if (!e._mk) {
    e._mk = document.createComment("sh");
    e.parentNode.insertBefore(e._mk, e);
  }
  document.body.appendChild(e);
  e.classList.add("sheet");
  document.body.classList.add("sheet-on");
  if (!shOpen._op || !shOpen._op.isConnected) shOpen._op = document.activeElement;
  e.setAttribute("role", "dialog");
  e.setAttribute("aria-modal", "true");
  var hh = e.querySelector("h2,h3");
  if (hh) {
    if (!hh.id) hh.id = "sht_" + id;
    e.setAttribute("aria-labelledby", hh.id);
  }
  setTimeout(function () {
    if (!e.classList.contains("sheet") || e.contains(document.activeElement)) return;
    var f = e.querySelector(
      "input:not([type=hidden]):not([type=radio]):not([type=checkbox]),select,textarea"
    );
    try {
      (f || hh || e).focus({ preventScroll: true });
    } catch (x) {}
  }, 30);
}
document.addEventListener("keydown", function (ev) {
  if (ev.key != "Tab") return;
  var e = document.querySelector(".sheet:not(.ghostx)");
  if (!e) return;
  var f = [].slice
    .call(
      e.querySelectorAll(
        "a[href],button,input,select,textarea,summary,[tabindex]:not([tabindex='-1'])"
      )
    )
    .filter(function (x) {
      return !x.disabled && x.offsetParent !== null && x.type != "hidden";
    });
  if (!f.length) return;
  var a = document.activeElement,
    i = f.indexOf(a);
  if (!e.contains(a)) {
    ev.preventDefault();
    f[0].focus();
  } else if (ev.shiftKey && i <= 0) {
    ev.preventDefault();
    f[f.length - 1].focus();
  } else if (!ev.shiftKey && i == f.length - 1) {
    ev.preventDefault();
    f[0].focus();
  }
});
function shClose() {
  var abertas = document.querySelectorAll(".sheet:not(.ghostx)");
  if (abertas.length && !motionOff())
    abertas.forEach(function (e) {
      var g = e.cloneNode(true);
      g.classList.add("ghostx");
      g.removeAttribute("id");
      g.querySelectorAll("[id]").forEach(function (x) {
        x.removeAttribute("id");
      });
      g.querySelectorAll("input,button,select,textarea,a").forEach(function (x) {
        x.tabIndex = -1;
        x.removeAttribute("name");
      });
      g.setAttribute("aria-hidden", "true");
      document.body.appendChild(g);
      setTimeout(function () {
        g.remove();
      }, 240);
    });
  document.querySelectorAll(".sheet:not(.ghostx)").forEach(function (e) {
    e.classList.remove("sheet");
    if (e._mk && e._mk.parentNode) e._mk.parentNode.insertBefore(e, e._mk.nextSibling);
  });
  document.body.classList.remove("sheet-on");
  var op = shOpen._op;
  shOpen._op = null;
  if (op && op.isConnected && op != document.body && op.focus)
    try {
      op.focus({ preventScroll: true });
    } catch (x) {}
}
function shAll() {
  resetC();
  resetF();
  shClose();
}

function jn(a) {
  return a.length < 2 ? a[0] || "" : a.slice(0, -1).join(", ") + " e " + a[a.length - 1];
}
function sm(a) {
  return a.reduce(function (t, e) {
    return r2(t + e.valor);
  }, 0);
}
function ctot(arr) {
  var t = {};
  arr.forEach(function (e) {
    var cn = catN(e.categoria, e.tipo) || "Outros",
      k = nk(cn);
    t[k] = t[k] || { n: cn, v: 0, l: [] };
    t[k].v = add(t[k].v, e.valor);
    t[k].l.push(e);
  });
  return Object.keys(t)
    .map(function (k) {
      return t[k];
    })
    .sort(function (a, b) {
      return b.v - a.v;
    });
}

/* Gráfico de barras com o valor escrito em cada barra */
function vbars(it) {
  var W = 360,
    H = 196,
    B = 34,
    T = 26,
    mx = 1,
    n = it.length,
    g = "";
  it.forEach(function (x) {
    if (x.v > mx) mx = x.v;
  });
  var bw = Math.min(56, W / n - 26);
  it.forEach(function (x, i) {
    var cx = (W / n) * (i + 0.5),
      h = (x.v / mx) * (H - B - T),
      y = H - B - h;
    g +=
      '<rect class="vb" x="' +
      (cx - bw / 2).toFixed(1) +
      '" y="' +
      y.toFixed(1) +
      '" width="' +
      bw.toFixed(1) +
      '" height="' +
      Math.max(h, 2).toFixed(1) +
      '" rx="7" fill="' +
      x.c +
      '" style="animation-delay:' +
      (i * 0.08).toFixed(2) +
      's"/><text class="vl" x="' +
      cx.toFixed(1) +
      '" y="' +
      (y - 8).toFixed(1) +
      '" text-anchor="middle">' +
      fmt(x.v) +
      '</text><text x="' +
      cx.toFixed(1) +
      '" y="' +
      (H - 12) +
      '" text-anchor="middle">' +
      x.n +
      "</text>";
  });
  return (
    '<svg viewBox="0 0 ' +
    W +
    " " +
    H +
    '" width="100%" role="img" aria-label="Comparativo do dia"><line x1="6" x2="' +
    (W - 6) +
    '" y1="' +
    (H - B) +
    '" y2="' +
    (H - B) +
    '" stroke="var(--bd)"/>' +
    g +
    "</svg>"
  );
}

/* Seção de ganhos ou gastos: visão geral (rosca + categorias) e detalhada (cada lançamento) */
function dsec(tit, arr, neg, d) {
  var cl = neg ? "rd" : "gn",
    tot = sm(arr);
  if (!arr.length)
    return (
      '<div class="c dsc"><h2>' +
      tit +
      '</h2><div class="em">Nenhum ' +
      (neg ? "gasto" : "ganho") +
      ' lançado neste dia.</div><button class="g" data-a="dlan" data-i="' +
      d +
      '">+ Lançar</button></div>'
    );
  var cs = ctot(arr),
    it = cs.map(function (x) {
      return { n: x.n, v: x.v, c: icm(x.n)[2] };
    }),
    nm = cs.map(function (x) {
      return esc(x.n) + " (" + fmt(x.v) + ")";
    });
  return (
    '<div class="c dsc"><h2>' +
    tit +
    '</h2><p class="lead">Total ' +
    (neg ? "gasto" : "ganho") +
    ': <b class="' +
    cl +
    '">' +
    fmt(tot) +
    "</b>. " +
    (neg ? "O dinheiro saiu em " : "Vieram de ") +
    jn(nm) +
    ".</p>" +
    '<div class="dsub">Visão geral</div><div class="dw"><div class="dc">' +
    donut(it, tot) +
    '<div class="dm"><b style="font-size:' +
    (fmt(tot).length > 10 ? 12 : 14) +
    'px">' +
    fmt(tot) +
    "</b><span>" +
    (neg ? "gastos" : "ganhos") +
    '</span></div></div><div class="dl">' +
    it
      .map(function (x) {
        return (
          '<div class="dr"><i style="background:' +
          x.c +
          '"></i><span>' +
          esc(x.n) +
          "</span><em>" +
          fmt(x.v) +
          "</em><b>" +
          Math.round((x.v / tot) * 100) +
          "%</b></div>"
        );
      })
      .join("") +
    "</div></div>" +
    '<div class="dsub">Detalhado</div>' +
    cs
      .map(function (g) {
        return (
          '<div class="dg"><div class="dgh">' +
          bic(g.n, 30) +
          '<div class="d"><b>' +
          esc(g.n) +
          "</b><small>" +
          g.l.length +
          (g.l.length > 1 ? " lançamentos" : " lançamento") +
          '</small></div><b class="' +
          cl +
          '">' +
          fmt(g.v) +
          "</b></div>" +
          subLine(g.l) +
          g.l
            .map(function (e) {
              return (
                '<div class="dge"><span class="d">' +
                (e.desc ? esc(e.desc) : "sem descrição") +
                "</span><b>" +
                fmt(e.valor) +
                '</b><button class="g" data-a="edit" data-i="' +
                e.id +
                '" aria-label="Editar">✎</button><button class="g" data-a="del" data-i="' +
                e.id +
                '" aria-label="Excluir">✕</button></div>'
              );
            })
            .join("") +
          "</div>"
        );
      })
      .join("") +
    "</div>"
  );
}

function rDay() {
  var dv = $("dayv"),
    cl = $("calc");
  if (!dv || !cl) return;
  if (!(dopen && dsel && tab == "cal")) {
    dv.style.display = "none";
    cl.style.display = "";
    document.body.classList.remove("dayopen");
    return;
  }
  var d = dsel,
    i = idx(d),
    c = C[i];
  if (!c) {
    dopen = false;
    return;
  }
  document.body.classList.add("dayopen");
  dv.style.display = "block";
  cl.style.display = "none";
  var st = stat(d, c),
    L = S.lanc.filter(function (e) {
      return e.data == d;
    }),
    gA = L.filter(function (e) {
      return e.tipo == "ganho";
    }),
    xA = L.filter(function (e) {
      return e.tipo == "gasto";
    }),
    rA = L.filter(function (e) {
      return e.tipo == "reserva" || e.tipo == "usoreserva";
    }),
    reA = L.filter(function (e) {
      return e.tipo == "reembolso";
    }),
    tg = sm(gA),
    tx = sm(xA),
    tr = sm(
      rA.filter(function (e) {
        return e.tipo == "reserva";
      })
    ),
    dt = new Date(d + "T12:00:00"),
    td = iso(new Date()),
    df = Math.round((dt - new Date(td + "T12:00:00")) / 864e5),
    rel = df == 0 ? "Hoje" : df == -1 ? "Ontem" : df == 1 ? "Amanhã" : "",
    lab =
      DW[dt.getDay()] +
      ", " +
      dt.getDate() +
      " de " +
      MN[dt.getMonth()].toLowerCase() +
      " de " +
      dt.getFullYear(),
    SM = {
      off: ["Dia de folga", "var(--mu)"],
      fut: [d > td ? "Dia futuro" : "Sem lançamentos", "var(--mu)"],
      b: ["Meta superada", "var(--ac)"],
      g: ["Meta cumprida", "var(--gn)"],
      y: ["Meta parcial", "var(--am)"],
      r: ["Meta não cumprida", "var(--rd)"],
    }[st.cl] || ["", "var(--mu)"],
    sd = dayCash(d).s,
    mi = i,
    cds = S.contas.filter(function (k) {
      return cobra(k, mi) && iso(vdate(k, mi)) == d;
    }),
    h =
      '<div class="dh"><button class="g" data-x="dback">‹ Calendário</button><span style="flex:1"></span><button class="g" data-x="dprev" aria-label="Dia anterior">‹</button><button class="g" data-x="dnext" aria-label="Próximo dia">›</button></div>' +
      '<div class="dhd"><div class="sub">' +
      (rel || "Resumo do dia") +
      "</div><h1>" +
      lab +
      '</h1><span class="chip" style="--cc:' +
      SM[1] +
      '">' +
      SM[0] +
      "</span>" +
      (st.al
        ? ' <span class="chip" style="--cc:var(--rd)">⚠ Gastou mais do que ganhou</span>'
        : "") +
      "</div>" +
      '<div class="grid">' +
      card("Ganhos", fmt(tg), "gn", gA.length + (gA.length == 1 ? " lançamento" : " lançamentos")) +
      card("Gastos", fmt(tx), "rd", xA.length + (xA.length == 1 ? " lançamento" : " lançamentos")) +
      card("Saldo do dia", fmt(sd), sd < 0 ? "rd" : "gn", "ganhos − gastos") +
      card(
        "Meta do dia",
        fmt(st.m),
        "",
        st.m ? Math.round((tg / st.m) * 100) + "% atingida" : "dia de folga"
      ) +
      "</div>" +
      sobraHtml(d) +
      '<div class="c"><h2>Ganhos x gastos do dia</h2>' +
      vbars([
        { n: "Ganhos", v: tg, c: "var(--gn)" },
        { n: "Gastos", v: tx, c: "var(--rd)" },
        { n: "Meta", v: st.m, c: "var(--ac)" },
        { n: "Reserva", v: tr, c: "var(--am)" },
      ]) +
      "</div>" +
      dsec("Ganhos do dia", gA, false, d) +
      dsec("Gastos do dia", xA, true, d) +
      (reA.length ? dsec("Reembolsos do dia", reA, false, d) : "");
  if (cds.length)
    h +=
      '<div class="c"><h2>Contas que vencem neste dia</h2>' +
      cds
        .map(function (k) {
          var ok = paga(k, mi);
          return (
            '<div class="li">' +
            bic(k.nome, 36) +
            '<div class="d">' +
            esc(k.nome) +
            "<small>" +
            (ok ? "paga" : "vence neste dia") +
            "</small></div><b>" +
            fmt(vm(k, mi)) +
            '</b><button class="g ' +
            (ok ? "bg" : "") +
            '" style="' +
            (ok ? "color:#fff" : "") +
            '" data-a="paga3" data-i="' +
            k.id +
            '" data-m="' +
            mi +
            '">' +
            (ok ? "Pago ✓" : "Paguei") +
            "</button></div>"
          );
        })
        .join("") +
      "</div>";
  if (rA.length)
    h +=
      '<div class="c"><h2>Reserva</h2>' +
      rA
        .map(function (e) {
          return (
            '<div class="li">' +
            bic("reserva", 36) +
            '<div class="d">' +
            (e.tipo == "reserva" ? "Guardado na reserva" : "Usado da reserva") +
            (e.desc ? "<small>" + esc(e.desc) + "</small>" : "") +
            '</div><b class="' +
            (e.tipo == "reserva" ? "am" : "rd") +
            '">' +
            fmt(e.valor) +
            '</b><button class="g" data-a="edit" data-i="' +
            e.id +
            '" aria-label="Editar">✎</button><button class="g" data-a="del" data-i="' +
            e.id +
            '" aria-label="Excluir">✕</button></div>'
          );
        })
        .join("") +
      "</div>";
  var pgd = S.pagos
    .filter(function (p) {
      var cq = find("contas", p.conta);
      return p.data == d && cq && cobra(cq, p.mes);
    })
    .map(function (p) {
      var cc = find("contas", p.conta);
      return cc
        ? '<div class="li"><div class="d">✅ ' +
            esc(cc.nome) +
            "<small>" +
            (p.parcial ? "pagamento parcial neste dia" : "marcada como paga neste dia") +
            "</small></div><b>" +
            fmt(p.v != null ? p.v : vm(cc, p.mes)) +
            "</b></div>"
        : "";
    })
    .join("");
  if (pgd) h += '<div class="c"><h2>Contas pagas neste dia</h2>' + pgd + "</div>";
  h +=
    '<button data-a="dlan" data-i="' +
    d +
    '" style="width:100%;margin-top:4px">+ Lançar neste dia</button>';
  setH(dv, h);
}

document.addEventListener("click", function (ev) {
  var b = ev.target.closest("[data-x]");
  if (!b) return;
  var a = b.dataset.x;
  if (a == "shx") {
    shAll();
    return;
  }
  if (a == "dback") {
    dopen = false;
    render();
    window.scrollTo(0, 0);
    return;
  }
  if (a == "dprev" || a == "dnext") {
    var x = new Date(dsel + "T12:00:00");
    x.setDate(x.getDate() + (a == "dnext" ? 1 : -1));
    var k = iso(x);
    if (k < C[0].s || k > C[NP - 1].e) return;
    dsel = k;
    var ni = idx(k);
    if (ni != sel) {
      sel = ni;
      $("mes").value = sel;
    }
    render();
    window.scrollTo(0, 0);
  }
});
document.addEventListener("keydown", function (ev) {
  if (ev.key == "Escape" && document.body.classList.contains("sheet-on")) shAll();
});
var _go = go;
go = function (t) {
  if (t != "cal") dopen = false;
  _go(t);
  try {
    rDay();
  } catch (e) {}
};
