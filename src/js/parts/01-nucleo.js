var META = 200,
  RES = 40,
  DIA = 0,
  OBJ = 0,
  dsel = null,
  allm = false;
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
  tm = "dark";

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
    reembolso: "reembolso",
    reserva: "guardado na reserva",
    usoreserva: "gasto da reserva",
  },
  gmod = "mes";
var ML = function (i) {
  return i ? MN[(i + 11) % 12] : "Dezembro 2026";
};
/* dinheiro exato: arredonda ao centavo depois de tirar o ruído binário do ponto flutuante */
var r2 = function (x) {
  x = +x;
  if (!isFinite(x)) return x;
  return Math.round(+(x * 100).toPrecision(14)) / 100;
};
var add = function (a, b) {
  return r2((+a || 0) + (+b || 0));
};
/* Como cada loja/plataforma paga (regras por observação do ganho):
   d0 = no mesmo dia · d1 = no dia seguinte · sem = semana de segunda a domingo, paga no dia w da semana seguinte (0 domingo … 6 sábado) · mes = todo mês (dia 1–31).
   O ganho só entra no SALDO na data de pagamento; Resumo e Calendário seguem a data do lançamento.
   Regras ficam em cfg.pp (chave = nome normalizado). cfg.d1 (lista por vírgula) continua valendo como "dia seguinte". */
function ppKey(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}
var _ppC = null,
  _ppP = null,
  _ppD = null,
  _ppR = {},
  _ppM = {};
