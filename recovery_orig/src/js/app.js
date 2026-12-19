var META = 200,
  RES = 40,
  DIA = 0,
  OBJ = 0,
  dsel = null,
  allm = false,
  DEF = [
    ["c1", "Aluguel", 1100, "2027-01", 0],
    ["c2", "Internet", 140, "2027-01", 0],
    ["c3", "Móveis", 400, "2027-01", 3],
    ["c4", "Caução (1ª parte)", 600, "2027-01", 1],
    ["c5", "Caução (2ª parte)", 500, "2027-02", 1],
  ];
var MN = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];
var NP = 61,
  W0 = 0,
  WN = 13,
  vctx = null;
var S = {
    lanc: [],
    contas: [],
    folgas: [],
    pagos: [],
    cfg: [],
    orc: [],
    metas: [],
    prefs: [],
    vals: [],
  },
  cols = null,
  DL = null,
  sel = 0,
  tab = "res",
  ed = null,
  ced = null,
  C = [];
var $ = function (i) {
  return document.getElementById(i);
};
var IC = {
    sun: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  },
  tm = "dark",
  _tt = 0;

function applyTheme(m) {
  tm = m == "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", tm);
  var b = $("thm"),
    n = tm == "dark" ? "Mudar para o tema claro" : "Mudar para o tema escuro";
  if (b) {
    b.innerHTML = tm == "dark" ? IC.sun : IC.moon;
    b.title = n;
    b.setAttribute("aria-label", n);
  }
  var mt = document.querySelector("meta[name=theme-color]");
  if (mt) mt.setAttribute("content", tm == "dark" ? "#0a1020" : "#f3f5f9");
}
applyTheme(tm);
var TL = {
    ganho: "ganho",
    gasto: "gasto",
    reserva: "guardado na reserva",
    usoreserva: "gasto da reserva",
  },
  gmod = "mes";
