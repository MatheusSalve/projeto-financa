/* ===== Melhorias: lucro do dia, atalhos, fechar o dia, plataformas, reembolso e cartão ===== */
function gSub(r) {
  var p = [];
  if (r.reembolso) p.push("já descontei " + fmt(r.reembolso) + " de reembolso");
  if (r.cartao) p.push("no cartão " + fmt(r.cartao) + " (entra na fatura)");
  return p.join(" · ");
}
function dayCash(k) {
  var o = { g: 0, x: 0, c: 0 };
  S.lanc.forEach(function (e) {
    if (e.data != k) return;
    if (e.tipo == "ganho") o.g = add(o.g, e.valor);
    else if (e.tipo == "gasto" || e.tipo == "reembolso") {
      o.x = add(o.x, cashX(e));
      if (e.cc) o.c = add(o.c, e.valor);
    }
  });
  o.s = o.g - o.x;
  return o;
}
function sobraHtml(d) {
  var o = dayCash(d);
  if (!o.g && !o.x && !o.c) return "";
  return (
    '<div class="c"><h2>Sobrou no dia</h2><div class="v ' +
    (o.s < 0 ? "rd" : "gn") +
    ' mv">' +
    fmt(o.s) +
    '</div><div class="sub">ganhou ' +
    fmt(o.g) +
    " · gastou " +
    fmt(o.x) +
    (o.c ? " · no cartão " + fmt(o.c) + " (vai para a fatura)" : "") +
    "</div></div>"
  );
}
function lcrRender() {
  var el = $("lcr");
  if (!el) return;
  var t = iso(new Date()),
    d0 = new Date(t + "T12:00:00"),
    seg = addD(t, -((d0.getDay() + 6) % 7)),
    hoje = dayCash(t),
    sem = 0,
    tem = hoje.g || hoje.x;
  for (var k = seg; k <= t; k = addD(k, 1)) {
    var o = dayCash(k);
    sem += o.s;
    if (o.g || o.x) tem = true;
  }
  if (!tem) {
    setH(el, "");
    return;
  }
  setH(
    el,
    '<div class="lcr"><div><span class="k">Sobrou hoje</span><b class="mv ' +
      (hoje.s < 0 ? "rd" : "gn") +
      '">' +
      fmt(hoje.s) +
      "</b><small>ganhou " +
      fmt(hoje.g) +
      " · gastou " +
      fmt(hoje.x) +
      '</small></div><div><span class="k">Na semana</span><b class="mv ' +
      (sem < 0 ? "rd" : "gn") +
      '">' +
      fmt(sem) +
      "</b><small>desde segunda</small></div></div>"
  );
}

/* reembolsos lançados como ganho */
function rmgList() {
  return S.lanc.filter(function (e) {
    return e.tipo == "ganho" && /reembols/i.test(String(e.categoria || "") + " " + (e.desc || ""));
  });
}
function rmgRender() {
  var el = $("rmg");
  if (!el) return;
  var L = rmgList(),
    no = false;
  try {
    no = localStorage.getItem("fluxorm") === "1";
  } catch (e) {}
  if (!L.length || no) {
    setH(el, "");
    el.style.display = "none";
    return;
  }
  el.style.display = "";
  setH(
    el,
    '<div class="k">Reembolsos encontrados</div><div class="sub" style="margin:6px 0 10px">' +
      L.length +
      (L.length == 1 ? " lançamento parece" : " lançamentos parecem") +
      " reembolso (" +
      fmt(sm(L)) +
      ") mas " +
      (L.length == 1 ? "está" : "estão") +
      " como ganho, o que aumenta sua média e a meta batida. Como reembolso, o valor entra no saldo e reduz o gasto, sem contar como ganho.</div>" +
      '<div style="display:flex;gap:8px"><button data-hx="rmc" style="flex:1">Converter</button><button class="g" data-hx="rmn" style="flex:1">Manter como ganho</button></div>'
  );
}