function ppRules() {
  var c = S.cfg && S.cfg[0];
  if (c !== _ppC || (c && c.pp) !== _ppP || (c && c.d1) !== _ppD) {
    _ppC = c;
    _ppP = c && c.pp;
    _ppD = c && c.d1;
    _ppM = {};
    _ppR = {};
    String((c && c.d1) || "")
      .split(",")
      .forEach(function (t) {
        t = ppKey(t);
        if (t) _ppR[t] = { t: "d1" };
      });
    var pp = (c && c.pp) || {};
    Object.keys(pp).forEach(function (k) {
      _ppR[k] = pp[k];
    });
  }
  return _ppR;
}
function d1Terms() {
  var r = ppRules();
  return Object.keys(r).filter(function (k) {
    return r[k].t == "d1";
  });
}
function ppFind(desc) {
  var d = ppKey(desc);
  if (!d) return null;
  var R = ppRules();
  if (_ppM[d] !== undefined) return _ppM[d];
  var best = null;
  Object.keys(R).forEach(function (k) {
    if (d.indexOf(k) >= 0 && (!best || k.length > best.k.length)) best = { k: k, r: R[k] };
  });
  return (_ppM[d] = best);
}
function diaSeguinte(e) {
  if (e.tipo != "ganho") return false;
  var f = ppFind(e.desc);
  return !!f && f.r.t == "d1";
}
function saldoData(e) {
  if (e.tipo != "ganho") return e.data;
  var f = ppFind(e.desc);
  if (!f || f.r.t == "d0") return e.data;
  var p = String(e.data).split("-"),
    y = +p[0],
    m = +p[1] - 1,
    d = +p[2];
  if (f.r.t == "d1") return iso(new Date(y, m, d + 1));
  if (f.r.t == "sem") {
    /* semana fechada de segunda 00:00 a domingo 23:59; paga no dia escolhido da semana seguinte */
    var fim = (7 - new Date(y, m, d).getDay()) % 7,
      n = f.r.w % 7 || 7;
    return iso(new Date(y, m, d + fim + n));
  }
  if (f.r.t == "mes") {
    var dm = function (yy, mm) {
        return new Date(yy, mm + 1, 0).getDate();
      },
      tg = Math.min(f.r.dia, dm(y, m));
    if (tg > d) return iso(new Date(y, m, tg));
    return iso(new Date(y, m + 1, Math.min(f.r.dia, dm(y, m + 1))));
  }
  return e.data;
}
/* soma uma lista de valores em centavos inteiros */
var sumC = function (a) {
  var c = 0;
  (a || []).forEach(function (x) {
    c += Math.round(+(+x * 100).toPrecision(14)) || 0;
  });
  return c / 100;
};
var sub = function (a) {
  var c = Math.round(+(+a * 100).toPrecision(14)) || 0;
  for (var i = 1; i < arguments.length; i++)
    c -= Math.round(+(+arguments[i] * 100).toPrecision(14)) || 0;
  return c / 100;
};
/* divide em partes e arredonda PARA CIMA ao centavo (nunca sobra falta de centavo) */
var cdiv = function (a, n) {
  if (!(n > 0)) return r2(a);
  var c = Math.round(+(+a * 100).toPrecision(14)) || 0;
  return Math.ceil(+(c / n).toPrecision(12)) / 100;
};
var fmt = function (n) {
  n = r2(n) || 0;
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
  e._t = setTimeout(
    function () {
      e.classList.remove("on");
    },
    Math.max(2600, String(t).length * 70)
  );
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
var ISOR = /^\d{4}-\d{2}-\d{2}$/,
  YMR = /^\d{4}-\d{2}$/,
  TIPOS = ["ganho", "gasto", "reserva", "usoreserva", "reembolso"],
  SKEYS = ["lanc", "contas", "folgas", "pagos", "cfg", "orc", "metas", "prefs", "vals"];
function dataOk(d) {
  if (!ISOR.test(d)) return false;
  var y = +d.slice(0, 4),
    m = +d.slice(5, 7),
    dd = +d.slice(8, 10),
    t = new Date(y, m - 1, dd);
  return y >= 2000 && y <= 2100 && t.getMonth() == m - 1 && t.getDate() == dd;
}
function ymOk(d) {
  return YMR.test(d) && +d.slice(5, 7) >= 1 && +d.slice(5, 7) <= 12;
}
function cleanItem(k, x) {
  if (!x || typeof x != "object" || Array.isArray(x)) return null;
  if (x.id == null || x.id === "" || x.id === "__proto__") return null;
  x = Object.assign({}, x);
  x.id = String(x.id);
  if (!/^[\w.:-]{1,80}$/.test(x.id)) return null;
  var v;
  if (k == "lanc") {
    v = +x.valor;
    if (!isFinite(v) || v <= 0 || v > 1e9 || !dataOk(x.data) || TIPOS.indexOf(x.tipo) < 0)
      return null;
    v = r2(v);
    if (v <= 0) return null;
    if (x.cc != null) x.cc = x.cc === true || x.cc === "true";
    if (x.cartao != null) x.cartao = String(x.cartao).slice(0, 80);
    x.valor = v;
    x.categoria = String(x.categoria == null ? "" : x.categoria);
    x.desc = String(x.desc == null ? "" : x.desc);
  } else if (k == "contas") {
    v = +x.valor;
    if (!isFinite(v) || v <= 0 || v > 1e9 || !x.nome || !ymOk(x.ini)) return null;
    x.valor = r2(v);
    x.fech = Math.min(28, Math.max(0, Math.floor(+x.fech) || 0));
    x.nome = String(x.nome);
    x.n = Math.max(0, Math.floor(+x.n) || 0);
    x.dia = Math.min(31, Math.max(1, Math.floor(+x.dia) || 14));
  } else if (k == "folgas") {
    if (!dataOk(x.data)) return null;
  } else if (k == "pagos") {
    if (x.conta == null || !isFinite(+x.mes)) return null;
    x.mes = +x.mes;
    if (x.v != null) x.v = isFinite(+x.v) ? Math.max(0, r2(x.v)) : 0;
    if (x.data != null && !dataOk(x.data)) x.data = "";
  } else if (k == "vals") {
    if (x.conta == null || !isFinite(+x.mes) || !isFinite(+x.v)) return null;
    x.mes = +x.mes;
    x.v = Math.max(0, r2(x.v));
  } else if (k == "orc") {
    if (!x.categoria || !isFinite(+x.limite)) return null;
    x.categoria = String(x.categoria);
    x.limite = r2(x.limite);
  } else if (k == "metas") {
    if (!x.nome || !isFinite(+x.alvo) || +x.alvo <= 0) return null;
    x.nome = String(x.nome);
    x.alvo = r2(x.alvo);
    x.guardado = isFinite(+x.guardado) ? r2(x.guardado) : 0;
    x.prazo = typeof x.prazo == "string" && ymOk(x.prazo) ? x.prazo : "";
  } else if (k == "cfg") {
    ["piso", "res", "dia", "obj", "si"].forEach(function (f) {
      x[f] = isFinite(+x[f]) ? r2(x[f]) : 0;
    });
    x.d1 = String(x.d1 == null ? "" : x.d1).slice(0, 200);
    var pp = {},
      n = 0;
    if (x.pp && typeof x.pp == "object")
      Object.keys(x.pp).forEach(function (k) {
        var r = x.pp[k];
        if (n >= 60 || !k || k.length > 60 || !r || typeof r != "object") return;
        if (r.t == "d0" || r.t == "d1") pp[k] = { t: r.t };
        else if (r.t == "sem" && isFinite(+r.w) && +r.w >= 0 && +r.w <= 6)
          pp[k] = { t: "sem", w: Math.floor(+r.w) };
        else if (r.t == "mes" && isFinite(+r.dia) && +r.dia >= 1 && +r.dia <= 31)
          pp[k] = { t: "mes", dia: Math.floor(+r.dia) };
        else return;
        n++;
      });
    x.pp = pp;
  }
  return x;
}
function cleanList(k, a) {
  var ids = {},
    out = [];
  (Array.isArray(a) ? a : []).forEach(function (x) {
    var c = cleanItem(k, x);
    if (c && !ids[c.id]) {
      ids[c.id] = 1;
      out.push(c);
    }
  });
  return out;
}
function persist() {
  var d = JSON.stringify(S);
  try {
    localStorage.setItem("fluxo", d);
    if (window.electronAPI && window.electronAPI.saveData) window.electronAPI.saveData(d);
    return true;
  } catch (e) {}
  try {
    localStorage.removeItem("fluxosnap");
    localStorage.setItem("fluxo", d);
    toast("Pouco espaço: apaguei as versões automáticas. Faça um backup em Mais.");
    return true;
  } catch (e2) {}
  toast("Sem espaço para salvar neste aparelho! Baixe um backup em Mais.");
  return false;
}
window.addEventListener("storage", function (ev) {
  if (ev.key != "fluxo" || cols || !ev.newValue) return;
  try {
    var o = JSON.parse(ev.newValue);
    SKEYS.forEach(function (k) {
      S[k] = cleanList(k, o && o[k]);
    });
    render();
  } catch (e) {}
});
var NW = {},
  PAY = { t: 0 };
function put(k, o) {
  if (SKEYS.indexOf(k) >= 0) {
    var cl = cleanItem(k, o);
    if (!cl) {
      toast("Valor ou data inválidos. Confira e tente de novo.");
      return;
    }
    Object.keys(cl).forEach(function (kk) {
      if (typeof cl[kk] == "number" || kk == "cc") o[kk] = cl[kk];
    });
  }
  if (
    k == "lanc" &&
    !S.lanc.some(function (x) {
      return x.id == o.id;
    })
  )
    NW[o.id] = Date.now();
  if (
    k == "pagos" &&
    !S.pagos.some(function (x) {
      return x.id == o.id;
    })
  )
    PAY.t = Date.now();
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
    t = iso(new Date()),
    s0 = iso(s),
    e0 = iso(e),
    fs = "";
  /* ritmo: só conta os dias de trabalho a partir do primeiro lançamento do mês (quem começou
     a anotar no meio do mês não deve ver a média puxada para baixo por dias sem registro) */
  S.lanc.forEach(function (x) {
    if (x.data >= s0 && x.data <= e0 && (!fs || x.data < fs)) fs = x.data;
  });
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
      if (k <= t && (!fs || k >= fs)) el++;
    }
  }
  var b = S.contas.filter(function (c) {
    return cobra(c, m);
  });
  var tot = b.reduce(function (a, c) {
      return r2(a + vm(c, m));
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
function cashX(e) {
  return e.tipo == "reembolso" ? -e.valor : e.cc ? 0 : e.valor;
}
function addS(r, e) {
  if (e.tipo == "reembolso") {
    r.reembolso = add(r.reembolso, e.valor);
    r.gasto = add(r.gasto, -e.valor);
  } else if (e.tipo == "gasto" && e.cc) r.cartao = add(r.cartao, e.valor);
  else r[e.tipo] = add(r[e.tipo], e.valor);
}
function sums(i) {
  var r = { ganho: 0, gasto: 0, reserva: 0, usoreserva: 0, reembolso: 0, cartao: 0 };
  S.lanc.forEach(function (e) {
    if (idx(e.data) == i) addS(r, e);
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
  var g0 = (S.cfg && S.cfg[0]) || { piso: 200, res: 240, dia: 0, obj: 0, si: 0 };
  META = g0.piso;
  RES = g0.res / 6;
  DIA = g0.dia || 0;
  OBJ = g0.obj || 0;
  SI = g0.si || 0;
  FD = !!g0.fd;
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
    vp =
      pg.reduce(function (a, b) {
        return r2(a + vm(b, sel));
      }, 0) +
      c.b.reduce(function (a, b) {
        return r2(a + (paga(b, sel) ? 0 : pgPart(b, sel)));
      }, 0),
    saldo = sub(r.ganho, r.gasto, c.tot, r.reserva);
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
  for (var j = 0; j < NP; j++) rt = add(rt, sub(sums(j).reserva, sums(j).usoreserva));
  $("cards").innerHTML =
    card("Ganhos", fmt(r.ganho), "gn") +
    card("Gastos", fmt(r.gasto), "rd", gSub(r)) +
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
    var df = sub(r.ganho, r2(c.el * c.md)),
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
  var pv = sel > 0 ? sums(sel - 1) : null;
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
          inPer(e) &&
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
      s = sub(q.ganho, q.gasto, k.tot, q.reserva),
      nul = i > cI && !(q.ganho || q.gasto || q.reserva);
    [k.meta, q.ganho, q.gasto, k.tot, q.reserva, nul ? 0 : s].forEach(function (v, j) {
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
  var cnt = {},
    pdn = {};
  S.pagos.forEach(function (p) {
    var pc = find("contas", p.conta);
    if (p.data && pc && cobra(pc, p.mes)) pdn[p.data] = (pdn[p.data] || 0) + 1;
  });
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
      vv = add(vv, vm(c, mm));
      if (!paga(c, mm)) ap = false;
    });
    ch +=
      '<div class="dy c' +
      qq.cl +
      (kk == t ? " today" : "") +
      '" data-a="dia" role="button" tabindex="0" aria-label="Dia ' +
      d2.getDate() +
      '" data-i="' +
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
      (pdn[kk] ? '<span class="pd" title="Conta paga neste dia">✅</span>' : "") +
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
  var sm = sums(sel),
    sd = sub(sm.ganho, sm.gasto, cc.tot, sm.reserva);
  $("calsm").innerHTML =
    '<div><span class="k">Ganhos</span><b class="gn">' +
    fmt(sm.ganho) +
    '</b></div><div><span class="k">Gastos</span><b class="rd">' +
    fmt(sm.gasto) +
    '</b></div><div><span class="k">Contas</span><b>' +
    fmt(cc.tot) +
    '</b></div><div><span class="k">Saldo do período</span><b class="' +
    (sd < 0 ? "rd" : "gn") +
    '">' +
    fmt(sd) +
    "</b></div>";
  $("calinfo").textContent =
    "Meta " +
    fmt(cc.md) +
    "/dia · " +
    (cnt.g || 0) +
    " cumpridas, " +
    (cnt.b || 0) +
    " extras, " +
    (cnt.y || 0) +
    " parciais, " +
    (cnt.r || 0) +
    " não cumpridas";
  if (typeof ppList == "function") ppList();
  if (!document.activeElement || !document.activeElement.matches("#gm,#gr,#gd,#go,#gd1")) {
    $("gm").value = META;
    $("gr").value = r2(RES * 6);
    $("gd").value = DIA;
    $("go").value = OBJ;
    $("gd1").value = (S.cfg && S.cfg[0] && S.cfg[0].d1) || "";
    $("gfd").checked = FD;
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
  hdsR();
  var h0 = new Date();
  h0 = new Date(h0.getFullYear(), h0.getMonth(), h0.getDate());
  var tg = 0,
    tx = 0,
    tr = 0,
    tu = 0,
    tp = 0,
    up = [];
  var hk0 = iso(new Date());
  S.lanc.forEach(function (e) {
    if (saldoData(e) > hk0) return;
    if (e.tipo == "ganho") tg = add(tg, e.valor);
    else if (e.tipo == "gasto" || e.tipo == "reembolso") tx = add(tx, cashX(e));
    else if (e.tipo == "reserva") tr = add(tr, e.valor);
    else tu = add(tu, e.valor);
  });
  for (var mj = 0; mj < NP; mj++)
    S.contas.forEach(function (cb) {
      if (cobra(cb, mj)) {
        if (!paga(cb, mj)) {
          var pq = pgPart(cb, mj);
          up.push({
            id: cb.id,
            m: mj,
            n: cb.nome,
            v: Math.max(0, sub(vm(cb, mj), pq)),
            d: vdate(cb, mj),
          });
        }
      }
    });
  up.sort(function (a, b) {
    return a.d - b.d;
  });
  tp = paidTotal();
  var disp = add(sub(tg, tx, tr, tp), SI),
    acc = 0,
    ph = "";
  var u = up[0],
    pxh = "";
  if (!u) {
    pxh = '<h2>Próxima conta</h2><div class="em">Nenhuma conta em aberto.</div>';
  } else {
    var PL = planCon(up, disp, h0),
      fa = PL.fa,
      dn = Math.round((u.d - h0) / 864e5),
      di = PL.best.di;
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
          ? "Faça <b>" +
            fmt(PL.best.pd) +
            " por dia</b> " +
            (PL.L.length > 1
              ? "até " + dmy(iso(PL.best.o.d)).slice(0, 5) + " para pagar as duas contas em dia."
              : "até lá.")
          : '<b class="rd">Falta ' + fmt(PL.best.pd) + " hoje.</b>") +
      planHtml(PL) +
      '</div><div class="sub" style="margin-top:6px">Saldo disponível: <b class="' +
      (disp < 0 ? "rd" : "") +
      '">' +
      fmt(disp) +
      "</b> (ganhos − gastos − reserva − contas pagas" +
      (SI ? " + saldo inicial" : "") +
      ")</div>" +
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
      cvt = add(cvt, vm(c, mC));
      if (!c.n) cvr = add(cvr, vm(c, mC));
    });
    $("cvd").innerHTML =
      '<div class="hs" style="grid-template-columns:' +
      (cvt == cvr ? "1fr" : "1fr 1fr") +
      '"><div><span class="k">Custo de vida (' +
      MN[(mC + 11) % 12] +
      ")</span><b>" +
      fmt(cvt) +
      "</b></div>" +
      (cvt == cvr
        ? ""
        : '<div><span class="k">Fixas recorrentes</span><b>' + fmt(cvr) + "</b></div>") +
      "</div>";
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
    ac2 = add(ac2, x.v);
    if (r2(ac2) <= disp && ok2.length < 3) ok2.push(x);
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
          if (e.tipo == "ganho") ag = add(ag, e.valor);
          else if (e.tipo == "gasto" || e.tipo == "reembolso") ax = add(ax, cashX(e));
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
      rr = add(rr, sub(q0.reserva, q0.usoreserva));
    }
    for (var z2 = W0; z2 < W0 + WN; z2++) {
      var q2 = sums(z2);
      rr = add(rr, sub(q2.reserva, q2.usoreserva));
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
      if (e.tipo == "ganho") wg = add(wg, e.valor);
      else if (e.tipo == "reserva") wr = add(wr, e.valor);
    }
  });
  var yd = new Date(h0);
  yd.setDate(yd.getDate() - 1);
  var yk = iso(yd),
    yg = 0,
    yx = 0;
  S.lanc.forEach(function (e) {
    if (e.data == yk) {
      if (e.tipo == "ganho") yg = add(yg, e.valor);
      else if (e.tipo == "gasto" || e.tipo == "reembolso") yx = add(yx, cashX(e));
    }
  });
  $("sem").style.display = "";
  $("sem").textContent = "Ontem: ganhou " + fmt(yg) + " · gastou " + fmt(yx);
  var lc = null;
  try {
    lc = JSON.parse(localStorage.getItem("fluxo") || "null");
  } catch (e) {}
  $("mg").style.display =
    cols &&
    lc &&
    ["lanc", "folgas", "pagos"].some(function (k) {
      return (Array.isArray(lc[k]) ? lc[k] : []).some(function (o) {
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
    res = sub(r.ganho, r.gasto, c.tot, r.reserva),
    be = c.w ? c.tot / c.w : 0,
    rt = c.el > 0 ? r.ganho / c.el : 0,
    cob = c.tot ? (Math.max(0, sub(r.ganho, r.gasto, r.reserva)) / c.tot) * 100 : 100,
    pq = r.ganho ? Math.min(100, (r.reserva / r.ganho) * 100) : 0;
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
        c.tot
          ? fmt(Math.max(0, sub(r.ganho, r.gasto, r.reserva))) + " livres de " + fmt(c.tot)
          : "sem contas no período"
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