var ML = function (i) {
  return i ? MN[(i + 11) % 12] : "Dezembro 2026";
};
var fmt = function (n) {
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
};
var esc = function (s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
};
function iso(d) {
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}
function dmy(s) {
  return s.split("-").reverse().join("/");
}
function toast(t) {
  var e = $("toast");
  if (!e) return;
  e.textContent = t;
  e.classList.remove("u");
  e.classList.add("on");
  clearTimeout(e._t);
  e._t = setTimeout(function () {
    e.classList.remove("on");
  }, 2600);
}
function msg(t) {
  var e = $("sync");
  if (t.indexOf("salvos na sua conta") >= 0) {
    e.textContent = "● Sincronizado na sua conta";
    e.style.color = "var(--gn)";
    return;
  }
  if (t.indexOf("só neste aparelho") >= 0 && t.indexOf("Demorou") < 0) {
    e.textContent = window.CF_LOCAL
      ? "● Salvando neste navegador. Faça backups em Mais"
      : "● Salvando só neste aparelho.";
    e.style.color = "var(--am)";
    return;
  }
  if (t.indexOf("Carregando") >= 0) {
    e.textContent = "● Carregando seus dados…";
    e.style.color = "var(--mu)";
    return;
  }
  toast(t);
}
function nid() {
  return String(Date.now()) + Math.floor(Math.random() * 1e3);
}
function persist() {
  try {
    localStorage.setItem("cf27", JSON.stringify(S));
  } catch (e) {}
}
function put(k, o) {
  if (cols) {
    cols[k]
      .doc(o.id)
      .set(o)
      .catch(function () {
        msg("Não consegui salvar. Tente de novo.");
      });
  } else {
    var i = S[k].findIndex(function (x) {
      return x.id == o.id;
    });
    if (i < 0) S[k].push(o);
    else S[k][i] = o;
    persist();
    render();
  }
}
function rem(k, id) {
  if (cols) {
    cols[k]
      .doc(id)
      .delete()
      .catch(function () {
        msg("Não consegui excluir.");
      });
  } else {
    S[k] = S[k].filter(function (x) {
      return x.id != id;
    });
    persist();
    render();
  }
}
function cobra(c, m) {
  var p = c.ini.split("-"),
    d = m - ((+p[0] - 2027) * 12 + +p[1]);
  return d >= 0 && (c.n == 0 || d < c.n);
}
function cyc(m) {
  var s = new Date(2027, m - 1, 1),
    e = new Date(2027, m, 0),
    n = Math.round((e - s) / 864e5) + 1,
    w = 0,
    el = 0,
    t = iso(new Date());
  for (var i = 0; i < n; i++) {
    var d = new Date(s.getFullYear(), s.getMonth(), s.getDate() + i),
      k = iso(d);
    if (
      d.getDay() != 1 &&
      !S.folgas.some(function (f) {
        return f.id == k;
      })
    ) {
      w++;
      if (k <= t) el++;
    }
  }
  var b = S.contas.filter(function (c) {
    return cobra(c, m);
  });
  var tot = b.reduce(function (a, c) {
      return a + vm(c, m);
    }, 0),
    md = w ? Math.max(META, tot / w + RES + DIA) : META;
  return {
    s: iso(s),
    e: iso(e),
    w: w,
    el: el,
    b: b,
    tot: tot,
    md: md,
    meta: w * md,
    res: w * RES,
    due: m ? new Date(2027, m - 1, 14) : null,
  };
}
function idx(d) {
  for (var i = 0; i < NP; i++) {
    if (d >= C[i].s && d <= C[i].e) return i;
  }
  return d < C[0].s ? 0 : NP - 1;
}
function sums(i) {
  var r = { ganho: 0, gasto: 0, reserva: 0, usoreserva: 0 };
  S.lanc.forEach(function (e) {
    if (idx(e.data) == i) r[e.tipo] += e.valor;
  });
  return r;
}
function paga(c, m) {
  return S.pagos.some(function (p) {
    return p.id == c.id + "_" + m;
  });
}
function card(k, v, cl, x) {
  return (
    '<div class="c"><div class="k">' +
    k +
    '</div><div class="v ' +
    (cl || "") +
    '">' +
    v +
    "</div>" +
    (x ? '<div class="sub">' + x + "</div>" : "") +
    "</div>"
  );
}
function render() {
  var g0 = S.cfg && S.cfg[0];
  if (g0) {
    META = g0.piso;
    RES = g0.res / 6;
    DIA = g0.dia || 0;
    OBJ = g0.obj || 0;
  }
  C = [];
  for (var i = 0; i < NP; i++) C.push(cyc(i));
  if (sel >= NP) sel = NP - 1;
  W0 = winStart(sel);
  WN = winN(W0);
  var c = C[sel],
    r = sums(sel),
    pg = c.b.filter(function (b) {
      return paga(b, sel);
    }),
    vp = pg.reduce(function (a, b) {
      return a + vm(b, sel);
    }, 0),
    saldo = r.ganho - r.gasto - c.tot - r.reserva;
  $("per").textContent =
    "Período: " +
    dmy(c.s) +
    " a " +
    dmy(c.e) +
    " · " +
    c.w +
    " dias de trabalho · meta " +
    fmt(c.md) +
    " por dia";
  var rt = 0;
  for (var j = 0; j < NP; j++) rt += sums(j).reserva - sums(j).usoreserva;
  $("cards").innerHTML =
    card("Ganhos", fmt(r.ganho), "gn") +
    card("Gastos", fmt(r.gasto), "rd") +
    card("Contas do período", fmt(c.tot), "", "pagas " + fmt(vp)) +
    card("Reserva do período", fmt(r.reserva), "", "alvo " + fmt(c.res)) +
    card(
      "Reserva acumulada",
      fmt(rt),
      "gn",
      OBJ ? "de " + fmt(OBJ) + " (" + Math.round((rt / OBJ) * 100) + "%)" : "no ano"
    ) +
    card("Saldo livre", fmt(saldo), saldo < 0 ? "rd" : "gn");
  var p = c.meta ? Math.min(100, (r.ganho / c.meta) * 100) : 0;
  $("pb").style.width = p + "%";
  $("pt").textContent =
    fmt(r.ganho) +
    " de " +
    fmt(c.meta) +
    " (" +
    Math.round(p) +
    "%) · faltam " +
    fmt(Math.max(0, c.meta - r.ganho));
  var t = iso(new Date()),
    rit = "";
  if (c.el > 0 && t <= c.e) {
    var df = r.ganho - c.el * c.md,
      av = r.ganho / c.el;
    rit =
      '<b class="' +
      (df >= 0 ? "gn" : "rd") +
      '">' +
      (df >= 0 ? "+" : "−") +
      fmt(Math.abs(df)) +
      "</b> da meta até hoje · ritmo " +
      fmt(av) +
      "/dia · projeção " +
      fmt(av * c.w);
  }
  $("rit").innerHTML = rit;
  var pv = sel > 1 ? sums(sel - 1) : null;
  $("cmp").textContent = pv
    ? "Período anterior: ganhou " + fmt(pv.ganho) + " · gastou " + fmt(pv.gasto)
    : "";
  var dd = c.due
      ? Math.round(
          (c.due -
            new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) /
            864e5
        )
      : 0,
    fal = c.b.length - pg.length;
  var L = S.lanc
      .filter(function (e) {
        return (
          idx(e.data) == sel &&
          (!$("ft").value || e.tipo == $("ft").value) &&
          (!$("bq").value || nk(e.categoria + " " + (e.desc || "")).indexOf(nk($("bq").value)) >= 0)
        );
      })
      .sort(function (a, b) {
        return a.data < b.data ? 1 : -1;
      }),
    h = "";
  L.forEach(function (e) {
    var cl = e.tipo == "gasto" || e.tipo == "usoreserva" ? "rd" : e.tipo == "reserva" ? "am" : "gn",
      sg = e.tipo == "gasto" || e.tipo == "usoreserva" ? "− " : "+ ";
    h +=
      '<div class="li"><div class="d">' +
      esc(e.categoria) +
      (e.desc ? " · " + esc(e.desc) : "") +
      "<small>" +
      dmy(e.data) +
      " · " +
      (TL[e.tipo] || e.tipo) +
      '</small></div><b class="' +
      cl +
      '">' +
      sg +
      fmt(e.valor) +
      '</b><button class="g" data-a="edit" data-i="' +
      e.id +
      '" aria-label="Editar">✎</button><button class="g" data-a="del" data-i="' +
      e.id +
      '" aria-label="Excluir">✕</button></div>';
  });
  $("list").innerHTML = h || '<div class="em">Nenhum lançamento neste período.</div>';
  catList();
  $("fl").innerHTML = S.folgas
    .sort(function (a, b) {
      return a.id < b.id ? 1 : -1;
    })
    .map(function (f) {
      return (
        '<div class="li"><div class="d">' +
        dmy(f.id) +
        '</div><button class="g" data-a="delf" data-i="' +
        f.id +
        '">Remover</button></div>'
      );
    })
    .join("");
  var T = [0, 0, 0, 0, 0, 0],
    tb =
      "<tr><th>" +
      ylabS(W0) +
      "</th><th>Meta</th><th>Ganhos</th><th>Gastos</th><th>Contas</th><th>Reserva</th><th>Saldo</th></tr>",
    mx = 1,
    bars = "";
  var cI = idx(iso(new Date())),
    ds0 = "—";
  C.forEach(function (k, i) {
    if (i < W0 || i >= W0 + WN) return;
    var q = sums(i),
      s = q.ganho - q.gasto - k.tot - q.reserva,
      nul = i > cI && !(q.ganho || q.gasto || q.reserva);
    [k.meta, q.ganho, q.gasto, k.tot, q.reserva, i > cI ? 0 : s].forEach(function (v, j) {
      T[j] += v;
    });
    mx = Math.max(mx, q.ganho, q.gasto, q.reserva);
    tb +=
      '<tr class="' +
      (i == sel ? "on" : "") +
      (i > cI ? " fut" : "") +
      '"><td>' +
      ML(i) +
      "</td><td>" +
      fmt(k.meta) +
      "</td><td>" +
      (nul ? ds0 : fmt(q.ganho)) +
      "</td><td>" +
      (nul ? ds0 : fmt(q.gasto)) +
      "</td><td>" +
      fmt(k.tot) +
      "</td><td>" +
      (nul ? ds0 : fmt(q.reserva)) +
      '</td><td class="' +
      (nul ? "" : s < 0 ? "rd" : "gn") +
      '">' +
      (nul ? ds0 : fmt(s)) +
      "</td></tr>";
  });
  C.forEach(function (k, i) {
    if (i < W0 || i >= W0 + WN) return;
    var q = sums(i),
      x = 8 + (i - W0) * 45;
    [
      [q.ganho, "var(--gn)"],
      [q.gasto, "var(--rd)"],
      [q.reserva, "var(--ac)"],
    ].forEach(function (b, j) {
      var hh = (b[0] / mx) * 120;
      bars +=
        '<rect x="' +
        (x + j * 13) +
        '" y="' +
        (130 - hh) +
        '" width="11" height="' +
        hh +
        '" rx="2" fill="' +
        b[1] +
        '"/>';
    });
    bars += '<text x="' + (x + 19) + '" y="146" text-anchor="middle">' + mab(i) + "</text>";
  });

  $("yr").innerHTML =
    tb +
    '<tr class="t"><td>Total</td>' +
    T.map(function (v) {
      return "<td>" + fmt(v) + "</td>";
    }).join("") +
    "</tr>";
  var cc = C[sel],
    ds = new Date(cc.s + "T12:00:00"),
    de = new Date(cc.e + "T12:00:00"),
    ch = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
      .map(function (x) {
        return '<div class="h">' + x + "</div>";
      })
      .join("");
  var cnt = {};
  for (var zz = 0; zz < ds.getDay(); zz++) ch += "<div></div>";
  for (var d2 = new Date(ds); d2 <= de; d2.setDate(d2.getDate() + 1)) {
    var kk = iso(d2),
      qq = stat(kk, cc);
    cnt[qq.cl] = (cnt[qq.cl] || 0) + 1;
    var mm = mIdx(kk),
      bl = S.contas.filter(function (c) {
        return cobra(c, mm) && iso(vdate(c, mm)) == kk;
      }),
      vv = 0,
      ap = true;
    bl.forEach(function (c) {
      vv += vm(c, mm);
      if (!paga(c, mm)) ap = false;
    });
    ch +=
      '<div class="dy c' +
      qq.cl +
      (kk == t ? " today" : "") +
      '" data-a="dia" data-i="' +
      kk +
      '"><b>' +
      d2.getDate() +
      (d2.getDate() == 1 || kk == cc.s
        ? '<span class="sub"> ' + MN[d2.getMonth()].slice(0, 3) + "</span>"
        : "") +
      "</b>" +
      (qq.g ? "<small>" + kf(qq.g).replace(/\s/g, " ") + "</small>" : "") +
      (bl.length
        ? '<small style="color:var(--' +
          (ap ? "gn" : "am") +
          ')">' +
          (ap ? "✓ " : "🔔 ") +
          kf(vv) +
          "</small>"
        : "") +
      (qq.al ? '<span class="al">⚠</span>' : "") +
      "</div>";
  }
  $("cal").innerHTML = ch;
  var dh = "";
  if (dsel && dsel >= cc.s && dsel <= cc.e) {
    var sd = stat(dsel, cc),
      dm2 = mIdx(dsel);
    dh =
      '<div class="li"><div class="d"><b>' +
      dmy(dsel) +
      "</b><small>" +
      (sd.cl == "off" ? "Folga" : "Meta " + fmt(sd.m) + " · ganhou " + fmt(sd.g)) +
      '</small></div><button data-a="dlan" data-i="' +
      dsel +
      '">+ Lançar</button></div>';
    S.contas.forEach(function (c) {
      if (cobra(c, dm2) && iso(vdate(c, dm2)) == dsel)
        dh +=
          '<div class="li"><div class="d">🔔 ' +
          esc(c.nome) +
          "</div><b>" +
          fmt(vm(c, dm2)) +
          "</b></div>";
    });
    S.lanc
      .filter(function (e) {
        return e.data == dsel;
      })
      .forEach(function (e) {
        dh +=
          '<div class="li"><div class="d">' +
          esc(e.categoria) +
          (e.desc ? " · " + esc(e.desc) : "") +
          "<small>" +
          (TL[e.tipo] || e.tipo) +
          '</small></div><b class="' +
          (e.tipo == "gasto" || e.tipo == "usoreserva" ? "rd" : e.tipo == "reserva" ? "am" : "gn") +
          '">' +
          fmt(e.valor) +
          '</b><button class="g" data-a="edit" data-i="' +
          e.id +
          '" aria-label="Editar">✎</button><button class="g" data-a="del" data-i="' +
          e.id +
          '" aria-label="Excluir">✕</button></div>';
      });
  }
  $("dia").innerHTML = dh;
  $("calinfo").textContent =
    "Meta " +
    fmt(cc.md) +
    "/dia · " +
    (cnt.g || 0) +
    " verdes, " +
    (cnt.b || 0) +
    " azuis, " +
    (cnt.y || 0) +
    " amarelos, " +
    (cnt.r || 0) +
    " vermelhos";
  if (document.activeElement != $("gm") && document.activeElement != $("gr")) {
    $("gm").value = META;
    $("gr").value = Math.round(RES * 6);
    $("gd").value = DIA;
    $("go").value = OBJ;
  }
  var cT = C[idx(t)],
    st = stat(t, cT),
    inP = true;
  $("hj").style.display = inP ? "block" : "none";
  if (inP) {
    var sk = 0,
      dz = new Date();
    dz.setDate(dz.getDate() - 1);
    for (var n = 0; n < 200; n++, dz.setDate(dz.getDate() - 1)) {
      var kz = iso(dz);
      if (kz < C[0].s) break;
      var sz = stat(kz, C[idx(kz)]);
      if (sz.cl == "off") continue;
      if (sz.cl == "g" || sz.cl == "b") sk++;
      else break;
    }
    $("hjt").innerHTML =
      st.m == 0
        ? '<div class="em">Hoje é folga: sem meta.' +
          (st.g ? " Você ganhou <b>" + fmt(st.g) + "</b>." : "") +
          "</div>"
        : '<div class="hs"><div><span class="k">Meta</span><b>' +
          fmt(st.m) +
          '</b></div><div><span class="k">Ganhou</span><b class="gn">' +
          fmt(st.g) +
          '</b></div><div><span class="k">' +
          (st.g >= st.m ? "Status" : "Falta") +
          '</span><b class="' +
          (st.g >= st.m ? "gn" : "") +
          '">' +
          (st.g >= st.m ? "Meta batida" : fmt(st.m - st.g)) +
          "</b></div></div>" +
          (sk
            ? '<div class="sub">Sequência: ' +
              sk +
              (sk > 1 ? " dias seguidos" : " dia batendo a meta") +
              "</div>"
            : "");
    $("hb").style.width = (st.m ? Math.min(100, (st.g / st.m) * 100) : st.g ? 100 : 0) + "%";
  }
  var tl = S.lanc
    .slice()
    .sort(function (a, b) {
      return a.data < b.data ? 1 : a.data > b.data ? -1 : a.id < b.id ? 1 : -1;
    })
    .slice(0, 6);
  $("hl").style.display = tl.length ? "block" : "none";
  $("hll").innerHTML = tl.map(lrow).join("");
  $("cgn").innerHTML = catH("ganho");
  $("cgs").innerHTML = catH("gasto");
  var h0 = new Date();
  h0 = new Date(h0.getFullYear(), h0.getMonth(), h0.getDate());
  var tg = 0,
    tx = 0,
    tr = 0,
    tu = 0,
    tp = 0,
    up = [];
  S.lanc.forEach(function (e) {
    if (e.tipo == "ganho") tg += e.valor;
    else if (e.tipo == "gasto") tx += e.valor;
    else if (e.tipo == "reserva") tr += e.valor;
    else tu += e.valor;
  });
  for (var mj = 0; mj < NP; mj++)
    S.contas.forEach(function (cb) {
      if (cobra(cb, mj)) {
        if (paga(cb, mj)) tp += vm(cb, mj);
        else up.push({ id: cb.id, m: mj, n: cb.nome, v: vm(cb, mj), d: vdate(cb, mj) });
      }
    });
  up.sort(function (a, b) {
    return a.d - b.d;
  });
  var disp = tg - tx - tr - tp,
    acc = 0,
    ph = "";
  var u = up[0],
    pxh = "";
  if (!u) {
    pxh = '<h2>Próxima conta</h2><div class="em">Nenhuma conta em aberto.</div>';
  } else {
    var fa = Math.max(0, u.v - disp),
      dn = Math.round((u.d - h0) / 864e5),
      di = wdays(h0, new Date(u.d.getFullYear(), u.d.getMonth(), u.d.getDate() - 1));
    pxh =
      '<h2>Próxima conta</h2><div class="li" style="border:0;padding-top:0"><div class="d"><b style="font-size:17px">' +
      esc(u.n) +
      "</b><small>" +
      fmt(u.v) +
      " · vence " +
      dmy(iso(u.d)).slice(0, 5) +
      " (" +
      (dn < 0 ? "atrasada" : dn == 0 ? "hoje" : "em " + dn + (dn == 1 ? " dia" : " dias")) +
      ')</small></div><button data-a="paga2" data-i="' +
      u.id +
      '" data-m="' +
      u.m +
      '">Paguei</button></div>' +
      '<div style="margin-top:6px;font-size:16px">' +
      (fa <= 0
        ? '<b class="gn">Você já tem o valor.</b>'
        : di
          ? "Faça <b>" + fmt(fa / di) + " por dia</b> até lá."
          : '<b class="rd">Falta ' + fmt(fa) + " hoje.</b>") +
      '</div><div class="sub" style="margin-top:6px">Saldo disponível: <b class="' +
      (disp < 0 ? "rd" : "") +
      '">' +
      fmt(disp) +
      "</b> (ganhos − gastos − reserva − contas pagas)</div>" +
      (up.length > 1
        ? '<button class="g" data-a="vcon" style="margin-top:10px">Ver todas as contas</button>'
        : "");
  }
  $("prox").innerHTML = pxh;
  var iT = idx(t);
  $("arcs2").innerHTML = arcsHtml(iT);
  var mC = Math.max(1, iT);
  while (
    mC < NP &&
    !S.contas.some(function (c) {
      return cobra(c, mC);
    })
  )
    mC++;
  if (mC < NP) {
    var bC = S.contas.filter(function (c) {
        return cobra(c, mC);
      }),
      cvt = 0,
      cvr = 0;
    bC.forEach(function (c) {
      cvt += vm(c, mC);
      if (!c.n) cvr += vm(c, mC);
    });
    $("cvd").innerHTML =
      '<div class="hs" style="grid-template-columns:1fr 1fr"><div><span class="k">Custo de vida (' +
      MN[(mC + 11) % 12] +
      ")</span><b>" +
      fmt(cvt) +
      '</b></div><div><span class="k">Fixas recorrentes</span><b>' +
      fmt(cvr) +
      "</b></div></div>";
  } else $("cvd").innerHTML = "";
  var rsal = tr - tu;
  $("rsv").innerHTML =
    '<h2>Reserva</h2><div class="hs" style="grid-template-columns:1fr 1fr 1fr"><div><span class="k">Saldo</span><b class="gn">' +
    fmt(rsal) +
    '</b></div><div><span class="k">Guardado</span><b>' +
    fmt(tr) +
    '</b></div><div><span class="k">Usado</span><b class="rd">' +
    fmt(tu) +
    '</b></div></div><div style="display:flex;gap:8px;margin-top:12px"><button data-a="rg" style="flex:1">+ Guardar</button><button class="g" data-a="ru" style="flex:1">Gastar da reserva</button></div>';
  $("harc").innerHTML = arc(
    st.m ? st.g / st.m : st.g ? 1 : 0,
    "var(--gn)",
    st.m ? Math.round((st.g / st.m) * 100) + "%" : "Folga",
    "Meta de hoje",
    fmt(st.g) + " de " + fmt(st.m)
  );
  var ac2 = 0,
    ok2 = [];
  up.forEach(function (x) {
    ac2 += x.v;
    if (ac2 <= disp && ok2.length < 3) ok2.push(x);
  });
  $("pode").style.display = ok2.length ? "block" : "none";
  $("pode").innerHTML = ok2.length
    ? '<h2 style="color:var(--gn)">Você já tem o valor</h2>' +
      ok2
        .map(function (x) {
          return (
            '<div class="li" style="flex-wrap:nowrap"><div class="d"><b>' +
            esc(x.n) +
            "</b><small>" +
            fmt(x.v) +
            " · vence " +
            dmy(iso(x.d)).slice(0, 5) +
            '</small></div><button data-a="paga2" data-i="' +
            x.id +
            '" data-m="' +
            x.m +
            '">Pagar agora</button></div>'
          );
        })
        .join("") +
      '<div class="sub">Pague antes do vencimento e fique tranquilo.</div>'
    : "";
  $("gseg").innerHTML =
    '<button data-a="gmes" class="' +
    (gmod == "mes" ? "on" : "") +
    '">' +
    mab(sel) +
    ' · Mês</button><button data-a="gano" class="' +
    (gmod == "ano" ? "on" : "") +
    '">Ano todo</button>';
  $("arcs").innerHTML = arcsHtml(sel);
  if (gmod == "mes") {
    var k9 = C[sel],
      lb = [],
      g9 = [],
      x9 = [],
      m9 = [],
      ag = 0,
      ax = 0,
      am = 0,
      nd = Math.round((new Date(k9.e + "T12:00:00") - new Date(k9.s + "T12:00:00")) / 864e5) + 1;
    for (var d9 = 0; d9 < nd; d9++) {
      var dt9 = new Date(k9.s + "T12:00:00");
      dt9.setDate(dt9.getDate() + d9);
      var kk9 = iso(dt9);
      S.lanc.forEach(function (e) {
        if (e.data == kk9) {
          if (e.tipo == "ganho") ag += e.valor;
          else if (e.tipo == "gasto") ax += e.valor;
        }
      });
      var of9 =
        dt9.getDay() == 1 ||
        S.folgas.some(function (f) {
          return f.id == kk9;
        });
      if (!of9) am += k9.md;
      lb.push(String(dt9.getDate()));
      m9.push(am);
      if (kk9 <= t) {
        g9.push(ag);
        x9.push(ax);
      }
    }
    $("ch2").innerHTML = lineSvg(lb, [
      { v: m9, c: "var(--ac)", d: 1 },
      { v: g9, c: "var(--gn)" },
      { v: x9, c: "var(--rd)" },
    ]);
    $("chl").innerHTML =
      '<span><i style="background:var(--gn);border-color:var(--gn)"></i>Ganhos acumulados</span><span><i style="background:var(--rd);border-color:var(--rd)"></i>Gastos acumulados</span><span><i style="background:var(--ac);border-color:var(--ac)"></i>Meta acumulada</span>';
  } else {
    var lb2 = [],
      ga = [],
      xa = [],
      ra = [],
      rr = 0;
    for (var z0 = 0; z0 < W0; z0++) {
      var q0 = sums(z0);
      rr += q0.reserva - q0.usoreserva;
    }
    for (var z2 = W0; z2 < W0 + WN; z2++) {
      var q2 = sums(z2);
      rr += q2.reserva - q2.usoreserva;
      lb2.push(mab(z2));
      ga.push(q2.ganho);
      xa.push(q2.gasto);
      ra.push(rr);
    }
    $("ch2").innerHTML = lineSvg(lb2, [
      { v: ga, c: "var(--gn)" },
      { v: xa, c: "var(--rd)" },
      { v: ra, c: "var(--am)" },
    ]);
    $("chl").innerHTML =
      '<span><i style="background:var(--gn);border-color:var(--gn)"></i>Ganhos por mês</span><span><i style="background:var(--rd);border-color:var(--rd)"></i>Gastos por mês</span><span><i style="background:var(--am);border-color:var(--am)"></i>Saldo da reserva</span>';
  }
  var wk = new Date(h0),
    we;
  wk.setDate(wk.getDate() - ((wk.getDay() + 6) % 7));
  we = new Date(wk);
  we.setDate(we.getDate() + 6);
  var ws = iso(wk),
    wf = iso(we),
    wg = 0,
    wr = 0;
  S.lanc.forEach(function (e) {
    if (e.data >= ws && e.data <= wf) {
      if (e.tipo == "ganho") wg += e.valor;
      else if (e.tipo == "reserva") wr += e.valor;
    }
  });
  var yd = new Date(h0);
  yd.setDate(yd.getDate() - 1);
  var yk = iso(yd),
    yg = 0,
    yx = 0;
  S.lanc.forEach(function (e) {
    if (e.data == yk) {
      if (e.tipo == "ganho") yg += e.valor;
      else if (e.tipo == "gasto") yx += e.valor;
    }
  });
  $("sem").style.display = "";
  $("sem").textContent = "Ontem: ganhou " + fmt(yg) + " · gastou " + fmt(yx);
  var lc = null;
  try {
    lc = JSON.parse(localStorage.getItem("cf27") || "null");
  } catch (e) {}
  $("mg").style.display =
    cols &&
    lc &&
    ["lanc", "folgas", "pagos"].some(function (k) {
      return (lc[k] || []).some(function (o) {
        return !S[k].some(function (x) {
          return x.id == o.id;
        });
      });
    })
      ? "inline-block"
      : "none";
}
function kpi() {
  var e = $("kpi"),
    i = curI(),
    c = C[i];
  if (!e || !c) return;
  var r = sums(i),
    res = r.ganho - r.gasto - c.tot - r.reserva,
    be = c.w ? c.tot / c.w : 0,
    rt = c.el > 0 ? r.ganho / c.el : 0,
    cob = c.tot ? (r.ganho / c.tot) * 100 : 100,
    pq = r.ganho ? (r.reserva / r.ganho) * 100 : 0;
  var k = function (a, v, cl, t) {
    return (
      '<div><div class="k">' +
      a +
      '</div><div class="v ' +
      cl +
      '">' +
      v +
      '</div><div class="kt">' +
      t +
      "</div></div>"
    );
  };
  setH(
    e,
    k(
      "Resultado do período",
      fmt(res),
      res < 0 ? "rd" : "gn",
      "ganhos − gastos − contas − reserva"
    ) +
      k(
        "Equilíbrio por dia",
        fmt(be),
        "",
        rt ? "ritmo atual " + fmt(rt) + "/dia" : "só pra cobrir as contas"
      ) +
      k(
        "Cobertura das contas",
        c.tot ? Math.round(cob) + "%" : "—",
        cob >= 100 ? "gn" : "am",
        c.tot ? fmt(r.ganho) + " de " + fmt(c.tot) : "sem contas no período"
      ) +
      k("Taxa de poupança", Math.round(pq) + "%", "", fmt(r.reserva) + " guardados")
  );
}
var IM = [
    [
      /cartao|credito|fatura/,
      "card",
      "#84cc16",
      "<rect x='2' y='5' width='20' height='14' rx='3'/><path d='M2 10h20M6 15h4'/>",
    ],
    [
      /agua|sabesp|saae/,
      "drop",
      "#0ea5e9",
      "<path d='M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z'/>",
    ],
    [/luz|energia|eletric|cpfl|enel/, "bolt", "#f59e0b", "<path d='M13 2L4 14h7l-1 8 9-12h-7z'/>"],
    [
      /internet|wifi|fibra/,
      "wifi",
      "#06b6d4",
      "<path d='M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0'/><circle cx='12' cy='19.5' r='1'/>",
    ],
    [
      /gasolina|combust|posto|abastec|transporte/,
      "fuel",
      "#f97316",
      "<path d='M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M6 8h6M14 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3'/>",
    ],
    [
      /moto|veiculo|carro/,
      "moto",
      "#ef4444",
      "<circle cx='5.5' cy='16.5' r='3'/><circle cx='18.5' cy='16.5' r='3'/><path d='M5.5 16.5L9 9h5l2 4M14 9l4.5 7.5M8 6h3'/>",
    ],
    [
      /alura|curso|estudo|faculdade|escola/,
      "book",
      "#14b8a6",
      "<path d='M22 9L12 4 2 9l10 5 10-5z'/><path d='M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5'/>",
    ],
    [
      /\bgas\b|botij/,
      "flame",
      "#f97316",
      "<path d='M12 2c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z'/>",
    ],
    [
      /celular|telefone/,
      "phone",
      "#64748b",
      "<rect x='7' y='2' width='10' height='20' rx='2'/><path d='M11 18h2'/>",
    ],
    [
      /aluguel|condominio|iptu|casa/,
      "home",
      "#3b82f6",
      "<path d='M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'/>",
    ],
    [
      /comida|mercado|almoco|jantar|lanche|restaurante|padaria/,
      "fork",
      "#22c55e",
      "<path d='M7 2v8a2 2 0 0 0 4 0V2M9 2v20M17 2c-2 2-3 5-3 8h3v12'/>",
    ],
    [
      /saude|medic|farmacia|dentist/,
      "heart",
      "#ef4444",
      "<path d='M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z'/>",
    ],
    [
      /lazer|cinema|viagem|streaming|netflix|spotify/,
      "star",
      "#eab308",
      "<path d='M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'/>",
    ],
    [
      /reserva|guard|poupan/,
      "shield",
      "#10b981",
      "<path d='M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'/><path d='M9 12l2 2 4-4'/>",
    ],
    [
      /cozinha/,
      "chef",
      "#f59e0b",
      "<path d='M7 14a4 4 0 1 1 1-7.9A4 4 0 0 1 16 6a4 4 0 0 1 1 8v5H7z'/><path d='M7 17h10'/>",
    ],
    [
      /entrega|corrida|ifood|uber/,
      "pkg",
      "#3b82f6",
      "<path d='M21 8l-9-5-9 5v8l9 5 9-5z'/><path d='M3 8l9 5 9-5M12 13v8'/>",
    ],
    [
      /trabalho|salario|extra|freela|ganho/,
      "trend",
      "#059669",
      "<path d='M3 17l6-6 4 4 8-8M15 7h6v6'/>",
    ],
    [
      /movei|sofa|geladeira/,
      "couch",
      "#3b82f6",
      "<path d='M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM5 18v2M19 18v2'/>",
    ],
    [
      /caucao|deposito/,
      "key",
      "#0ea5e9",
      "<rect x='5' y='11' width='14' height='10' rx='2'/><path d='M8 11V8a4 4 0 0 1 8 0v3'/>",
    ],
  ],
  DI = [
    0,
    "wallet",
    "#64748b",
    "<path d='M3 7a2 2 0 0 1 2-2h13v4'/><path d='M3 7v11a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1V10a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2z'/><circle cx='16.5' cy='14.5' r='1'/>",
  ];