/* atalhos (lançamentos que você mais repete) */
function scList() {
  var lim = addD(iso(new Date()), -90),
    m = {};
  S.lanc.forEach(function (e) {
    if (e.data < lim || e.tipo == "usoreserva" || e.tipo == "reembolso") return;
    var k = [e.tipo, e.categoria, e.desc || "", e.valor].join("|"),
      o = m[k] || (m[k] = { e: e, n: 0, last: "" });
    o.n++;
    if (e.data > o.last) o.last = e.data;
  });
  return Object.keys(m)
    .map(function (k) {
      return m[k];
    })
    .filter(function (o) {
      return o.n >= 2;
    })
    .sort(function (a, b) {
      return b.n - a.n || (a.last < b.last ? 1 : -1);
    })
    .slice(0, 4);
}
function scRender() {
  var el = $("hsc");
  if (!el) return;
  var L = scList();
  if (!L.length) {
    setH(el, "");
    return;
  }
  setH(
    el,
    '<div class="hlt">Atalhos</div><div class="qch">' +
      L.map(function (o, i) {
        var e = o.e;
        return (
          '<button type="button" class="qc" data-hx="sc" data-v="' +
          i +
          '">' +
          (e.tipo == "reserva" ? "" : bic(e.categoria, 20)) +
          esc(subOf(e) || e.categoria) +
          " · " +
          fmt(e.valor).replace(/\s/g, " ") +
          "</button>"
        );
      }).join("") +
      "</div>"
  );
}
function repete(e, tag) {
  var c = Object.assign({}, e, { id: nid(), data: iso(new Date()) });
  put("lanc", c);
  try {
    navigator.vibrate && navigator.vibrate(12);
  } catch (x) {}
  toastU(tag + " " + fmt(c.valor) + " lançado hoje", function () {
    rem("lanc", c.id);
  });
}
document.addEventListener("click", function (ev) {
  var b = ev.target.closest && ev.target.closest('[data-a="rep"]');
  if (!b) return;
  var e = find("lanc", b.dataset.i);
  if (e) repete(e, "Repetido:");
});

/* fechar o dia: vários lançamentos de uma vez */
function fdRow(id, nome, ph) {
  return (
    '<label class="fdr"><span>' +
    esc(nome) +
    '</span><input type="text" inputmode="numeric" class="mny fdi" id="' +
    id +
    '" placeholder="' +
    (ph || "0,00") +
    '" autocomplete="off"></label>'
  );
}
var FDP = [];
function fdOpen() {
  var m = {};
  S.lanc.forEach(function (e) {
    if (e.tipo != "ganho" || catN(e.categoria, "ganho") != "Trabalho") return;
    var s = subOf(e);
    if (!s) return;
    var k = nk(s),
      o = m[k] || (m[k] = { n: cap(s), q: 0 });
    o.q++;
  });
  var L = Object.keys(m)
    .map(function (k) {
      return m[k];
    })
    .sort(function (a, b) {
      return b.q - a.q;
    })
    .slice(0, 5)
    .map(function (o) {
      return o.n;
    });
  if (!L.length) L = DSG.Trabalho.slice(0, 3);
  FDP = L;
  $("fdd").value = iso(new Date());
  $("fdg").innerHTML =
    L.map(function (n, i) {
      return fdRow("fdp" + i, n);
    }).join("") +
    '<label class="fdr"><span><input type="text" id="fdon" class="fdn" placeholder="Outra plataforma" maxlength="30" autocomplete="off"></span><input type="text" inputmode="numeric" class="mny fdi" id="fdov" placeholder="0,00" autocomplete="off"></label>';
  $("fdx").innerHTML =
    fdRow("fdx0", "Gasolina") + fdRow("fdx1", "Alimentação") + fdRow("fdx2", "Outros gastos");
  document.querySelectorAll("#fdc .fdi").forEach(function (i) {
    mnyBind(i);
    i.value = "";
  });
  fdTot();
  shOpen("fdc");
  setTimeout(function () {
    var f = $("fdp0");
    if (f) f.focus();
  }, 120);
}
function fdItems() {
  var o = [];
  FDP.forEach(function (n, i) {
    var v = num($("fdp" + i).value);
    if (v > 0) o.push({ t: "ganho", c: "Trabalho", d: n, v: v });
  });
  var vo = num($("fdov").value);
  if (vo > 0) o.push({ t: "ganho", c: "Trabalho", d: $("fdon").value.trim(), v: vo });
  [
    ["fdx0", "Transporte", "Gasolina"],
    ["fdx1", "Alimentação", ""],
    ["fdx2", "Outros", ""],
  ].forEach(function (x) {
    var v = num($(x[0]).value);
    if (v > 0) o.push({ t: "gasto", c: x[1], d: x[2], v: v });
  });
  return o;
}
function fdTot() {
  var g = 0,
    x = 0;
  fdItems().forEach(function (o) {
    if (o.t == "ganho") g = add(g, o.v);
    else x = add(x, o.v);
  });
  $("fdt").innerHTML =
    '<span>Ganhos <b class="gn">' +
    fmt(g) +
    '</b></span><span>Gastos <b class="rd">' +
    fmt(x) +
    "</b></span><span>Sobra <b>" +
    fmt(g - x) +
    "</b></span>";
}
$("fdc").addEventListener("input", function () {
  setTimeout(fdTot, 0); /* depois da máscara formatar o valor */
});
$("fdc").onsubmit = function (ev) {
  ev.preventDefault();
  var L = fdItems(),
    d = $("fdd").value || iso(new Date());
  if (!L.length) {
    toast("Preencha pelo menos um valor");
    return;
  }
  var ids = [];
  L.forEach(function (o, i) {
    var x = catX(o.c, o.d, o.t),
      id = nid() + "_" + i;
    ids.push(id);
    put("lanc", { id: id, tipo: o.t, data: d, valor: o.v, categoria: x.c, desc: x.d });
  });
  shClose();
  toastU(L.length + (L.length == 1 ? " lançamento feito" : " lançamentos feitos"), function () {
    ids.forEach(function (i) {
      rem("lanc", i);
    });
  });
};