function icm(t) {
  var s = t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  for (var i = 0; i < IM.length; i++) if (IM[i][0].test(s)) return IM[i];
  return DI;
}
function deco() {
  document
    .querySelectorAll(
      "#bills .li>.d,#cl .li>.d,#list .li>.d,#hll .li>.d,#dia .li>.d,#cgn .li>.d,#cgs .li>.d,#pode .li>.d"
    )
    .forEach(function (d) {
      if (d.dataset.ic) return;
      d.dataset.ic = 1;
      var b = d.querySelector("b"),
        t = (b ? b.textContent : d.firstChild ? d.firstChild.textContent : "")
          .split(" · ")[0]
          .trim();
      if (!t || /^total$/i.test(t) || /^\d{2}\//.test(t)) return;
      var m = icm(t),
        sp = document.createElement("span");
      sp.className = "bi i-" + m[1];
      sp.style.setProperty("--c", m[2]);
      sp.innerHTML = '<svg viewBox="0 0 24 24">' + m[3] + "</svg>";
      d.parentNode.insertBefore(sp, d);
    });
}
var _av = {};
function anim(q, pre) {
  document.querySelectorAll(q).forEach(function (el, i) {
    var t = el.dataset.f || (el.dataset.f = el.textContent),
      n = parseFloat(t.replace(/[^\d,-]/g, "").replace(",", "."));
    if (isNaN(n)) return;
    var key = pre + i,
      from = _av[key] || 0,
      pc = t.indexOf("%") >= 0;
    _av[key] = n;
    if (from === n || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    var id = (el._an = (el._an || 0) + 1),
      t0 = performance.now();
    (function f() {
      if (el._an !== id) return;
      var p = Math.min(1, (performance.now() - t0) / 700),
        e = 1 - Math.pow(1 - p, 3),
        v = from + (n - from) * e;
      el.textContent = p >= 1 ? t : pc ? Math.round(v) + "%" : fmt(v);
      if (p < 1) requestAnimationFrame(f);
    })();
    setTimeout(function () {
      if (el._an === id) el.textContent = t;
    }, 1200);
  });
}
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
      t[k].v += e.valor;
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
  return ms > 0 ? "guarde " + fmt(f / ms) + "/mês até " + p[1] + "/" + p[0] : "prazo vencido";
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
            '"></i></div><div class="mrow"><input type="number" min="0" step="0.01" placeholder="Valor (R$)" id="md_' +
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
    cob = c.tot ? Math.min(1, r.ganho / c.tot) : 1,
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
    tot = r.gasto,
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
        return a + g[k].v;
      }, 0);
    if (rs > 0) it.push({ n: "Outros", v: rs, c: "#94a3b8" });
  }
  var dias = Math.max(1, c.el),
    gm = tot / dias,
    fx = c.tot / 30,
    rt = 0;
  for (var j = 0; j < NP; j++) rt += sums(j).reserva - sums(j).usoreserva;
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
      (tot >= pr.gasto ? "+" : "−") + Math.round((Math.abs(tot - pr.gasto) / pr.gasto) * 100) + "%",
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
  [i, i + 1].forEach(function (m) {
    if (m >= NP) return;
    S.contas.forEach(function (c) {
      if (!cobra(c, m) || paga(c, m)) return;
      var dv = vdate(c, m),
        n = Math.round((dv - t0) / 864e5);
      if (n < 0 && n > -40)
        al.push({
          s: 0,
          t: c.nome + " atrasada há " + -n + (n == -1 ? " dia" : " dias"),
          d: fmt(vm(c, m)) + " · venceu " + dmy(iso(dv)).slice(0, 5),
          c: "var(--rd)",
          n: c.nome,
        });
      else if (n >= 0 && n <= 7)
        al.push({
          s: 1 + n / 10,
          t:
            c.nome +
            (n == 0 ? " vence hoje" : n == 1 ? " vence amanhã" : " vence em " + n + " dias"),
          d: fmt(vm(c, m)) + " · dia " + dmy(iso(dv)).slice(0, 5),
          c: n <= 3 ? "var(--am)" : "var(--ac)",
          n: c.nome,
        });
    });
  });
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
    lb = +localStorage.getItem("cf27bk") || 0;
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
  PV = localStorage.getItem("cf27pv") == "1";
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
  var bk = ev.target.closest("[data-a=bkp]");
  if (bk) {
    try {
      localStorage.setItem("cf27bk", String(Date.now()));
    } catch (e) {}
  }
  var b = ev.target.closest("[data-x]");
  if (!b) return;
  var a = b.dataset.x,
    i = b.dataset.i;
  if (a == "olho") {
    PV = !PV;
    try {
      localStorage.setItem("cf27pv", PV ? "1" : "0");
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
      v = inp ? parseFloat(inp.value) : 0;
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
    l = parseFloat($("olm").value);
  if (!n || !(l > 0)) return;
  put("orc", { id: "o_" + (nk(n).replace(/[^a-z0-9]+/g, "_") || "x"), categoria: n, limite: l });
  $("of").reset();
};
$("mf").onsubmit = function (ev) {
  ev.preventDefault();
  var n = $("mnm").value.trim(),
    al = parseFloat($("mal").value),
    g = parseFloat($("mgu").value) || 0;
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
        n = 0;
      ["lanc", "contas", "folgas", "pagos", "orc", "metas", "cfg", "vals"].forEach(function (k) {
        (o[k] || []).forEach(function (x) {
          if (x && x.id) {
            put(k, x);
            n++;
          }
        });
      });
      $("impst").textContent = n + " itens importados.";
    } catch (e) {
      $("impst").textContent = "Arquivo inválido.";
    }
  };
  r.readAsText(f);
  this.value = "";
};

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
  shClose();
  var e = $(id);
  if (!e) return;
  if (!e._mk) {
    e._mk = document.createComment("sh");
    e.parentNode.insertBefore(e._mk, e);
  }
  document.body.appendChild(e);
  e.classList.add("sheet");
  document.body.classList.add("sheet-on");
}
function shClose() {
  document.querySelectorAll(".sheet").forEach(function (e) {
    e.classList.remove("sheet");
    if (e._mk && e._mk.parentNode) e._mk.parentNode.insertBefore(e, e._mk.nextSibling);
  });
  document.body.classList.remove("sheet-on");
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
    return t + e.valor;
  }, 0);
}
function ctot(arr) {
  var t = {};
  arr.forEach(function (e) {
    var cn = catN(e.categoria, e.tipo) || "Outros",
      k = nk(cn);
    t[k] = t[k] || { n: cn, v: 0, l: [] };
    t[k].v += e.valor;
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
    sd = tg - tx,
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
      '<div class="c"><h2>Ganhos x gastos do dia</h2>' +
      vbars([
        { n: "Ganhos", v: tg, c: "var(--gn)" },
        { n: "Gastos", v: tx, c: "var(--rd)" },
        { n: "Meta", v: st.m, c: "var(--ac)" },
        { n: "Reserva", v: tr, c: "var(--am)" },
      ]) +
      "</div>" +
      dsec("Ganhos do dia", gA, false, d) +
      dsec("Gastos do dia", xA, true, d);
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
            fmt(k.valor) +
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
/* ===== Contas: página reformulada (resumo, lista por situação, visão do ano, cadastro) ===== */
var cmon = null,
  cview = "mes",
  MA = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
function mab(i) {
  return MA[(i + 11) % 12];
}
function t0d() {
  var h = new Date();
  return new Date(h.getFullYear(), h.getMonth(), h.getDate());
}
function dueM(m) {
  return S.contas
    .filter(function (c) {
      return cobra(c, m);
    })
    .map(function (c) {
      return { c: c, m: m, d: vdate(c, m), ok: paga(c, m), v: vm(c, m), aj: hasV(c, m) };
    })
    .sort(function (a, b) {
      return a.d - b.d || String(a.c.nome).localeCompare(String(b.c.nome));
    });
}
function sumV(a) {
  return a.reduce(function (t, o) {
    return t + o.v;
  }, 0);
}
function conAuto() {
  var i = curI();
  for (var m = i; m < NP; m++)
    if (
      S.contas.some(function (c) {
        return cobra(c, m);
      })
    )
      return m;
  return i;
}
function cmm() {
  return cmon == null ? conAuto() : cmon;
}
function isCard(n) {
  return /cartao|credito|fatura/.test(nk(n));
}
function dst(o, t0) {
  var n = Math.round((o.d - t0) / 864e5);
  if (o.ok) return { k: "ok", t: "Paga", n: n };
  if (n < 0) return { k: "late", t: "Venceu há " + -n + (n == -1 ? " dia" : " dias"), n: n };
  if (n == 0) return { k: "soon", t: "Vence hoje", n: n };
  if (n == 1) return { k: "soon", t: "Vence amanhã", n: n };
  if (n <= 3) return { k: "soon", t: "Vence em " + n + " dias", n: n };
  if (n <= 60) return { k: "", t: "Vence em " + n + " dias", n: n };
  return { k: "", t: "Vence em " + Math.round(n / 30) + " meses", n: n };
}
function crow(o, t0) {
  var c = o.c,
    s = dst(o, t0);
  return (
    '<div class="cro ' +
    s.k +
    (isCard(c.nome) ? " cdt" : "") +
    '"><div class="db"><b>' +
    o.d.getDate() +
    "</b><span>" +
    mab(o.m) +
    "</span></div>" +
    bic(c.nome, 38) +
    '<div class="d"><div class="nm">' +
    esc(c.nome) +
    '</div><div class="st">' +
    (o.ok ? "Paga ✓" : s.t) +
    (!o.ok && c.vr && !o.aj ? " · valor estimado" : o.aj ? " · valor ajustado" : "") +
    '</div></div><div class="ra"><b class="vt" data-x="cval" data-i="' +
    c.id +
    '" data-m="' +
    o.m +
    '" role="button" tabindex="0" title="Ajustar o valor deste mês">' +
    fmt(o.v) +
    "<i>✎</i></b>" +
    (o.ok
      ? '<button class="g sm" data-x="cundo" data-i="' +
        c.id +
        '" data-m="' +
        o.m +
        '">Desfazer</button>'
      : '<button class="sm" data-x="cpay" data-i="' +
        c.id +
        '" data-m="' +
        o.m +
        '">Pagar</button>') +
    "</div></div>"
  );
}
function cgrp(tit, arr, t0, cl) {
  return arr.length
    ? '<div class="c cg2 ' +
        cl +
        '"><div class="gt"><h2>' +
        tit +
        " <em>" +
        arr.length +
        "</em></h2><span>" +
        fmt(sumV(arr)) +
        "</span></div>" +
        arr
          .map(function (o) {
            return crow(o, t0);
          })
          .join("") +
        "</div>"
    : "";
}
function rCon() {
  if (!$("conhead")) return;
  var m = cmm(),
    t0 = t0d(),
    ano = cview == "ano",
    L = dueM(m),
    tot = sumV(L),
    pgL = L.filter(function (o) {
      return o.ok;
    }),
    pg = sumV(pgL),
    fal = tot - pg,
    sm2 = "",
    ls = "",
    hd = ano
      ? '<div class="cn"><button class="g" data-x="cyp" aria-label="Ano anterior"' +
        (winStart(m) <= 0 ? " disabled" : "") +
        '>‹</button><div class="cnt"><b>Visão do ano</b><span>' +
        ylab(winStart(m)) +
        '</span></div><button class="g" data-x="cyn" aria-label="Próximo ano"' +
        (winStart(m) + winN(winStart(m)) >= NP ? " disabled" : "") +
        ">›</button></div>"
      : '<div class="cn"><button class="g" data-x="cprev" aria-label="Mês anterior"' +
        (m <= 0 ? " disabled" : "") +
        '>‹</button><div class="cnt"><b>' +
        mlab(m) +
        "</b><span>" +
        (L.length ? L.length + (L.length == 1 ? " conta" : " contas") : "Sem contas") +
        " · " +
        fmt(tot) +
        '</span></div><button class="g" data-x="cnext" aria-label="Próximo mês"' +
        (m >= NP - 1 ? " disabled" : "") +
        ">›</button></div>";
  hd +=
    '<div class="cbar"><div class="seg2"><button data-x="cvm" class="' +
    (ano ? "" : "on") +
    '">Mês</button><button data-x="cva" class="' +
    (ano ? "on" : "") +
    '">Ano</button></div>' +
    (!ano && cmon != null
      ? '<button class="g sm" data-x="chojemes">Voltar ao mês atual</button>'
      : "") +
    "</div>";
  if (ano) {
    var ws = winStart(m),
      Y = 0,
      YP = 0,
      yt = '<div class="yg">';
    for (var k = ws; k < ws + winN(ws); k++) {
      var Lk = dueM(k),
        tk = sumV(Lk),
        okk = Lk.filter(function (o) {
          return o.ok;
        }),
        pk = sumV(okk);
      Y += tk;
      YP += pk;
      yt +=
        '<button class="yt' +
        (k == curI() ? " cur" : "") +
        (Lk.length && okk.length == Lk.length ? " full" : "") +
        '" data-x="cgo" data-i="' +
        k +
        '"><span class="k">' +
        mab(k) +
        (k ? "" : " 2026") +
        "</span><b>" +
        (Lk.length ? fmt(tk) : "—") +
        '</b><div class="bar"><i style="width:' +
        (tk ? ((pk / tk) * 100).toFixed(0) : 0) +
        '%"></i></div><small>' +
        (Lk.length ? okk.length + " de " + Lk.length + " pagas" : "sem contas") +
        "</small></button>";
    }
    yt += "</div>";
    sm2 =
      '<div class="c cs"><div class="k">Total de contas no período</div><div class="big">' +
      fmt(Y) +
      '</div><div class="hs3"><div><span class="k">Pago</span><b class="gn">' +
      fmt(YP) +
      '</b></div><div><span class="k">Falta pagar</span><b class="' +
      (Y - YP > 0 ? "am" : "gn") +
      '">' +
      fmt(Y - YP) +
      '</b></div><div><span class="k">Média por mês</span><b>' +
      fmt(
        Y /
          Math.max(
            1,
            (function () {
              var n = 0;
              for (var q = 0; q < 13; q++)
                if (
                  S.contas.some(function (c) {
                    return cobra(c, q);
                  })
                )
                  n++;
              return n;
            })()
          )
      ) +
      "</b></div></div></div>";
    ls = yt;
  } else {
    var nx = L.filter(function (o) {
      return !o.ok;
    })[0];
    if (L.length)
      sm2 =
        '<div class="c cs"><div class="k">Total do mês</div><div class="big">' +
        fmt(tot) +
        '</div><div class="bar"><i style="width:' +
        (tot ? ((pg / tot) * 100).toFixed(1) : 0) +
        '%"></i></div><div class="hs3"><div><span class="k">Pago</span><b class="gn">' +
        fmt(pg) +
        '</b></div><div><span class="k">Falta pagar</span><b class="' +
        (fal > 0 ? "am" : "gn") +
        '">' +
        fmt(fal) +
        '</b></div><div><span class="k">Situação</span><b>' +
        pgL.length +
        " de " +
        L.length +
        " pagas</b></div></div>" +
        (nx
          ? '<div class="nx">Próximo vencimento: <b>' +
            esc(nx.c.nome) +
            "</b> · dia " +
            dmy(iso(nx.d)).slice(0, 5) +
            " · " +
            dst(nx, t0).t.toLowerCase() +
            "</div>"
          : '<div class="nx gn">Todas as contas deste mês estão pagas.</div>') +
        "</div>";
    var late = L.filter(function (o) {
        return !o.ok && dst(o, t0).n < 0;
      }),
      open = L.filter(function (o) {
        return !o.ok && dst(o, t0).n >= 0;
      });
    ls = L.length
      ? cgrp("Atrasadas", late, t0, "late") +
        cgrp("A pagar", open, t0, "") +
        cgrp("Pagas", pgL, t0, "paid")
      : '<div class="c emp"><div class="ei">' +
        bic("conta", 56) +
        "</div><h2>Nenhuma conta em " +
        mlab(m) +
        '</h2><p class="sub">Use as setas para ver outros meses ou cadastre uma conta fixa.</p><button data-x="cnew">+ Nova conta</button></div>';
  }
  setH($("conhead"), hd);
  setH($("consum"), sm2);
  setH($("conlist"), ls);
}
function fimTxt(c) {
  if (!c.n) return "mensal, sem data final";
  var p = c.ini.split("-"),
    e = new Date(+p[0], +p[1] - 1 + c.n - 1, 1);
  return c.n + " parcelas · até " + MA[e.getMonth()].toLowerCase() + "/" + e.getFullYear();
}
function rFix() {
  if (!$("confix")) return;
  var L = S.contas.slice().sort(function (a, b) {
      return (a.dia || 14) - (b.dia || 14) || String(a.nome).localeCompare(String(b.nome));
    }),
    dsde = function (c) {
      var q = c.ini.split("-");
      return MA[+q[1] - 1].toLowerCase() + "/" + q[0];
    };
  setH(
    $("confix"),
    '<div class="gt"><h2>Contas fixas cadastradas</h2><button class="sm" data-x="cnew">+ Nova conta</button></div>' +
      (L.length
        ? L.map(function (c) {
            return (
              '<div class="li">' +
              bic(c.nome, 36) +
              '<div class="d">' +
              esc(c.nome) +
              "<small>Dia " +
              (c.dia || 14) +
              " · " +
              (c.n ? fimTxt(c) : "mensal") +
              "</small></div><b>" +
              fmt(c.valor) +
              '</b><button class="g" data-x="cedit" data-i="' +
              c.id +
              '" aria-label="Editar">✎</button><button class="g" data-a="cdel" data-i="' +
              c.id +
              '" aria-label="Excluir">✕</button></div>'
            );
          }).join("")
        : '<div class="em">Nenhuma conta cadastrada. Toque em “+ Nova conta”.</div>')
  );
}

/* Formulário de conta: mini calendário de vencimento, mês/ano livres e resumo do que será criado */
function cinit() {
  var h = "";
  for (var d = 1; d <= 31; d++)
    h += '<button type="button" data-x="cday" data-i="' + d + '">' + d + "</button>";
  $("dpk").innerHTML = h;
  var mo = "";
  MN.forEach(function (n, i) {
    mo += '<option value="' + (i + 1) + '">' + n + "</option>";
  });
  $("cim").innerHTML = mo;
  var yo = "";
  for (var y = 2020; y <= 2040; y++) yo += '<option value="' + y + '">' + y + "</option>";
  $("ciy").innerHTML = yo;
}
function cprev() {
  var v = parseFloat($("cv").value) || 0,
    d = +$("cd").value || 14,
    ym = $("ci").value.split("-"),
    y = +ym[0],
    mo = +ym[1],
    pr = $("cpw").style.display != "none",
    p = pr ? parseInt($("cp").value) || 0 : 0,
    t =
      "Vence todo dia <b>" +
      d +
      "</b> · 1ª cobrança em <b>" +
      MA[mo - 1].toLowerCase() +
      "/" +
      y +
      "</b>";
  if (p > 1) {
    var e = new Date(y, mo - 1 + p - 1, 1);
    t +=
      " · <b>" +
      p +
      " parcelas</b>" +
      (v ? " de " + fmt(v) : "") +
      " · última em <b>" +
      MA[e.getMonth()].toLowerCase() +
      "/" +
      e.getFullYear() +
      "</b>" +
      (v ? " · total " + fmt(v * p) : "");
  } else t += " · todo mês, sem data final";
  if (d > 28)
    t +=
      '<div class="sub" style="margin-top:4px">Nos meses mais curtos, vence no último dia do mês.</div>';
  var e2 = $("cpv");
  if (e2) e2.innerHTML = t;
}
function cui(d, ym, n) {
  $("cd").value = d;
  document.querySelectorAll("#dpk button").forEach(function (b) {
    b.classList.toggle("on", +b.dataset.i == d);
  });
  var p = ym.split("-");
  $("ciy").value = p[0];
  $("cim").value = +p[1];
  $("ci").value = p[0] + "-" + String(+p[1]).padStart(2, "0");
  var pr = n > 0;
  document.querySelector("input[name=cdu][value=" + (pr ? "p" : "m") + "]").checked = true;
  $("cpw").style.display = pr ? "" : "none";
  $("cp").value = pr ? n : 12;
  cprev();
}
function cnew() {
  ced = null;
  $("cf").reset();
  $("ch").textContent = "Nova conta";
  $("cs").textContent = "Salvar conta";
  var n = new Date(),
    y = n.getFullYear(),
    mo = n.getMonth() + 2;
  if (mo > 12) {
    mo -= 12;
    y++;
  }
  cui(14, y + "-" + String(mo).padStart(2, "0"), 0);
  shOpen("cfc");
  setTimeout(function () {
    $("cnm").focus();
  }, 80);
}
function cedit(id) {
  var k = find("contas", id);
  if (!k) return;
  ced = id;
  $("cf").reset();
  $("cnm").value = k.nome;
  $("cv").value = k.valor;
  $("cvr").checked = !!k.vr;
  $("ch").textContent = "Editar conta";
  $("cs").textContent = "Salvar alterações";
  cui(k.dia || 14, k.ini, k.n || 0);
  shOpen("cfc");
}
cinit();
$("cf").onsubmit = function (ev) {
  ev.preventDefault();
  var nm = $("cnm").value.trim(),
    v = parseFloat($("cv").value),
    pr = document.querySelector("input[name=cdu]:checked").value == "p",
    n = pr ? Math.max(2, parseInt($("cp").value) || 0) : 0;
  if (!nm || !(v > 0)) return;
  put("contas", {
    id: ced || "c" + nid(),
    nome: nm,
    valor: v,
    n: n,
    ini: $("ci").value,
    dia: +$("cd").value || 14,
    vr: $("cvr").checked,
  });
  toast(ced ? "Conta atualizada" : "Conta cadastrada");
  ced = null;
  shClose();
};
$("cim").onchange = $("ciy").onchange = function () {
  $("ci").value = $("ciy").value + "-" + String($("cim").value).padStart(2, "0");
  cprev();
};
document.querySelectorAll("input[name=cdu]").forEach(function (r) {
  r.onchange = function () {
    $("cpw").style.display =
      document.querySelector("input[name=cdu]:checked").value == "p" ? "" : "none";
    cprev();
  };
});
$("cv").addEventListener("input", cprev);
$("cp").addEventListener("input", cprev);
document.addEventListener("click", function (ev) {
  var b = ev.target.closest("[data-x]");
  if (!b) return;
  var a = b.dataset.x,
    i = b.dataset.i;
  if (a == "cprev" || a == "cnext") {
    var m = cmm() + (a == "cnext" ? 1 : -1);
    if (m < 0 || m >= NP) return;
    cmon = m;
    rCon();
    return;
  }
  if (a == "cvm") {
    cview = "mes";
    rCon();
    return;
  }
  if (a == "cva") {
    cview = "ano";
    rCon();
    return;
  }
  if (a == "chojemes") {
    cmon = null;
    cview = "mes";
    rCon();
    return;
  }
  if (a == "cgo") {
    cmon = +i;
    cview = "mes";
    rCon();
    window.scrollTo(0, 0);
    return;
  }
  if (a == "cpay") {
    var cc0 = find("contas", i),
      mm0 = +b.dataset.m;
    if (cc0 && cc0.vr && !hasV(cc0, mm0)) {
      vopen(cc0, mm0, true);
      return;
    }
    put("pagos", { id: i + "_" + mm0, conta: i, mes: mm0 });
    toast("Pagamento registrado");
    return;
  }
  if (a == "cundo") {
    rem("pagos", i + "_" + b.dataset.m);
    toast("Pagamento desfeito");
    return;
  }
  if (a == "cnew") {
    cnew();
    return;
  }
  if (a == "cedit") {
    cedit(i);
    return;
  }
  if (a == "cday") {
    $("cd").value = i;
    document.querySelectorAll("#dpk button").forEach(function (x) {
      x.classList.toggle("on", x === b);
    });
    cprev();
    return;
  }
});
var _go2 = go;
go = function (t) {
  _go2(t);
  document.body.dataset.tab = t;
};
document.body.dataset.tab = "res";
/* ===== v4: período dinâmico, valor variável por mês, lançamento rápido, padrões ===== */
function winStart(i) {
  return i <= 12 ? 0 : 1 + 12 * Math.floor((i - 1) / 12);
}
function winN(s) {
  return s == 0 ? 13 : 12;
}
function ylab(s) {
  return s == 0 ? "Dez/2026 a Dez/2027" : "Ano " + (2027 + (s - 1) / 12);
}
function ylabS(s) {
  return s == 0 ? "2026–27" : String(2027 + (s - 1) / 12);
}
function mIdx(k) {
  return (+k.slice(0, 4) - 2027) * 12 + +k.slice(5, 7);
}
function num(s) {
  s = String(s == null ? "" : s)
    .trim()
    .replace(/\s/g, "");
  if (s.indexOf(",") >= 0) s = s.replace(/\./g, "").replace(",", ".");
  return parseFloat(s);
}
function hasV(c, m) {
  var k = c.id + "_" + m,
    a = S.vals || [];
  for (var i = 0; i < a.length; i++) if (a[i].id == k) return true;
  return false;
}
function vm(c, m) {
  var k = c.id + "_" + m,
    a = S.vals || [];
  for (var i = 0; i < a.length; i++) if (a[i].id == k) return a[i].v;
  return c.valor;
}

/* valor real de uma conta em um mês */
function vopen(c, m, pay) {
  vctx = { id: c.id, m: m };
  $("vlh").textContent = c.nome;
  $("vls").textContent = mlab(m) + " · vence dia " + vdate(c, m).getDate();
  $("vlv").value = String(vm(c, m)).replace(".", ",");
  $("vld").textContent = fmt(c.valor);
  $("vlp").checked = !!pay && !paga(c, m);
  $("vlpw").style.display = paga(c, m) ? "none" : "";
  $("vlr").style.display = hasV(c, m) ? "" : "none";
  shOpen("vlc");
  setTimeout(function () {
    try {
      $("vlv").select();
    } catch (e) {}
  }, 90);
}
$("vlc").onsubmit = function (ev) {
  ev.preventDefault();
  var v = num($("vlv").value);
  if (!vctx || !(v >= 0)) {
    $("vlv").focus();
    return;
  }
  var c = find("contas", vctx.id);
  if (!c) return;
  var k = c.id + "_" + vctx.m;
  if (c.vr || v != c.valor) put("vals", { id: k, conta: c.id, mes: vctx.m, v: v });
  else if (hasV(c, vctx.m)) rem("vals", k);
  var pg = $("vlp").checked && !paga(c, vctx.m);
  if (pg) put("pagos", { id: k, conta: c.id, mes: vctx.m });
  toast(pg ? "Valor salvo e conta paga" : "Valor do mês salvo");
  vctx = null;
  shClose();
};

/* lançamento rápido */
var qtp = "ganho",
  qcat = "";
/* (removida: redefinida mais abaixo) */
function qtog() {
  document.querySelectorAll("#qkt button").forEach(function (b) {
    b.classList.toggle("on", b.dataset.v == qtp);
  });
}
function openQk() {
  qtp = "ganho";
  qcat = "";
  $("qv").value = "";
  $("qd").value = "";
  qtog();
  qcats();
  shOpen("qkc");
  setTimeout(function () {
    $("qv").focus();
  }, 90);
}
$("qkc").onsubmit = function (ev) {
  ev.preventDefault();
  var v = num($("qv").value);
  if (!(v > 0)) {
    $("qv").focus();
    return;
  }
  put("lanc", {
    id: nid(),
    tipo: qtp,
    data: iso(new Date()),
    valor: v,
    categoria: qcat || (qtp == "ganho" ? "Trabalho" : "Outros"),
    desc: $("qd").value.trim(),
  });
  toast((qtp == "ganho" ? "Ganho de " : "Gasto de ") + fmt(v) + " lançado");
  try {
    navigator.vibrate && navigator.vibrate(12);
  } catch (e) {}
  shClose();
};

/* padrões: melhor dia da semana e comparativo com o período anterior */
function rWk() {
  var el = $("wkd");
  if (!el) return;
  var NM = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"],
    by = {},
    nd = 0;
  S.lanc.forEach(function (e) {
    if (e.tipo != "ganho") return;
    var d = new Date(e.data + "T12:00:00").getDay(),
      o = by[d] || (by[d] = { t: 0, ds: {} });
    o.t += e.valor;
    o.ds[e.data] = 1;
  });
  Object.keys(by).forEach(function (k) {
    by[k].n = Object.keys(by[k].ds).length;
    nd += by[k].n;
  });
  var q = sums(sel),
    p = sel > 0 ? sums(sel - 1) : null,
    h = "<h2>Padrões e comparativo</h2>";
  if (nd < 4)
    h +=
      '<div class="em">Lance ganhos em mais alguns dias para ver qual dia da semana rende mais.</div>';
  else {
    var ord = [1, 2, 3, 4, 5, 6, 0],
      mx = 1,
      best = -1,
      bv = 0;
    ord.forEach(function (d) {
      var o = by[d],
        a = o ? o.t / o.n : 0;
      if (a > mx) mx = a;
      if (a > bv) {
        bv = a;
        best = d;
      }
    });
    h +=
      '<div class="sub">Média ganha por dia trabalhado, em cada dia da semana</div><div class="wk">' +
      ord
        .map(function (d) {
          var o = by[d],
            a = o ? o.t / o.n : 0;
          return (
            '<div class="' +
            (d == best ? "best" : "") +
            '"><b>' +
            (a ? kf(a) : "—") +
            '</b><span style="height:' +
            Math.max(4, (a / mx) * 64).toFixed(0) +
            'px"></span><small>' +
            NM[d] +
            "</small></div>"
          );
        })
        .join("") +
      '</div><div class="sub" style="margin-top:8px">Melhor dia: <b>' +
      NM[best] +
      "</b> · média " +
      fmt(bv) +
      "</div>";
  }
  if (p && (p.ganho || p.gasto)) {
    var ml = mab(sel - 1),
      cmp = function (a, b, g) {
        if (!b) return "<small>sem base em " + ml + "</small>";
        var d = ((a - b) / b) * 100,
          up = d >= 0,
          good = g ? !up : up;
        return (
          '<small class="' +
          (good ? "gn" : "rd") +
          '">' +
          (up ? "▲ " : "▼ ") +
          Math.abs(d).toFixed(0) +
          "% vs " +
          ml +
          "</small>"
        );
      };
    h +=
      '<div class="hs" style="grid-template-columns:1fr 1fr;margin-top:12px"><div><span class="k">Ganhos</span><b>' +
      fmt(q.ganho) +
      "</b>" +
      cmp(q.ganho, p.ganho, 0) +
      '</div><div><span class="k">Gastos</span><b>' +
      fmt(q.gasto) +
      "</b>" +
      cmp(q.gasto, p.gasto, 1) +
      "</div></div>";
  }
  setH(el, h);
}

document.addEventListener("click", function (ev) {
  var b = ev.target.closest("[data-x]");
  if (!b) return;
  var a = b.dataset.x;
  if (a == "cval") {
    var c = find("contas", b.dataset.i);
    if (c) vopen(c, +b.dataset.m, false);
    return;
  }
  if (a == "vlreset") {
    if (vctx) {
      var c2 = find("contas", vctx.id);
      if (c2 && c2.vr)
        put("vals", { id: c2.id + "_" + vctx.m, conta: c2.id, mes: vctx.m, v: c2.valor });
      else rem("vals", vctx.id + "_" + vctx.m);
      toast("Voltou ao valor padrão");
      vctx = null;
      shClose();
    }
    return;
  }
  if (a == "qt") {
    qtp = b.dataset.v;
    qcat = "";
    qtog();
    qcats();
    return;
  }
  if (a == "qc") {
    qcat = b.dataset.v;
    document.querySelectorAll("#qcats .qc").forEach(function (x) {
      x.classList.toggle("on", x === b);
    });
    return;
  }
  if (a == "qmore") {
    var v = $("qv").value,
      t = qtp,
      ct = qcat,
      d = $("qd").value;
    shClose();
    openLan();
    resetF();
    if (v) $("vl").value = String(num(v) || "");
    document.querySelector("input[name=t][value=" + t + "]").checked = true;
    if (ct) $("ct").value = ct;
    if (d) $("ds").value = d;
    return;
  }
  if (a == "cyp") {
    var s0 = winStart(cmm());
    if (s0 > 0) {
      cmon = winStart(s0 - 1);
      rCon();
    }
    return;
  }
  if (a == "cyn") {
    var s1 = winStart(cmm()),
      n1 = s1 + winN(s1);
    if (n1 < NP) {
      cmon = n1;
      rCon();
    }
    return;
  }
});
document.addEventListener("keydown", function (ev) {
  if ((ev.key == "Enter" || ev.key == " ") && ev.target.matches && ev.target.matches(".vt")) {
    ev.preventDefault();
    ev.target.click();
  }
});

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
      '<h2>Comece por aqui</h2><div class="sub">Três passos rápidos para o app trabalhar por você.</div><div class="ob"><button type="button" class="g" data-x="onc"><span>1</span><div><b>Cadastre suas contas fixas</b><small>Aluguel, internet, parcelas, cartão…</small></div></button><button type="button" class="g" data-x="onq"><span>2</span><div><b>Lance seu primeiro ganho</b><small>Leva dois toques pelo botão +</small></div></button><button type="button" class="g" data-x="onm"><span>3</span><div><b>Defina sua meta diária</b><small>Quanto você quer ganhar por dia</small></div></button></div>';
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
  var i = sel,
    c = C[i],
    r = sums(i),
    L = S.lanc
      .filter(function (e) {
        return idx(e.data) == i;
      })
      .sort(function (a, b) {
        return a.data < b.data ? -1 : 1;
      }),
    ds = dueM(i);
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
    prev += o.v;
    if (o.ok) pago += o.v;
  });
  var res = r.ganho - r.gasto - r.reserva - pago;
  var kp = function (a, v, cl) {
    return "<div><small>" + a + '</small><b class="' + (cl || "") + '">' + v + "</b></div>";
  };
  var h =
    '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Relatório ' +
    mlab(i) +
    "</title><style>body{font:14px/1.5 system-ui,Segoe UI,Arial,sans-serif;color:#111;max-width:820px;margin:32px auto;padding:0 20px}h1{font-size:26px;margin:0}h2{font-size:15px;margin:28px 0 8px;border-bottom:2px solid #111;padding-bottom:4px}table{width:100%;border-collapse:collapse}td,th{padding:6px 8px;border-bottom:1px solid #ddd;text-align:left}th{font-size:12px;text-transform:uppercase;color:#555}.n{text-align:right;font-variant-numeric:tabular-nums}.k{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}.k div{border:1px solid #ccc;border-radius:8px;padding:10px}.k small{color:#666;display:block;font-size:11px}.k b{font-size:16px}.g{color:#0a7a3d}.r{color:#b3261e}.f{margin-top:32px;color:#777;font-size:12px}@media print{body{margin:0}}</style></head><body>";
  h +=
    '<h1>Relatório financeiro</h1><div style="color:#555">' +
    mlab(i) +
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
          (o.ok ? "Paga" : "Em aberto") +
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
    " · Controle Financeiro. Para PDF, abra o arquivo e use Imprimir.</div></body></html>";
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
      filename: "relatorio-" + mlab(sel).toLowerCase().replace(" ", "-") + ".html",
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
  if (ev.key == "Escape" && document.querySelector(".sheet") && window.shClose) shClose();
});

/* ===== v7: categorias genéricas; a descrição (opcional) vira a subcategoria ===== */
var CATS = [
  [
    "gasto",
    "Alimentação",
    "fork",
    "#22c55e",
    "comida alimentacao almoco jantar lanche lanches restaurante padaria marmita cafe pizza acai mercado supermercado hortifruti acougue feira atacado ifood",
  ],
  [
    "gasto",
    "Transporte",
    "bus",
    "#0ea5e9",
    "transporte onibus passagem metro trem estacionamento pedagio taxi uber gasolina combustivel combustiveis posto etanol moto oficina oleo pneu pneus revisao capacete mecanico manutencao",
  ],
  [
    "gasto",
    "Moradia",
    "home",
    "#3b82f6",
    "moradia aluguel condominio iptu caucao reforma moveis casa",
  ],
  [
    "gasto",
    "Contas e serviços",
    "bolt",
    "#f59e0b",
    "contas servicos luz energia eletrica agua gas internet wifi celular telefone recarga plano claro vivo tim assinatura assinaturas netflix spotify youtube prime",
  ],
  [
    "gasto",
    "Saúde",
    "heart",
    "#ef4444",
    "saude medico remedio remedios farmacia dentista consulta exame exames",
  ],
  [
    "gasto",
    "Educação",
    "book",
    "#14b8a6",
    "educacao estudos estudo curso cursos alura faculdade escola livro livros udemy",
  ],
  [
    "gasto",
    "Lazer",
    "star",
    "#eab308",
    "lazer cinema viagem viagens bar festa jogos passeio show balada",
  ],
  [
    "gasto",
    "Compras",
    "bag",
    "#f97316",
    "compras roupa roupas calcado tenis barbeiro cabelo higiene presente presentes equipamento equipamentos uniforme bag termica ferramenta",
  ],
  [
    "gasto",
    "Finanças",
    "card",
    "#84cc16",
    "financas cartao credito fatura divida dividas parcela parcelas emprestimo financiamento juros consorcio imposto impostos taxa taxas mei das multa tarifa",
  ],
  ["gasto", "Outros", "wallet", "#64748b", "outros outro diversos"],
  [
    "ganho",
    "Trabalho",
    "trend",
    "#059669",
    "trabalho entrega entregas corrida corridas ifood rappi 99 uber loggi shopee cozinha cozinheiro freela salario bico bicos diaria",
  ],
  [
    "ganho",
    "Renda extra",
    "coin",
    "#eab308",
    "extra venda vendas gorjeta gorjetas caixinha reembolso doacao doacoes vaquinha vakinha presente",
  ],
  [
    "ganho",
    "Rendimentos",
    "trend",
    "#10b981",
    "rendimento rendimentos dividendo dividendos investimento investimentos cashback juros",
  ],
  ["ganho", "Outros ganhos", "wallet", "#64748b", "outros ganhos outro"],
];
(function () {
  var SV = {};
  IM.forEach(function (m) {
    SV[m[1]] = m[3];
  });
  var N = {
    bus: "<rect x='4' y='3' width='16' height='14' rx='3'/><path d='M4 11h16M8 21v-4M16 21v-4M8 14h.01M16 14h.01'/>",
    bag: "<path d='M5 8h14l-1 12H6z'/><path d='M9 8a3 3 0 0 1 6 0'/>",
    coin: "<circle cx='12' cy='12' r='9'/><path d='M14.5 9a3 3 0 0 0-5 1c0 3 5 1.5 5 4.5a3 3 0 0 1-5.2 1M12 6.5v1.5M12 16v1.5'/>",
  };
  for (var k in N) SV[k] = N[k];
  var ST = { de: 1, e: 1, outro: 1, outros: 1, ganhos: 1, ganho: 1, casa: 1 };
  CATS.forEach(function (c) {
    c.n = nk(c[1]);
    c.rx = new RegExp(
      "(^|[^a-z0-9])(" +
        c.n +
        "|" +
        c[4]
          .split(" ")
          .filter(function (w) {
            return w && !ST[w];
          })
          .join("|") +
        ")([^a-z0-9]|$)"
    );
  });
  IM = CATS.map(function (c) {
    return [c.rx, c[2], c[3], SV[c[2]] || DI[3]];
  }).concat(IM);
})();