/* plataformas (subcategorias de Trabalho) */
function lev(a, b) {
  var p = [],
    i,
    j;
  for (j = 0; j <= b.length; j++) p[j] = j;
  for (i = 1; i <= a.length; i++) {
    var q = [i];
    for (j = 1; j <= b.length; j++)
      q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1));
    p = q;
  }
  return p[b.length];
}
function pltData() {
  var m = {};
  S.lanc.forEach(function (e) {
    if (e.tipo != "ganho" || catN(e.categoria, "ganho") != "Trabalho" || !inPer(e)) return;
    var s = subOf(e),
      k = nk(s),
      o = m[k] || (m[k] = { k: k, n: s ? cap(s) : "Sem plataforma", v: 0, q: 0, ds: {} });
    o.v = add(o.v, e.valor);
    o.q++;
    o.ds[e.data] = 1;
  });
  return Object.keys(m)
    .map(function (k) {
      var o = m[k];
      o.d = Object.keys(o.ds).length;
      o.m = o.d ? o.v / o.d : 0;
      return o;
    })
    .sort(function (a, b) {
      return b.v - a.v;
    });
}
function pltRender() {
  var el = $("plt");
  if (!el) return;
  var L = pltData(),
    named = L.filter(function (o) {
      return o.k;
    });
  if (!named.length) {
    setH(el, "");
    el.style.display = "none";
    return;
  }
  el.style.display = "";
  var mx = Math.max.apply(
      null,
      L.map(function (o) {
        return o.v;
      })
    ),
    best = named.slice().sort(function (a, b) {
      return b.m - a.m;
    })[0],
    dup = null;
  for (var i = 0; i < named.length && !dup; i++)
    for (var j = i + 1; j < named.length && !dup; j++) {
      var a = named[i],
        b = named[j];
      if (Math.min(a.k.length, b.k.length) >= 4 && lev(a.k, b.k) <= 2)
        dup = a.v >= b.v ? [b, a] : [a, b];
    }
  setH(
    el,
    "<h2>Ganho por plataforma</h2>" +
      (named.length > 1 && best.d >= 1
        ? '<div class="sub" style="margin-bottom:8px">Rende mais por dia trabalhado: <b>' +
          esc(best.n) +
          "</b> (" +
          fmt(best.m) +
          "/dia)</div>"
        : "") +
      L.map(function (o) {
        return (
          '<div class="plr"><div class="plh"><b>' +
          esc(o.n) +
          '</b><span class="mv">' +
          fmt(o.v) +
          '</span></div><div class="fb"><i style="width:' +
          ((o.v / mx) * 100).toFixed(1) +
          '%;background:var(--gn)"></i></div><div class="sub">' +
          o.q +
          (o.q == 1 ? " lançamento" : " lançamentos") +
          " em " +
          o.d +
          (o.d == 1 ? " dia" : " dias") +
          ' · <span class="mv">' +
          fmt(o.m) +
          "</span> por dia</div></div>"
        );
      }).join("") +
      (dup
        ? '<div class="plm">“' +
          esc(dup[0].n) +
          "” e “" +
          esc(dup[1].n) +
          '” parecem a mesma plataforma. <button class="g" data-hx="plm" data-f="' +
          esc(dup[0].k) +
          '" data-t="' +
          esc(dup[1].n) +
          '">Unificar em ' +
          esc(dup[1].n) +
          "</button></div>"
        : "")
  );
}

/* fatura do cartão */
function fatCycle(c, m) {
  var dv = c.dia || 14,
    cm = c.fech < dv ? m : m - 1,
    fim = new Date(2027, cm - 1, c.fech),
    ini = new Date(2027, cm - 2, c.fech);
  return { a: addD(iso(ini), 1), b: iso(fim) };
}
/* cartão de uma compra: o escolhido, ou o primeiro cartão (padrão) quando não há escolha válida */
function cartaoDe(e) {
  var cs = S.contas.filter(function (x) {
    return x.fech > 0;
  });
  if (
    e.cartao &&
    cs.some(function (x) {
      return x.id == e.cartao;
    })
  )
    return e.cartao;
  return cs.length ? cs[0].id : "";
}
function fatItems(c, m) {
  var y = fatCycle(c, m);
  return S.lanc.filter(function (e) {
    return e.tipo == "gasto" && e.cc && cartaoDe(e) == c.id && e.data >= y.a && e.data <= y.b;
  });
}
function fatSum(c, m) {
  return sm(fatItems(c, m));
}
function fatRender() {
  var el = $("fatc");
  if (!el) return;
  var cs = S.contas.filter(function (c) {
    return c.fech;
  });
  if (!cs.length) {
    setH(el, "");
    el.style.display = "none";
    return;
  }
  var h = "";
  cs.forEach(function (c) {
    for (var m = Math.max(0, mIdx(iso(new Date())) - 1); m < NP; m++) {
      if (!cobra(c, m) || paga(c, m)) continue;
      var L = fatItems(c, m),
        y = fatCycle(c, m);
      h +=
        '<div class="li" style="border:0;padding:4px 0"><div class="d"><b>' +
        esc(c.nome) +
        "</b><small>fecha dia " +
        c.fech +
        " · vence " +
        dmy(iso(vdate(c, m))).slice(0, 5) +
        " · compras de " +
        dmy(y.a).slice(0, 5) +
        " a " +
        dmy(y.b).slice(0, 5) +
        '</small></div><b class="mv">' +
        fmt(sm(L)) +
        "</b></div>" +
        '<div class="sub" style="margin:0 0 6px">' +
        L.length +
        (L.length == 1 ? " compra no cartão" : " compras no cartão") +
        (L.length ? "" : " · valor estimado da conta") +
        "</div>";
      break;
    }
  });
  el.style.display = h ? "" : "none";
  setH(el, h ? '<div class="k">Fatura do cartão</div>' + h : "");
}
function mergeSub(from, to) {
  var bk = [];
  S.lanc.forEach(function (e) {
    if (e.tipo != "ganho" || catN(e.categoria, "ganho") != "Trabalho" || nk(subOf(e)) != from)
      return;
    bk.push(Object.assign({}, e));
    var i = String(e.desc || "").indexOf(" · ");
    put("lanc", Object.assign({}, e, { desc: to + (i >= 0 ? String(e.desc).slice(i) : "") }));
  });
  toastU(bk.length + " lançamentos unificados em " + to, function () {
    bk.forEach(function (e) {
      put("lanc", e);
    });
  });
}