function cap(t) {
  t = String(t || "").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
/* nome antigo/específico -> categoria genérica (e subcategoria quando veio de um nome específico) */
function catX(t, desc, tp) {
  t = String(t == null ? "" : t).trim();
  desc = String(desc || "").trim();
  if (tp != "ganho" && tp != "gasto")
    return { c: t || (tp == "usoreserva" ? "Da reserva" : "Reserva"), d: desc };
  var n = nk(t);
  if (!n) return { c: tp == "ganho" ? "Outros ganhos" : "Outros", d: desc };
  for (var i = 0; i < CATS.length; i++)
    if (CATS[i][0] == tp && CATS[i].n == n) return { c: CATS[i][1], d: desc };
  var ws = n.split(" "),
    tries = [n, ws[0], ws[ws.length - 1]];
  for (var j = 0; j < tries.length; j++) {
    var w = tries[j];
    if (w.length < 2) continue;
    for (i = 0; i < CATS.length; i++)
      if (
        CATS[i][0] == tp &&
        (" " + CATS[i][4] + " ").indexOf(" " + w + " ") >= 0 &&
        w != "outros" &&
        w != "outro"
      )
        return { c: CATS[i][1], d: desc ? cap(t) + " · " + desc : cap(t) };
  }
  return {
    c: tp == "ganho" ? "Outros ganhos" : "Outros",
    d: desc ? cap(t) + " · " + desc : cap(t),
  };
}
function catN(t, tp) {
  return catX(t, "", tp).c;
}
function subOf(e) {
  var d = String(e.desc || "").trim(),
    i = d.indexOf(" · ");
  if (i >= 0) d = d.slice(0, i).trim();
  return d;
}
function subsOf(l) {
  var m = {};
  l.forEach(function (e) {
    var s = subOf(e),
      k = nk(s),
      o = m[k] || (m[k] = { k: k, n: s ? cap(s) : "Sem descrição", v: 0, q: 0 });
    o.v += e.valor;
    o.q++;
  });
  return Object.keys(m)
    .map(function (k) {
      return m[k];
    })
    .sort(function (a, b) {
      return b.v - a.v;
    });
}
function subLine(l) {
  var s = subsOf(l);
  if (s.length == 1 && s[0].k == "") return "";
  return (
    '<div class="dsl">' +
    s
      .map(function (x) {
        return esc(x.n) + " " + fmt(x.v);
      })
      .join(" · ") +
    "</div>"
  );
}
function catsFor(tp) {
  var use = {};
  S.lanc.forEach(function (e) {
    if (e.tipo == tp) {
      var k = catN(e.categoria, tp);
      use[k] = (use[k] || 0) + 1;
    }
  });
  return CATS.filter(function (c) {
    return c[0] == tp;
  })
    .map(function (c, i) {
      return [c[1], i];
    })
    .sort(function (a, b) {
      return (use[b[0]] || 0) - (use[a[0]] || 0) || a[1] - b[1];
    })
    .map(function (x) {
      return x[0];
    });
}
function catList() {
  var s = $("onm");
  if (s && s.tagName == "SELECT") {
    var v = s.value;
    s.innerHTML = catsFor("gasto")
      .map(function (c) {
        return '<option value="' + esc(c) + '">' + esc(c) + "</option>";
      })
      .join("");
    if (v) s.value = v;
  }
}

/* seletor do formulário: categorias genéricas + subcategorias já usadas */
var DSG = { Trabalho: ["99", "iFood", "Rappi", "Uber", "Loggi", "Shopee"] };
function fCats() {
  var el = $("ctc");
  if (!el || !$("ct")) return;
  var tp = document.querySelector("input[name=t]:checked").value,
    ds = $("dsc");
  if (tp != "ganho" && tp != "gasto") {
    el.innerHTML = "";
    if (ds) ds.innerHTML = "";
    return;
  }
  var cur = catN($("ct").value, tp);
  el.innerHTML = catsFor(tp)
    .map(function (n) {
      return (
        '<button type="button" class="cc' +
        (n == cur ? " on" : "") +
        '" data-x="cpick" data-v="' +
        esc(n) +
        '">' +
        bic(n, 22) +
        "<span>" +
        esc(n) +
        "</span></button>"
      );
    })
    .join("");
  if (ds) {
    var l = [];
    if (cur) {
      subsOf(
        S.lanc.filter(function (e) {
          return e.tipo == tp && catN(e.categoria, tp) == cur;
        })
      ).forEach(function (x) {
        if (x.k && l.length < 8) l.push(x.n);
      });
      (DSG[cur] || []).forEach(function (x) {
        if (l.length < 8 && l.map(nk).indexOf(nk(x)) < 0) l.push(x);
      });
    }
    ds.innerHTML = l
      .map(function (x) {
        return (
          '<button type="button" class="cc sm' +
          (nk($("ds").value) == nk(x) ? " on" : "") +
          '" data-x="dpick" data-v="' +
          esc(x) +
          '">' +
          esc(x) +
          "</button>"
        );
      })
      .join("");
  }
}
function qcats() {
  var k = catsFor(qtp);
  if (!qcat || k.indexOf(qcat) < 0) qcat = k[0] || "";
  $("qcats").innerHTML = k
    .map(function (x) {
      return (
        '<button type="button" class="qc' +
        (x == qcat ? " on" : "") +
        '" data-x="qc" data-v="' +
        esc(x) +
        '">' +
        bic(x, 20) +
        esc(x) +
        "</button>"
      );
    })
    .join("");
}
$("qkc").onsubmit = function (ev) {
  ev.preventDefault();
  var v = num($("qv").value);
  if (!(v > 0)) {
    $("qv").focus();
    return;
  }
  var x = catX(qcat, $("qd").value, qtp);
  put("lanc", { id: nid(), tipo: qtp, data: iso(new Date()), valor: v, categoria: x.c, desc: x.d });
  toast((qtp == "ganho" ? "Ganho de " : "Gasto de ") + fmt(v) + " lançado");
  try {
    navigator.vibrate && navigator.vibrate(12);
  } catch (e) {}
  shClose();
};

/* resumo do período: categoria + subcategorias */
function catH(tp) {
  var L = S.lanc.filter(function (e) {
    return e.tipo == tp && idx(e.data) == sel;
  });
  if (!L.length) return '<div class="em">Sem lançamentos neste período.</div>';
  var tot = L.reduce(function (a, e) {
    return a + e.valor;
  }, 0);
  return ctot(L)
    .map(function (g) {
      var ss = subsOf(g.l),
        one = ss.length == 1 && ss[0].k == "";
      return (
        '<div class="cgx"><div class="li"><div class="d">' +
        esc(g.n) +
        "<small>" +
        g.l.length +
        (g.l.length == 1 ? " lançamento" : " lançamentos") +
        " · " +
        Math.round((g.v / tot) * 100) +
        "%</small></div><b>" +
        fmt(g.v) +
        "</b></div>" +
        (one
          ? ""
          : '<div class="subs">' +
            ss
              .map(function (x) {
                return (
                  "<div><span>" +
                  esc(x.n) +
                  '</span><i style="width:' +
                  Math.max(4, (x.v / g.v) * 100).toFixed(0) +
                  '%"></i><b>' +
                  fmt(x.v) +
                  "</b></div>"
                );
              })
              .join("") +
            "</div>") +
        "</div>"
      );
    })
    .join("");
}

/* padronização (com desfazer) */
function budMap() {
  var m = {};
  S.orc.forEach(function (o) {
    var c = catN(o.categoria, "gasto"),
      id = "o_" + (nk(c).replace(/[^a-z0-9]+/g, "_") || "x");
    m[id] = m[id] || { id: id, categoria: c, limite: 0 };
    m[id].limite += o.limite;
  });
  return m;
}
function catPlan() {
  var l = [];
  S.lanc.forEach(function (e) {
    if (e.tipo != "ganho" && e.tipo != "gasto") return;
    var x = catX(e.categoria, e.desc, e.tipo);
    if (x.c !== e.categoria || x.d !== String(e.desc || "").trim())
      l.push({ o: e, c: x.c, d: x.d });
  });
  var m = budMap(),
    b =
      Object.keys(m).length != S.orc.length ||
      S.orc.some(function (o) {
        return !m[o.id] || m[o.id].categoria !== o.categoria;
      });
  return { l: l, b: b, m: m };
}
function catApply(auto) {
  var p = catPlan(),
    t = p.l.length + (p.b ? 1 : 0);
  if (!t) {
    if (!auto) toast("As categorias já estão padronizadas");
    return;
  }
  var ol = p.l.map(function (x) {
      return Object.assign({}, x.o);
    }),
    ob = S.orc.map(function (o) {
      return Object.assign({}, o);
    });
  p.l.forEach(function (x) {
    put("lanc", Object.assign({}, x.o, { categoria: x.c, desc: x.d }));
  });
  if (p.b) {
    S.orc.slice().forEach(function (o) {
      rem("orc", o.id);
    });
    Object.keys(p.m).forEach(function (id) {
      put("orc", p.m[id]);
    });
  }
  toastU(
    p.l.length
      ? p.l.length + (p.l.length == 1 ? " lançamento organizado" : " lançamentos organizados")
      : "Orçamentos organizados",
    function () {
      ol.forEach(function (o) {
        put("lanc", o);
      });
      if (p.b) {
        Object.keys(p.m).forEach(function (id) {
          rem("orc", id);
        });
        ob.forEach(function (o) {
          put("orc", o);
        });
      }
    }
  );
}
var catT = null;
function catAuto() {
  if (catT || !(S.lanc.length || S.orc.length)) return;
  catT = setTimeout(function () {
    catApply(true);
  }, 2200);
}

/* gerenciador: categorias gerais e subcategorias */
var cren = null;
function catm() {
  var el = $("catm");
  if (!el) return;
  var m = {};
  S.lanc.forEach(function (e) {
    if (e.tipo != "ganho" && e.tipo != "gasto") return;
    var c = catN(e.categoria, e.tipo),
      k = e.tipo + "|" + c,
      o = m[k] || (m[k] = { t: e.tipo, n: c, l: [], v: 0 });
    o.l.push(e);
    o.v += e.valor;
  });
  var fm = function (t, tt) {
    var a = Object.keys(m)
      .map(function (k) {
        return m[k];
      })
      .filter(function (o) {
        return o.t == t;
      })
      .sort(function (a, b) {
        return b.v - a.v;
      });
    return (
      '<div class="sub" style="margin:14px 0 4px">' +
      tt +
      "</div>" +
      (a.length
        ? a
            .map(function (o) {
              return (
                '<div class="cgx"><div class="li">' +
                bic(o.n, 32) +
                '<div class="d">' +
                esc(o.n) +
                "<small>" +
                o.l.length +
                (o.l.length == 1 ? " lançamento" : " lançamentos") +
                " · " +
                fmt(o.v) +
                '</small></div></div><div class="subs">' +
                subsOf(o.l)
                  .map(function (s) {
                    return (
                      "<div><span>" +
                      esc(s.n) +
                      "</span><b>" +
                      fmt(s.v) +
                      "</b>" +
                      (s.k
                        ? '<button class="g" data-x="cren" data-t="' +
                          o.t +
                          '" data-c="' +
                          esc(o.n) +
                          '" data-v="' +
                          esc(s.n) +
                          '" aria-label="Editar subcategoria ' +
                          esc(s.n) +
                          '">✎</button>'
                        : "") +
                      "</div>"
                    );
                  })
                  .join("") +
                "</div></div>"
              );
            })
            .join("")
        : '<div class="em">Nada lançado ainda.</div>')
    );
  };
  var pl = catPlan(),
    pn = pl.l.length + (pl.b ? 1 : 0);
  setH(
    el,
    '<h2>Categorias e subcategorias</h2><div class="sub">As categorias são gerais. A <b>descrição</b> de cada lançamento (opcional) vira a subcategoria. Use ✎ para renomear, juntar duas descrições parecidas ou mover para outra categoria.</div>' +
      fm("gasto", "Gastos") +
      fm("ganho", "Ganhos") +
      (pn
        ? '<div class="act" style="margin-top:14px"><button class="g" data-x="catfix">Organizar ' +
          pn +
          (pn == 1 ? " item" : " itens") +
          " nas categorias gerais</button></div>"
        : "")
  );
}
function cropen(t, c, s) {
  cren = { t: t, c: c, s: s };
  $("cgh").textContent = s;
  $("cgt").textContent = "Em " + c + " · " + (t == "gasto" ? "gastos" : "ganhos");
  $("cgv").value = s;
  $("cgk").innerHTML = CATS.filter(function (x) {
    return x[0] == t;
  })
    .map(function (x) {
      return (
        '<option value="' +
        esc(x[1]) +
        '"' +
        (x[1] == c ? " selected" : "") +
        ">" +
        esc(x[1]) +
        "</option>"
      );
    })
    .join("");
  $("cgl").innerHTML = subsOf(
    S.lanc.filter(function (e) {
      return e.tipo == t;
    })
  )
    .filter(function (x) {
      return x.k;
    })
    .map(function (x) {
      return '<option value="' + esc(x.n) + '">';
    })
    .join("");
  shOpen("cgc");
  setTimeout(function () {
    try {
      $("cgv").select();
    } catch (e) {}
  }, 90);
}
$("cgc").onsubmit = function (ev) {
  ev.preventDefault();
  if (!cren) return;
  var nw = cap($("cgv").value),
    nc = $("cgk").value;
  if (!nw) {
    $("cgv").focus();
    return;
  }
  var from = nk(cren.s),
    t = cren.t,
    ol = [];
  S.lanc.forEach(function (e) {
    if (e.tipo == t && catN(e.categoria, t) == cren.c && nk(subOf(e)) == from)
      ol.push(Object.assign({}, e));
  });
  cren = null;
  shClose();
  if (!ol.length) return;
  ol.forEach(function (e) {
    var d = String(e.desc || ""),
      i = d.indexOf(" · ");
    put("lanc", Object.assign({}, e, { categoria: nc, desc: nw + (i >= 0 ? d.slice(i) : "") }));
  });
  toastU(
    ol.length + (ol.length == 1 ? " lançamento atualizado" : " lançamentos atualizados"),
    function () {
      ol.forEach(function (e) {
        put("lanc", e);
      });
    }
  );
};

document.addEventListener("click", function (ev) {
  var b = ev.target.closest("[data-x]"),
    a = b && b.dataset.x;
  if (b) {
    if (a == "cpick") {
      $("ct").value = b.dataset.v;
      fCats();
      return;
    }
    if (a == "dpick") {
      $("ds").value = nk($("ds").value) == nk(b.dataset.v) ? "" : b.dataset.v;
      fCats();
      return;
    }
    if (a == "cren") {
      cropen(b.dataset.t, b.dataset.c, b.dataset.v);
      return;
    }
    if (a == "catfix") {
      catApply(false);
      return;
    }
  }
  if (document.querySelector("#flc.sheet")) setTimeout(fCats, 40);
});
document.addEventListener("input", function (ev) {
  if (ev.target && ev.target.id == "ds") fCats();
});
document.addEventListener("change", function (ev) {
  if (ev.target && ev.target.name == "t") {
    if (!ed) {
      var tp = ev.target.value;
      if (tp == "ganho" || tp == "gasto") {
        var o = catsFor(tp);
        if (o.indexOf($("ct").value) < 0) $("ct").value = tp == "ganho" ? o[0] || "" : "";
      }
    }
    fCats();
  }
});
var _ol6 = openLan;
openLan = function () {
  _ol6();
  catList();
  fCats();
};
var _lt6 = lanTipo;
lanTipo = function (t) {
  _lt6(t);
  catList();
  fCats();
};
var _rs6 = resetF;
resetF = function () {
  _rs6();
  catList();
  var t = document.querySelector("input[name=t]:checked");
  if (t && t.value == "ganho") {
    var c = catsFor("ganho")[0];
    if (c) $("ct").value = c;
  }
  fCats();
};

/* ===== v8: Contas — destaque da conta mais próxima, com avanço e meta por dia ===== */
function conNext() {
  var h0 = t0d(),
    tg = 0,
    tx = 0,
    tr = 0,
    tp = 0,
    up = [];
  S.lanc.forEach(function (e) {
    if (e.tipo == "ganho") tg += e.valor;
    else if (e.tipo == "gasto") tx += e.valor;
    else if (e.tipo == "reserva") tr += e.valor;
  });
  for (var m = 0; m < NP; m++)
    S.contas.forEach(function (c) {
      if (cobra(c, m)) {
        if (paga(c, m)) tp += vm(c, m);
        else up.push({ id: c.id, m: m, n: c.nome, v: vm(c, m), d: vdate(c, m) });
      }
    });
  up.sort(function (a, b) {
    return a.d - b.d;
  });
  return { u: up[0], more: up.length - 1, disp: tg - tx - tr - tp, h0: h0 };
}
function conHero() {
  var el = $("conhero");
  if (!el) return;
  var x = conNext(),
    u = x.u;
  if (!u || cview == "ano") {
    setH(el, "");
    el.style.display = "none";
    return;
  }
  el.style.display = "";
  var dn = Math.round((u.d - x.h0) / 864e5),
    fa = Math.max(0, u.v - x.disp),
    pc = u.v > 0 ? Math.max(0, Math.min(1, x.disp / u.v)) : 1,
    di = wdays(x.h0, new Date(u.d.getFullYear(), u.d.getMonth(), u.d.getDate() - 1)),
    ok = fa <= 0,
    cl = ok ? "var(--gn)" : dn < 0 ? "var(--rd)" : dn <= 3 ? "var(--am)" : "var(--ac)",
    when =
      dn < 0
        ? "atrasada há " + -dn + (dn == -1 ? " dia" : " dias")
        : dn == 0
          ? "vence hoje"
          : dn == 1
            ? "vence amanhã"
            : "vence em " + dn + " dias",
    msg = ok
      ? '<b class="gn">Você já tem o valor.</b> Pague antes do vencimento.'
      : di > 0
        ? 'Faça <b class="mv">' +
          fmt(fa / di) +
          " por dia</b> " +
          (di == 1 ? "em 1 dia de trabalho" : "nos próximos " + di + " dias de trabalho") +
          " para pagar em dia."
        : '<b class="rd">Falta <span class="mv">' + fmt(fa) + "</span> hoje</b> para pagar em dia.";
  setH(
    el,
    '<div class="k">Próxima conta a pagar</div>' +
      '<div class="chh">' +
      bic(u.n, 40) +
      '<div class="d"><b>' +
      esc(u.n) +
      "</b><small>dia " +
      dmy(iso(u.d)).slice(0, 5) +
      " · " +
      when +
      '</small></div><div class="chv"><b class="mv">' +
      fmt(u.v) +
      '</b><button data-a="paga2" data-i="' +
      u.id +
      '" data-m="' +
      u.m +
      '">Paguei</button></div></div>' +
      '<div class="chp"><div class="chl"><span>Avanço</span><b class="mv">' +
      Math.round(pc * 100) +
      '%</b></div><div class="fb"><i style="width:' +
      (pc * 100).toFixed(1) +
      "%;background:" +
      cl +
      '"></i></div></div>' +
      '<div class="hs3"><div><span class="k">Já tem</span><b class="mv ' +
      (x.disp < 0 ? "rd" : ok ? "gn" : "") +
      '">' +
      fmt(x.disp) +
      '</b></div><div><span class="k">Falta</span><b class="mv ' +
      (ok ? "gn" : "am") +
      '">' +
      fmt(fa) +
      '</b></div><div><span class="k">Por dia</span><b class="mv">' +
      (ok ? "—" : di > 0 ? fmt(fa / di) : fmt(fa)) +
      "</b></div></div>" +
      '<div class="chm">' +
      msg +
      "</div>"
  );
}
/* ===== v9: tema com moedas e notas caindo; contadores e gráficos animados ===== */
var FXRM = matchMedia("(prefers-reduced-motion:reduce)"),
  NB = String.fromCharCode(160),
  themeBusy = false;
/* ---------- A) transição de tema: moedas e notas ---------- */
function cR(a, b) {
  return a + Math.random() * (b - a);
}
function coinMake(W) {
  var big = W > 700 ? 1.35 : 1,
    n = Math.max(34, Math.min(130, Math.round(W / 8))),
    nl = Math.max(7, Math.ceil(W / 64)),
    all = [],
    leads = [],
    GC = [
      ["#e3b02f", "#a97c12"],
      ["#e3b02f", "#a97c12"],
      ["#e3b02f", "#a97c12"],
      ["#cfd5de", "#8a93a3"],
    ],
    BC = ["#2f9e57", "#1f8a8a", "#3b73c4", "#d98324"];
  function mk(lead, x) {
    var bill = Math.random() < 0.4,
      it = {
        x: x,
        bill: bill,
        d: lead ? cR(0, 0.16) : cR(0.08, 1),
        v: lead ? cR(270, 330) : cR(200, 340),
        g: lead ? cR(500, 560) : cR(430, 560),
        s: (bill ? cR(15, 19) : cR(13, 20)) * big,
        ph: cR(0, 6.28),
        w: cR(3, 8) * (Math.random() < 0.5 ? -1 : 1),
        sw: cR(6, 24),
      };
    if (bill) {
      it.col = BC[Math.floor(Math.random() * BC.length)];
    } else {
      var c = GC[Math.floor(Math.random() * GC.length)];
      it.f = c[0];
      it.rim = c[1];
    }
    it.mg = (bill ? it.s * 1.2 : it.s) + 4;
    return it;
  }
  for (var k = 0; k < nl; k++) {
    var l = mk(true, ((k + 0.5) * W) / nl + cR(-10, 10));
    leads.push(l);
    all.push(l);
  }
  for (var i = 0; i < n; i++) all.push(mk(false, cR(0, W)));
  return { all: all, leads: leads };
}
function coinY(it, t) {
  var tau = t - it.d;
  if (tau < 0) return -999;
  return -it.s * 2 + it.v * tau + 0.5 * it.g * tau * tau;
}
function coinDraw(c, it, t, x, y) {
  c.save();
  c.translate(x, y);
  if (it.bill) {
    var th = 0.35 * Math.sin(t * 2.4 + it.ph) + it.w * 0.05 * t,
      fy = 0.6 + 0.4 * Math.abs(Math.cos(it.ph + it.w * 0.4 * t)),
      w = it.s * 2.2,
      h = it.s * 1.15;
    c.rotate(th);
    c.scale(1, fy);
    c.beginPath();
    if (c.roundRect) c.roundRect(-w / 2, -h / 2, w, h, 4);
    else c.rect(-w / 2, -h / 2, w, h);
    c.fillStyle = it.col;
    c.fill();
    c.lineWidth = 1.5;
    c.strokeStyle = "rgba(255,255,255,.75)";
    c.stroke();
    c.beginPath();
    if (c.roundRect) c.roundRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 3);
    else c.rect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8);
    c.lineWidth = 1;
    c.strokeStyle = "rgba(255,255,255,.4)";
    c.stroke();
    c.beginPath();
    c.arc(0, 0, h * 0.3, 0, 6.283);
    c.fillStyle = "rgba(255,255,255,.28)";
    c.fill();
    c.fillStyle = "rgba(255,255,255,.95)";
    c.font = "700 " + Math.round(h * 0.38) + "px system-ui,sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("R$", 0, 1);
  } else {
    var a = Math.abs(Math.cos(it.ph + it.w * t)),
      r = it.s;
    c.rotate(0.3 * Math.sin(t * 2 + it.ph));
    c.scale(Math.max(0.14, a), 1);
    c.beginPath();
    c.arc(0, 0, r, 0, 6.283);
    c.fillStyle = it.f;
    c.fill();
    c.lineWidth = Math.max(2, r * 0.16);
    c.strokeStyle = it.rim;
    c.stroke();
    c.beginPath();
    c.arc(0, 0, r * 0.66, 0, 6.283);
    c.lineWidth = 1.2;
    c.strokeStyle = it.rim;
    c.globalAlpha = 0.7;
    c.stroke();
    c.globalAlpha = 1;
    if (a > 0.45) {
      c.fillStyle = it.rim;
      c.font = "700 " + Math.round(r * 0.95) + "px system-ui,sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("$", 0, r * 0.05);
    }
    c.beginPath();
    c.arc(0, 0, r * 0.84, 3.6, 4.6);
    c.lineWidth = Math.max(1.5, r * 0.12);
    c.strokeStyle = "rgba(255,255,255,.6)";
    c.lineCap = "round";
    c.stroke();
  }
  c.restore();
}
function coinClip(leads, W, t) {
  var L = leads
      .map(function (l) {
        var y = coinY(l, t);
        return { x: l.x, y: y < -900 ? -60 : y + l.mg };
      })
      .sort(function (a, b) {
        return a.x - b.x;
      }),
    N = Math.max(24, Math.round(W / 12)),
    pts = [];
  for (var i = 0; i <= N; i++) {
    var x = (W * i) / N,
      y;
    if (x <= L[0].x) y = L[0].y;
    else if (x >= L[L.length - 1].x) y = L[L.length - 1].y;
    else {
      for (var j = 0; j < L.length - 1 && x > L[j + 1].x; j++);
      var q = (x - L[j].x) / (L[j + 1].x - L[j].x),
        e = (1 - Math.cos(q * Math.PI)) / 2;
      y = L[j].y + (L[j + 1].y - L[j].y) * e;
    }
    pts.push([x, y + 3 * Math.sin(x * 0.06 + t * 7)]);
  }
  return (
    "polygon(0px 0px," +
    W +
    "px 0px," +
    pts
      .slice()
      .reverse()
      .map(function (p) {
        return p[0].toFixed(1) + "px " + p[1].toFixed(1) + "px";
      })
      .join(",") +
    ")"
  );
}
function themeToggle() {
  if (themeBusy) return;
  var next = tm == "dark" ? "light" : "dark";
  coinSwap(next);
}
function coinSwap(next) {
  var done = function () {
    toast(next == "dark" ? "Tema escuro ativado" : "Tema claro ativado");
  };
  if (FXRM.matches) {
    applyTheme(next);
    done();
    return;
  }
  themeBusy = true;
  var doc = document,
    root = doc.documentElement,
    W = innerWidth,
    H = innerHeight,
    dpr = Math.min(2, devicePixelRatio || 1),
    cv = doc.createElement("canvas"),
    cx = cv.getContext("2d"),
    set = coinMake(W),
    vt = !!doc.startViewTransition,
    tr = null,
    fin = false,
    applied = false;
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  cv.id = "coinfx";
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText =
    "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9999;view-transition-name:coins";
  var cleanup = function () {
    if (fin) return;
    fin = true;
    if (cv.parentNode) cv.parentNode.removeChild(cv);
    root.style.removeProperty("--clip");
    root.classList.remove("tfade");
    themeBusy = false;
    if (!applied) {
      applyTheme(next);
    }
    done();
  };
  var run = function () {
    var t0 = performance.now(),
      lock = setTimeout(function () {
        if (tr)
          try {
            tr.skipTransition();
          } catch (e) {}
        cleanup();
      }, 7500);
    (function fr(now) {
      if (fin) {
        clearTimeout(lock);
        return;
      }
      var t = (now - t0) / 1000;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);
      var alive = 0,
        minLead = 1e9;
      set.leads.forEach(function (l) {
        var y = coinY(l, t);
        var b = y < -900 ? -60 : y + l.mg;
        if (b < minLead) minLead = b;
      });
      set.all.forEach(function (it) {
        var y = coinY(it, t);
        if (y < -900) return;
        if (y < H + it.mg) alive++;
        if (y > -it.mg * 2 && y < H + it.mg)
          coinDraw(cx, it, t, it.x + Math.sin(t * 2 + it.ph) * it.sw, y);
      });
      if (vt) {
        root.style.setProperty(
          "--clip",
          minLead > H + 6 ? "inset(0px)" : coinClip(set.leads, W, t)
        );
      } else if (!applied && minLead > H * 0.4) {
        applied = true;
        root.classList.add("tfade");
        applyTheme(next);
      }
      if (!alive && t > 0.4) {
        clearTimeout(lock);
        if (tr)
          try {
            tr.skipTransition();
          } catch (e) {}
        cleanup();
        return;
      }
      requestAnimationFrame(fr);
    })(t0);
  };
  if (vt) {
    try {
      tr = doc.startViewTransition(function () {
        applyTheme(next);
        applied = true;
        doc.body.appendChild(cv);
      });
      tr.ready.then(run, function () {
        cleanup();
      });
      tr.finished.then(cleanup, cleanup);
    } catch (e) {
      vt = false;
      doc.body.appendChild(cv);
      run();
    }
  } else {
    doc.body.appendChild(cv);
    run();
  }
}