document.addEventListener("click", function (ev) {
  var b = ev.target.closest && ev.target.closest("[data-hx]");
  if (!b) return;
  var a = b.dataset.hx;
  if (a == "fd") fdOpen();
  else if (a == "sc") {
    var o = scList()[+b.dataset.v];
    if (o) repete(o.e, "Atalho:");
  } else if (a == "rmc") {
    var L = rmgList(),
      bk = L.map(function (e) {
        return Object.assign({}, e);
      });
    L.forEach(function (e) {
      put("lanc", Object.assign({}, e, { tipo: "reembolso", categoria: "Reembolso" }));
    });
    toastU(
      L.length + (L.length == 1 ? " reembolso convertido" : " reembolsos convertidos"),
      function () {
        bk.forEach(function (e) {
          put("lanc", e);
        });
      }
    );
  } else if (a == "rmn") {
    try {
      localStorage.setItem("fluxorm", "1");
    } catch (e) {}
    rmgRender();
  } else if (a == "plm") mergeSub(b.dataset.f, b.dataset.t);
});
(function () {
  var cb = $("cft");
  if (cb)
    cb.addEventListener("change", function () {
      $("cfw").style.display = cb.checked ? "" : "none";
    });
})();

/* respostas visuais: lançamento novo, conta paga, meta batida */
function nwApply() {
  var now = Date.now();
  Object.keys(NW).forEach(function (id) {
    if (now - NW[id] > 6000) {
      delete NW[id];
      return;
    }
    var bs = document.querySelectorAll('[data-i="' + id + '"]');
    if (!bs.length) return;
    var ach = false;
    bs.forEach(function (b) {
      var li = b.closest(".li");
      if (li && li.offsetParent && !li.classList.contains("nw")) {
        li.classList.add("nw");
        ach = true;
      }
    });
    if (ach) delete NW[id];
  });
}
function payApply() {
  if (!PAY.t) return;
  if (Date.now() - PAY.t > 6000) {
    PAY.t = 0;
    return;
  }
  var es = [].slice
    .call(document.querySelectorAll(".dy .pd, button.bg[data-a=paga3]"))
    .filter(function (e) {
      return e.offsetParent;
    });
  if (!es.length) return;
  es.forEach(function (e) {
    e.classList.add("pls");
  });
  PAY.t = 0;
}
var HIT = null;
function hitFx() {
  var t = iso(new Date()),
    c = C[idx(t)];
  if (!c) return;
  var s = stat(t, c),
    hit = s.m > 0 && s.g >= s.m,
    el = $("hj");
  if (HIT === false && hit && el) {
    el.classList.remove("hit");
    void el.offsetWidth;
    el.classList.add("hit");
    setTimeout(function () {
      el.classList.remove("hit");
    }, 1800);
  }
  HIT = hit;
}
try {
  var sv = JSON.parse(localStorage.getItem("fluxo") || "null");
  if (sv && typeof sv == "object" && !Array.isArray(sv)) {
    SKEYS.forEach(function (k) {
      S[k] = cleanList(k, sv[k]);
    });
  }
} catch (e) {}
if (!S.cfg) S.cfg = [];
if (!S.orc) S.orc = [];
if (!S.metas) S.metas = [];
if (!S.prefs) S.prefs = [];
if (!S.vals) S.vals = [];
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

/* rótulos acessíveis nos campos sem texto visível */
[
  ["onm", "Categoria do orçamento"],
  ["ft", "Filtrar lançamentos"],
  ["dt", "Data"],
  ["bq", "Buscar lançamentos"],
  ["hd", "Descrição"],
  ["qd", "Descrição"],
  ["ds", "Descrição"],
  ["olm", "Limite mensal"],
  ["mnm", "Nome da meta"],
].forEach(function (a) {
  var e = $(a[0]);
  if (e && !e.getAttribute("aria-label")) e.setAttribute("aria-label", a[1]);
});
function ariaSync() {
  document.querySelectorAll("#tabs button").forEach(function (b) {
    if (b.classList.contains("on")) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  document
    .querySelectorAll("#hts button,#rgs button,#qkt button,#pgt button")
    .forEach(function (b) {
      b.setAttribute("aria-pressed", b.classList.contains("on") ? "true" : "false");
    });
}
setInterval(ariaSync, 700);

/* datas dentro do alcance do app */
["dt", "pgd", "fdd"].forEach(function (i) {
  var e = $(i);
  if (e) {
    e.min = C[0] ? C[0].s : "2026-12-01";
    e.max = C[NP - 1] ? C[NP - 1].e : "2031-12-31";
  }
});