/* ---------- B) números e gráficos ---------- */
var FX = {
    sets: [],
    recs: [],
    io: null,
    raf: 0,
    ready: false,
    ctx: "",
    chart: [],
    played: {},
    cplayed: {},
    sess: false,
  },
  FXSEL = ".fb i,.bar i,.subs i,.dn,.vb,.af,.ln,.lnf,.lnc,.wk span",
  RXM =
    /(-|−)?R\$[\s\u00a0]?(\d{1,3}(?:\.\d{3})*|\d+),(\d{2})|(\d+)%|(\d+)(?=[\s\u00a0](?:contas?|lançamentos?|dias?|parcelas?|pagas?))|(\d+)(?=[\s\u00a0]de[\s\u00a0]\d)/g,
  RXS = /(\d+(?:,\d)?)(k)?/g;
function fxRoots() {
  var r = [],
    p = document.querySelector(".p.on");
  if (p) r.push(p);
  var pe = $("per");
  if (pe && pe.offsetParent) r.push(pe);
  return r;
}
function fxTxt(r, x) {
  var a = r.v * x;
  if (r.k == "m") {
    var show = r.neg && a >= 0.005;
    return [
      (show ? r.sg : "") +
        "R$" +
        NB +
        a.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      show,
    ];
  }
  if (r.k == "p") return [Math.round(a) + "%", false];
  if (r.k == "s")
    return [
      a < 1000 ? String(Math.round(a)) : (a / 1000).toFixed(1).replace(".", ",") + "k",
      false,
    ];
  return [String(Math.round(a)), false];
}
function fxKeyN(o, k) {
  return k + "#" + (o[k] = (o[k] || 0) + 1);
}
function fxMk(m, short) {
  var r = {
    k: "i",
    v: 0,
    neg: false,
    sg: "-",
    fin: m[0],
    t0: 0,
    go: false,
    done: false,
    set: null,
  };
  if (short) {
    r.k = "s";
    r.v = parseFloat(m[1].replace(",", ".")) * (m[2] ? 1000 : 1);
  } else if (m[2] !== undefined) {
    r.k = "m";
    r.v = parseFloat(m[2].replace(/\./g, "") + "." + m[3]);
    r.neg = !!m[1];
    r.sg = m[1] || "-";
  } else if (m[4] !== undefined) {
    r.k = "p";
    r.v = +m[4];
  } else {
    r.v = +(m[5] !== undefined ? m[5] : m[6]);
  }
  return r;
}
function fxSet(r, x) {
  var o = fxTxt(r, x);
  if (r.last === o[0] && r.lneg === o[1]) return;
  r.last = o[0];
  r.lneg = o[1];
  if (r.el) {
    r.el.textContent = o[0];
    r.el.classList.toggle("fxneg", !!o[1]);
  } else if (r.tn) {
    r.tn.nodeValue = o[0];
    r.tn.parentNode.style.fill = o[1] ? "var(--rd)" : "";
  }
}
function fxRestore(s) {
  if (s.gone) return;
  s.gone = true;
  var n0 = s.nodes[0];
  if (n0 && n0.parentNode) {
    n0.parentNode.insertBefore(s.orig, n0);
    s.nodes.forEach(function (n) {
      if (n.parentNode) n.parentNode.removeChild(n);
    });
  }
}
function fxClear() {
  if (FX.io) {
    FX.io.disconnect();
    FX.io = null;
  }
  cancelAnimationFrame(FX.raf);
  FX.raf = 0;
  FX.recs.forEach(function (r) {
    if (r.tn) {
      r.tn.nodeValue = r.fin;
      if (r.tn.parentNode) r.tn.parentNode.style.fill = "";
    }
  });
  FX.sets.forEach(fxRestore);
  FX.sets = [];
  FX.recs = [];
  FX.chart.forEach(function (e) {
    e.style.animationPlayState = "";
  });
  FX.chart = [];
}
function fxStep(now) {
  var live = 0;
  FX.recs.forEach(function (r) {
    if (r.done) return;
    if (!r.go) {
      live++;
      return;
    }
    var p = (now - r.t0) / 1350;
    if (p <= 0) {
      live++;
      return;
    }
    if (p >= 1) {
      r.done = true;
      if (r.el) {
        r.el.textContent = r.fin;
        r.el.classList.remove("fxneg");
      } else if (r.tn) {
        r.tn.nodeValue = r.fin;
        if (r.tn.parentNode) r.tn.parentNode.style.fill = "";
      }
      if (r.set && --r.set.left <= 0)
        setTimeout(function () {
          fxRestore(r.set);
        }, 60);
      return;
    }
    live++;
    fxSet(r, 1 - Math.pow(1 - p, 4));
  });
  FX.raf = live && FX.recs.length ? requestAnimationFrame(fxStep) : 0;
}
function fxOpen() {
  FX.played = {};
  FX.cplayed = {};
  FX.sess = true;
  fxScan();
}
function fxRescan() {
  if (!FX.sess) return;
  var pend =
    FX.recs.some(function (r) {
      return !r.go;
    }) ||
    FX.chart.some(function (e) {
      return e.style.animationPlayState == "paused";
    });
  if (pend) fxScan();
}
function fxScan() {
  fxClear();
  if (FXRM.matches || !FX.ready) return;
  var roots = fxRoots();
  if (!roots.length) return;
  var occ = {};
  FX.io = new IntersectionObserver(
    function (es) {
      var ord = 0,
        now = performance.now();
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target,
          r = t._fx;
        FX.io.unobserve(t);
        if (r) {
          r.go = true;
          FX.played[r.key] = 1;
          r.t0 = now + Math.min(ord++ * 55, 440);
        } else {
          t.style.animationPlayState = "running";
          FX.cplayed[t._ck] = 1;
        }
      });
      if (!FX.raf) FX.raf = requestAnimationFrame(fxStep);
    },
    { threshold: 0.5 }
  );
  var nodes = [],
    cnt = 0;
  roots.forEach(function (root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null),
      n;
    while ((n = w.nextNode())) {
      var p = n.parentNode;
      if (!p || p.nodeType != 1 || !n.nodeValue || !/\d/.test(n.nodeValue)) continue;
      if (p.closest("script,style,textarea,input,select,option,[data-nofx]")) continue;
      nodes.push(n);
    }
  });
  nodes.forEach(function (tn) {
    if (cnt > 450) return;
    var p = tn.parentNode,
      t = tn.nodeValue,
      svg = p.namespaceURI == "http://www.w3.org/2000/svg",
      short = !!(p.closest && p.closest(".dy small")),
      rx = short ? RXS : RXM,
      m,
      last = 0,
      hits = [];
    rx.lastIndex = 0;
    while ((m = rx.exec(t))) {
      if (!m[0]) break;
      hits.push({ m: m, i: m.index });
    }
    if (!hits.length) return;
    if (svg) {
      if (hits.length != 1 || hits[0].m[0].length != t.trim().length) return;
      var r = fxMk(hits[0].m, false);
      r.key = fxKeyN(occ, r.fin);
      if (FX.played[r.key]) return;
      r.tn = tn;
      r.fin = tn.nodeValue;
      FX.recs.push(r);
      var e0 = fxTxt(r, 0);
      tn.nodeValue = e0[0];
      r.last = e0[0];
      r.lneg = false;
      FX.io.observe(p);
      p._fx = r;
      cnt++;
      return;
    }
    var frag = document.createDocumentFragment(),
      set = { orig: tn, nodes: [], left: 0, gone: false };
    hits.forEach(function (h) {
      if (h.i > last) frag.appendChild(document.createTextNode(t.slice(last, h.i)));
      var r = fxMk(h.m, short),
        sp;
      r.key = fxKeyN(occ, r.fin);
      if (FX.played[r.key]) {
        last = h.i + h.m[0].length;
        return;
      }
      sp = document.createElement("span");
      sp.className = "fxn";
      r.el = sp;
      r.set = set;
      set.left++;
      var z = fxTxt(r, 0);
      sp.textContent = z[0];
      r.last = z[0];
      r.lneg = false;
      sp._fx = r;
      frag.appendChild(sp);
      FX.recs.push(r);
      last = h.i + h.m[0].length;
      cnt++;
    });
    if (!set.left) return;
    if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
    set.nodes = [].slice.call(frag.childNodes);
    p.replaceChild(frag, tn);
    FX.sets.push(set);
    set.nodes.forEach(function (nd) {
      if (nd._fx) FX.io.observe(nd);
    });
  });
  roots.forEach(function (root) {
    root.querySelectorAll(FXSEL).forEach(function (e, ix) {
      e._ck = root.id + "|" + ix + "|" + (e.getAttribute("class") || "");
      if (FX.cplayed[e._ck]) return;
      e.style.animation = "none";
      void e.getBoundingClientRect();
      e.style.animation = "";
      var b = e.getBoundingClientRect();
      if (!b.width && !b.height) return;
      e.style.animationPlayState = "paused";
      FX.chart.push(e);
      FX.io.observe(e);
    });
  });
}
function fxReady() {
  if (FX.ready) return;
  FX.ready = true;
  document.documentElement.classList.remove("fxwait");
  FX.ctx = fxKey();
  document.querySelectorAll(".p.on>*").forEach(function (e) {
    e.style.animation = "none";
    void e.offsetWidth;
    e.style.animation = "";
  });
  fxOpen();
}
function fxKey() {
  return [tab, sel, cmon, cview, dopen ? dsel : ""].join("|");
}
if (!FXRM.matches) {
  document.documentElement.classList.add("fxwait");
  setTimeout(fxReady, 3500);
} else FX.ready = true;
var _msg9 = msg,
  fxN = 0;
msg = function (t) {
  _msg9(t);
  if (!FX.ready && /salvos na sua conta|só neste aparelho/.test(t)) {
    if (/só neste/.test(t)) {
      setTimeout(fxReady, 120);
    } else if (++fxN >= 9) setTimeout(fxReady, 80);
  }
};
var _go9 = go;
go = function (t) {
  var ch = t != tab;
  _go9(t);
  if (ch && FX.ready) {
    FX.ctx = fxKey();
    fxOpen();
  }
};

var _rc8 = rCon;
rCon = function () {
  _rc8();
  try {
    conHero();
  } catch (x) {
    console.error("conHero", x);
  }
};
var _rd = render;
render = function () {
  _rd();
  [
    kpi,
    rAl,
    saude,
    rOrc,
    rMet,
    rIns,
    rLists,
    rDay,
    rCon,
    rFix,
    rWk,
    onb,
    catm,
    catAuto,
    deco,
  ].forEach(function (f) {
    try {
      f();
    } catch (x) {
      console.error(f.name, x);
    }
  });
  applyPV();
  if (FX.ready) {
    var k9 = fxKey();
    if (k9 !== FX.ctx) {
      FX.ctx = k9;
      fxOpen();
    } else fxRescan();
  }
};
function wdays(a, b) {
  var n = 0;
  for (var d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) {
    if (
      d.getDay() != 1 &&
      !S.folgas.some(function (f) {
        return f.id == iso(d);
      })
    )
      n++;
  }
  return n;
}
function vdate(b, m) {
  return new Date(2027, m - 1, Math.min(b.dia || 14, new Date(2027, m, 0).getDate()));
}
function vst(b, m) {
  var dv = vdate(b, m),
    h = new Date(),
    n;
  h = new Date(h.getFullYear(), h.getMonth(), h.getDate());
  n = Math.round((dv - h) / 864e5);
  var d = "vence " + dmy(iso(dv)).slice(0, 5);
  if (paga(b, m)) return { t: d + " · pago", c: "gn" };
  return {
    t: d + (n < 0 ? " · atrasada " + -n + " dias" : n == 0 ? " · hoje" : " · em " + n + " dias"),
    c: n < 0 ? "rd" : n <= 3 ? "am" : "",
  };
}
function kf(v) {
  return v >= 1000 ? (v / 1000).toFixed(1).replace(".", ",") + "k" : String(Math.round(v));
}
function stat(k, c) {
  var t = iso(new Date()),
    g = 0,
    x = 0,
    tk = "9999-99";
  S.lanc.forEach(function (e) {
    if (e.data < tk) tk = e.data;
  });
  S.lanc.forEach(function (e) {
    if (e.data == k) {
      if (e.tipo == "ganho") g += e.valor;
      else if (e.tipo == "gasto") x += e.valor;
    }
  });
  var off =
      new Date(k + "T12:00:00").getDay() == 1 ||
      S.folgas.some(function (f) {
        return f.id == k;
      }),
    m = off ? 0 : c.md,
    cl;
  if (off && g == 0) cl = "off";
  else if ((k >= t || k < tk) && g == 0) cl = "fut";
  else if (g > 0 && g >= m * 1.2) cl = "b";
  else if (g > 0 && g >= m) cl = "g";
  else if (g > 0 && g >= m * 0.5) cl = "y";
  else cl = "r";
  return { g: g, x: x, cl: cl, m: m, al: g < m && x > g };
}
function openLan() {
  shOpen("flc");
}
function lrow(e) {
  return (
    '<div class="li"><div class="d">' +
    esc(e.categoria) +
    (e.desc ? " · " + esc(e.desc) : "") +
    "<small>" +
    dmy(e.data).slice(0, 5) +
    " · " +
    (TL[e.tipo] || e.tipo) +
    '</small></div><b class="' +
    (e.tipo == "gasto" || e.tipo == "usoreserva" ? "rd" : e.tipo == "reserva" ? "am" : "gn") +
    '">' +
    fmt(e.valor) +
    '</b><button class="g" data-a="edit" data-i="' +
    e.id +
    '" aria-label="Editar">✎</button><button class="g" data-a="del" data-i="' +
    e.id +
    '" aria-label="Excluir">✕</button></div>'
  );
}
function arc(p, col, big, lab, cap) {
  p = Math.max(0, Math.min(1, p || 0));
  var a = Math.PI * (1 - p),
    x = 70 + 54 * Math.cos(a),
    y = 66 - 54 * Math.sin(a);
  return (
    '<div class="arc"><svg viewBox="0 0 140 84" width="100%"><path d="M16 66A54 54 0 0 1 124 66" fill="none" stroke="var(--bg2)" stroke-width="12" stroke-linecap="round"/>' +
    (p > 0.005
      ? '<path class="af" pathLength="1" d="M16 66A54 54 0 0 1 ' +
        x.toFixed(1) +
        " " +
        y.toFixed(1) +
        '" fill="none" stroke="' +
        col +
        '" stroke-width="12" stroke-linecap="round"/>'
      : "") +
    '<text x="70" y="62" text-anchor="middle" style="fill:var(--tx);font-size:19px;font-weight:700">' +
    big +
    '</text></svg><div class="k" style="margin-top:-4px">' +
    lab +
    '</div><div class="sub">' +
    cap +
    "</div></div>"
  );
}
function arcsHtml(i) {
  var k = C[i],
    q = sums(i),
    pg = 0,
    rs = 0;
  k.b.forEach(function (b) {
    if (paga(b, i)) pg += vm(b, i);
  });
  for (var z = 0; z < NP; z++) {
    var qz = sums(z);
    rs += qz.reserva - qz.usoreserva;
  }
  return (
    arc(
      k.meta ? q.ganho / k.meta : 0,
      "var(--gn)",
      Math.round(k.meta ? (q.ganho / k.meta) * 100 : 0) + "%",
      "Meta do mês",
      fmt(q.ganho) + " de " + fmt(k.meta)
    ) +
    arc(
      k.tot ? pg / k.tot : 0,
      "var(--ac)",
      k.tot ? Math.round((pg / k.tot) * 100) + "%" : "—",
      "Contas pagas",
      k.tot ? fmt(pg) + " de " + fmt(k.tot) : "sem contas"
    ) +
    arc(
      OBJ ? rs / OBJ : 0,
      "var(--am)",
      OBJ ? Math.round((rs / OBJ) * 100) + "%" : "—",
      "Reserva",
      OBJ ? fmt(rs) + " de " + fmt(OBJ) : fmt(rs) + " (sem objetivo)"
    )
  );
}
function lineSvg(lab, ser) {
  var W = 600,
    H = 200,
    L = 46,
    B = 26,
    T = 10,
    R = 10,
    mx = 1,
    n = lab.length,
    g = "";
  ser.forEach(function (q) {
    q.v.forEach(function (v) {
      if (v > mx) mx = v;
    });
  });
  var xs = function (i) {
      return L + (n > 1 ? (i * (W - L - R)) / (n - 1) : 0);
    },
    ys = function (v) {
      return H - B - (v / mx) * (H - B - T);
    };
  for (var k = 0; k <= 4; k++) {
    var yv = (mx * k) / 4,
      yy = ys(yv);
    g +=
      '<line x1="' +
      L +
      '" x2="' +
      (W - R) +
      '" y1="' +
      yy +
      '" y2="' +
      yy +
      '" stroke="var(--bd)"/><text x="' +
      (L - 6) +
      '" y="' +
      (yy + 4) +
      '" text-anchor="end">' +
      kf(yv) +
      "</text>";
  }
  var st2 = Math.ceil(n / 8);
  lab.forEach(function (l, i) {
    if (i % st2 == 0 || i == n - 1)
      g += '<text x="' + xs(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + l + "</text>";
  });
  ser.forEach(function (q) {
    if (!q.v.length) return;
    var pts = q.v
      .map(function (v, i) {
        return xs(i).toFixed(1) + "," + ys(v).toFixed(1);
      })
      .join(" ");
    g +=
      "<polyline " +
      (q.d ? 'class="lnf"' : 'class="ln" pathLength="1"') +
      ' points="' +
      pts +
      '" fill="none" stroke="' +
      q.c +
      '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"' +
      (q.d ? ' stroke-dasharray="6 5"' : "") +
      '/><circle class="lnc" cx="' +
      xs(q.v.length - 1).toFixed(1) +
      '" cy="' +
      ys(q.v[q.v.length - 1]).toFixed(1) +
      '" r="3.5" fill="' +
      q.c +
      '"/>';
  });
  return '<svg viewBox="0 0 ' + W + " " + H + '" width="100%">' + g + "</svg>";
}
function lanTipo(t) {
  openLan();
  resetF();
  document.querySelector("input[name=t][value=" + t + "]").checked = true;
  $("ct").value = t == "reserva" ? "Reserva" : "";
  $("vl").focus();
}
function go(t) {
  tab = t;
  var nb = $("nlb");
  if (nb) nb.style.display = t == "cal" || t == "sum" ? "block" : "none";
  $("pick").style.display = t == "cal" || t == "sum" ? "flex" : "none";
  $("per").style.display = t == "cal" || t == "sum" ? "" : "none";
  document.querySelectorAll(".p").forEach(function (e) {
    e.classList.toggle("on", e.id == "p-" + t);
  });
  document.querySelectorAll("#tabs button").forEach(function (b) {
    b.classList.toggle("on", b.dataset.t == t);
  });
}
function resetF() {
  ed = null;
  $("fm").reset();
  $("ct").value = "Trabalho";
  $("dt").value = iso(new Date());
  $("fh").textContent = "Novo lançamento";
  $("sb").textContent = "Adicionar";
  $("cn").style.display = "none";
}
function resetC() {
  ced = null;
  shClose();
}
function find(k, id) {
  return S[k].filter(function (x) {
    return x.id == id;
  })[0];
}
document.body.onclick = function (ev) {
  var b = ev.target.closest("[data-t],[data-a]");
  if (!b) return;
  if (b.dataset.t) {
    go(b.dataset.t);
    return;
  }
  var a = b.dataset.a,
    i = b.dataset.i;
  if (/^(delf)$/.test(a) && b.dataset.arm != "1") {
    b.dataset.arm = "1";
    b.textContent = "Confirmar?";
    b.style.color = "var(--rd)";
    setTimeout(function () {
      b.dataset.arm = "";
      b.textContent = a == "delf" ? "Remover" : "✕";
      b.style.color = "";
    }, 3000);
    return;
  }
  if (a == "fab") {
    openQk();
  } else if (a == "dia") {
    dsel = i;
    dopen = true;
    render();
    window.scrollTo(0, 0);
  } else if (a == "tema") {
    themeToggle();
  } else if (a == "vcon") {
    go("con");
  } else if (a == "paga2") {
    var id2 = i + "_" + b.dataset.m;
    put("pagos", { id: id2, conta: i, mes: +b.dataset.m });
  } else if (a == "gmes") {
    gmod = "mes";
    render();
  } else if (a == "gano") {
    gmod = "ano";
    render();
  } else if (a == "rg") {
    lanTipo("reserva");
  } else if (a == "ru") {
    lanTipo("usoreserva");
  } else if (a == "paga3") {
    var id3 = i + "_" + b.dataset.m,
      m3 = +b.dataset.m;
    if (paga({ id: i }, m3)) rem("pagos", id3);
    else put("pagos", { id: id3, conta: i, mes: m3 });
  } else if (a == "dlan") {
    openLan();
    resetF();
    $("dt").value = i;
    $("vl").focus();
  } else if (a == "prev" || a == "next") {
    sel = Math.max(0, Math.min(NP - 1, sel + (a == "next" ? 1 : -1)));
    $("mes").value = sel;
    render();
  } else if (a == "mig") {
    var lc2 = JSON.parse(localStorage.getItem("cf27") || "{}");
    ["lanc", "folgas", "pagos"].forEach(function (k) {
      (lc2[k] || []).forEach(function (o) {
        if (
          !S[k].some(function (x) {
            return x.id == o.id;
          })
        )
          cols[k].doc(o.id).set(o);
      });
    });
    msg("Dados deste aparelho enviados pra sua conta.");
  } else if (a == "hoje") {
    var hv = parseFloat($("hv").value);
    if (hv > 0) {
      put("lanc", {
        id: nid(),
        tipo: "ganho",
        data: iso(new Date()),
        valor: hv,
        categoria: "Trabalho",
        desc: "",
      });
      $("hv").value = "";
    }
  } else if (a == "cfg") {
    put("cfg", {
      id: "main",
      piso: parseFloat($("gm").value) || 0,
      res: parseFloat($("gr").value) || 0,
      dia: parseFloat($("gd").value) || 0,
      obj: parseFloat($("go").value) || 0,
    });
    toast("Meta salva");
  } else if (a == "del") {
    var oo = find("lanc", i);
    rem("lanc", i);
    if (oo)
      toastU("Lançamento removido", function () {
        put("lanc", oo);
      });
  } else if (a == "edit") {
    var e = find("lanc", i);
    ed = i;
    openLan();
    document.querySelector("input[name=t][value=" + e.tipo + "]").checked = true;
    $("dt").value = e.data;
    $("vl").value = e.valor;
    $("ct").value = e.categoria;
    $("ds").value = e.desc || "";
    $("fh").textContent = "Editar lançamento";
    $("sb").textContent = "Salvar alterações";
    $("cn").style.display = "block";
  } else if (a == "cancel") {
    resetF();
    shClose();
  } else if (a == "folga") {
    if ($("fd").value) {
      put("folgas", { id: $("fd").value, data: $("fd").value });
      $("fd").value = "";
    }
  } else if (a == "delf") {
    rem("folgas", i);
  } else if (a == "cdel") {
    var c0 = find("contas", i),
      pg0 = S.pagos
        .filter(function (p) {
          return p.conta == i;
        })
        .slice(),
      vl0 = (S.vals || [])
        .filter(function (p) {
          return p.conta == i;
        })
        .slice();
    pg0.forEach(function (p) {
      rem("pagos", p.id);
    });
    vl0.forEach(function (p) {
      rem("vals", p.id);
    });
    rem("contas", i);
    if (c0)
      toastU("Conta removida", function () {
        put("contas", c0);
        pg0.forEach(function (p) {
          put("pagos", p);
        });
        vl0.forEach(function (p) {
          put("vals", p);
        });
      });
  } else if (a == "ccancel") {
    resetC();
  } else if (a == "bkp") {
    if (DL)
      DL.save({
        filename: "backup-controle-financeiro.json",
        data: JSON.stringify(S, null, 1),
      }).catch(function () {
        msg("Não foi possível baixar.");
      });
    else msg("Download indisponível neste modo.");
  } else if (a == "csv") {
    var rows = ["Data;Tipo;Categoria;Descrição;Valor"].concat(
      S.lanc
        .slice()
        .sort(function (x, y) {
          return x.data < y.data ? -1 : 1;
        })
        .map(function (e) {
          var q = function (s) {
            return '"' + String(s || "").replace(/"/g, '""') + '"';
          };
          return [
            dmy(e.data),
            e.tipo,
            q(e.categoria),
            q(e.desc),
            String(e.valor).replace(".", ","),
          ].join(";");
        })
    );
    if (DL) {
      DL.save({ filename: "lancamentos.csv", data: "\ufeff" + rows.join("\n") }).catch(function () {
        msg("Não foi possível baixar.");
      });
    } else {
      msg("Download indisponível neste modo.");
    }
  }
};
$("fm").onsubmit = function (ev) {
  ev.preventDefault();
  var v = parseFloat($("vl").value);
  if (!(v > 0)) return;
  put("lanc", {
    id: ed || nid(),
    tipo: document.querySelector("input[name=t]:checked").value,
    data: $("dt").value,
    valor: v,
    categoria: catX(
      $("ct").value,
      $("ds").value,
      document.querySelector("input[name=t]:checked").value
    ).c,
    desc: catX($("ct").value, $("ds").value, document.querySelector("input[name=t]:checked").value)
      .d,
  });
  var t = document.querySelector("input[name=t]:checked").value;
  resetF();
  document.querySelector("input[name=t][value=" + t + "]").checked = true;
  $("ct").value = t == "ganho" ? "Trabalho" : t == "reserva" ? "Reserva" : "";
  shClose();
};
var s = $("mes");
for (var z = 0; z < NP; z++) {
  var o = document.createElement("option");
  o.value = z;
  o.textContent = mlab(z);
  s.appendChild(o);
}
var hi = iso(new Date());
$("dt").value = hi;
s.onchange = function () {
  sel = +s.value;
  render();
};
$("ft").onchange = render;
$("ct").value = "Trabalho";
document.querySelectorAll("input[name=t]").forEach(function (r) {
  r.onchange = function () {
    if (!ed && ["", "Trabalho", "Reserva"].indexOf($("ct").value) >= 0)
      $("ct").value = r.value == "ganho" ? "Trabalho" : r.value == "reserva" ? "Reserva" : "";
  };
});
try {
  var sv = JSON.parse(localStorage.getItem("cf27") || "null");
  if (sv) S = sv;
} catch (e) {}
if (!S.cfg) S.cfg = [];
if (!S.orc) S.orc = [];
if (!S.metas) S.metas = [];
if (!S.prefs) S.prefs = [];
if (!S.vals) S.vals = [];
/* Contas de exemplo só quando há banco remoto; localmente você começa do zero e importa seu backup. */
if (!window.CF_LOCAL && !S.contas.length && !S.lanc.length)
  S.contas = DEF.map(function (d) {
    return { id: d[0], nome: d[1], valor: d[2], ini: d[3], n: d[4] };
  });
C = [];
for (var q = 0; q < NP; q++)
  C.push({ s: iso(new Date(2027, q - 1, 1)), e: iso(new Date(2027, q, 0)) });
sel = idx(hi);
s.value = sel;
go("res");
render();
msg("Carregando seus dados…");
(async function () {
  try {
    DL = await cfPlat.use("downloads");
    var db = await cfPlat.use("db");
    if (!db) {
      msg("Salvando só neste aparelho.");
      return;
    }
    var cs = {};
    ["lanc", "contas", "folgas", "pagos", "cfg", "orc", "metas", "prefs", "vals"].forEach(
      function (k) {
        cs[k] = db.collection(k);
      }
    );
    cols = cs;
    var t = setTimeout(function () {
      msg("Demorou pra carregar; mostrando o que está salvo neste aparelho.");
    }, 10000);
    S = {
      lanc: [],
      contas: [],
      folgas: [],
      pagos: [],
      cfg: [],
      orc: [],
      metas: [],
      prefs: [],
      vals: [],
    };
    ["lanc", "contas", "folgas", "pagos", "cfg", "orc", "metas", "prefs", "vals"].forEach(
      function (k) {
        cs[k].onSnapshot(
          function (sn) {
            clearTimeout(t);
            S[k] = sn.docs.map(function (d) {
              return Object.assign({}, d.data(), { id: d.id });
            });
            msg("Dados salvos na sua conta.");
            render();
          },
          function () {
            clearTimeout(t);
            cols = null;
            msg("Salvando só neste aparelho.");
          }
        );
      }
    );
  } catch (e) {
    msg("Salvando só neste aparelho.");
  }
})();
