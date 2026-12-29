/* ARQUIVO GERADO por scripts/bundle.js a partir de src/js/parts/*.js. Edite os arquivos de parts e rode: npm run bundle */
/* ---- parts/01-nucleo.js ---- */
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

/* ---- parts/02-analise-alertas.js ---- */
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

/* ---- parts/03-versoes-animacoes.js ---- */
/* ===== Versões automáticas dos dados (rede de segurança) ===== */
var SNK = "fluxosnap",
  SNKEYS = ["lanc", "contas", "folgas", "pagos", "orc", "metas", "cfg", "vals"];
function snapRead() {
  try {
    var r = JSON.parse(localStorage.getItem(SNK) || "[]");
    return Array.isArray(r)
      ? r.filter(function (x) {
          return x && typeof x.d == "string";
        })
      : [];
  } catch (e) {
    return [];
  }
}
function snapTake(force) {
  try {
    var o = {};
    SNKEYS.forEach(function (k) {
      o[k] = S[k] || [];
    });
    if (!o.lanc.length && !o.contas.length) return;
    var d = JSON.stringify(o),
      l = snapRead(),
      u = l[0];
    if (u && u.d == d) return;
    if (!force && u && Date.now() - u.t < 4 * 36e5) return;
    l.unshift({ t: Date.now(), d: d });
    l = l.slice(0, 8);
    while (l.length) {
      try {
        localStorage.setItem(SNK, JSON.stringify(l));
        break;
      } catch (e) {
        l.pop();
      }
    }
    snapUI();
  } catch (e) {}
}
function snapUI() {
  var el = $("snl");
  if (!el) return;
  var l = snapRead();
  el.innerHTML = l.length
    ? l
        .map(function (s, i) {
          var o = {};
          try {
            o = JSON.parse(s.d);
          } catch (e) {}
          var dt = new Date(s.t);
          return (
            '<div class="li"><div class="d">' +
            dmy(iso(dt)) +
            " às " +
            ("0" + dt.getHours()).slice(-2) +
            ":" +
            ("0" + dt.getMinutes()).slice(-2) +
            "<small>" +
            (o.lanc || []).length +
            " lançamentos · " +
            (o.contas || []).length +
            ' contas</small></div><button class="g sm" data-x="snr" data-i="' +
            i +
            '">Restaurar</button></div>'
          );
        })
        .join("")
    : "<small>Ainda não há versões. A primeira é guardada sozinha em instantes.</small>";
}
function snapRestore(i) {
  var s = snapRead()[i];
  if (!s) return;
  var o;
  try {
    o = JSON.parse(s.d);
  } catch (e) {
    return;
  }
  snapTake(true);
  SNKEYS.forEach(function (k) {
    var ids = {};
    (o[k] || []).forEach(function (x) {
      if (x && x.id) {
        ids[x.id] = 1;
        put(k, x);
      }
    });
    (S[k] || []).slice().forEach(function (x) {
      if (x && x.id && !ids[x.id]) rem(k, x.id);
    });
  });
  toast("Versão restaurada. O que havia antes ficou guardado em Versões automáticas.");
}
setTimeout(function () {
  snapTake(false);
  snapUI();
}, 6000);
setInterval(function () {
  snapTake(false);
}, 600000);
document.addEventListener("visibilitychange", function () {
  if (document.hidden) snapTake(false);
});
if ($("d-bk"))
  $("d-bk").addEventListener("toggle", function () {
    snapUI();
  });

/* ===== Animações: liga/desliga ===== */
function animApply() {
  document.documentElement.classList.toggle("noanim", !!ANOFF);
  if ($("anm")) $("anm").checked = !ANOFF;
}
animApply();
if ($("anm"))
  $("anm").addEventListener("change", function () {
    ANOFF = !this.checked;
    try {
      localStorage.setItem("fluxoan", ANOFF ? "0" : "1");
    } catch (e) {}
    animApply();
    toast(ANOFF ? "Animações desligadas" : "Animações ligadas");
    render();
  });

/* ---- parts/04-folhas-e-dia.js ---- */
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

/* ---- parts/05-contas.js ---- */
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
      return {
        c: c,
        m: m,
        d: vdate(c, m),
        ok: paga(c, m),
        v: vm(c, m),
        aj: hasV(c, m),
        pp: paga(c, m) ? 0 : pgPart(c, m),
      };
    })
    .sort(function (a, b) {
      return a.d - b.d || String(a.c.nome).localeCompare(String(b.c.nome));
    });
}
var FD = false,
  SI = 0,
  ANOFF = false,
  RMQ = window.matchMedia("(prefers-reduced-motion:reduce)");
try {
  ANOFF = localStorage.getItem("fluxoan") == "0";
} catch (e) {}
animApply();
function motionOff() {
  return ANOFF || (RMQ && RMQ.matches);
}
function sumV(a) {
  return a.reduce(function (t, o) {
    return r2(t + o.v);
  }, 0);
}
function sumR(a) {
  return a.reduce(function (t, o) {
    return r2(t + (o.ok ? o.v : Math.max(0, sub(o.v, o.pp || 0))));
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
/* todas as contas vencidas e não pagas, de qualquer mês anterior até hoje */
function lateAll(t0) {
  var r = [];
  for (var m = 0; m <= Math.min(NP - 1, curI() + 1); m++)
    dueM(m).forEach(function (o) {
      if (!o.ok && dst(o, t0).n < 0) r.push(o);
    });
  return r.sort(function (a, b) {
    return a.d - b.d || String(a.c.nome).localeCompare(String(b.c.nome));
  });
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
    (o.ok ? "Paga ✓" + payTxt(c, o.m) : s.t) +
    (!o.ok && c.vr && !o.aj ? " · valor estimado" : o.aj ? " · valor ajustado" : "") +
    (!o.ok && o.pp > 0
      ? " · parcial: pago " + fmt(o.pp) + ", faltam " + fmt(Math.max(0, sub(o.v, o.pp)))
      : "") +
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
        '">' +
        (o.pp > 0 ? "Pagar o resto" : "Pagar") +
        "</button>" +
        (o.pp > 0
          ? '<button class="g sm" data-x="cundo" data-i="' +
            c.id +
            '" data-m="' +
            o.m +
            '">Desfazer</button>'
          : "")) +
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
        fmt(sumR(arr)) +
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
    pg =
      sumV(pgL) +
      L.reduce(function (t, o) {
        return r2(t + (o.ok ? 0 : o.pp || 0));
      }, 0),
    fal = sub(tot, pg),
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
        pk =
          sumV(okk) +
          Lk.reduce(function (a, o) {
            return r2(a + (o.ok ? 0 : Math.min(o.v, o.pp || 0)));
          }, 0);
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
              for (var q = ws; q < ws + winN(ws); q++)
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
    var late = lateAll(t0),
      open = L.filter(function (o) {
        return !o.ok && dst(o, t0).n >= 0;
      });
    ls = L.length
      ? cgrp("Atrasadas", late, t0, "late") +
        cgrp("A pagar", open, t0, "") +
        cgrp("Pagas", pgL, t0, "paid")
      : cgrp("Atrasadas", late, t0, "late") +
        '<div class="c emp"><div class="ei">' +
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
  var v = num($("cv").value) || 0,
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
  $("cft").checked = !!k.fech;
  $("cfz").value = k.fech || 16;
  $("cfw").style.display = k.fech ? "" : "none";
  $("ch").textContent = "Editar conta";
  $("cs").textContent = "Salvar alterações";
  cui(k.dia || 14, k.ini, k.n || 0);
  shOpen("cfc");
}
cinit();
$("cf").onsubmit = function (ev) {
  ev.preventDefault();
  var nm = $("cnm").value.trim(),
    v = num($("cv").value),
    pr = document.querySelector("input[name=cdu]:checked").value == "p",
    n = pr ? Math.max(2, parseInt($("cp").value) || 0) : 0;
  if (!nm || !(v > 0)) return;
  var old0 = ced && find("contas", ced);
  if (old0 && v != old0.valor && !old0.fech)
    for (var mq = 0; mq < NP; mq++)
      if (cobra(old0, mq) && !hasV(old0, mq) && (paga(old0, mq) || pgPart(old0, mq) > 0))
        put("vals", { id: old0.id + "_" + mq, conta: old0.id, mes: mq, v: old0.valor });
  put("contas", {
    id: ced || "c" + nid(),
    nome: nm,
    valor: v,
    n: n,
    ini: $("ci").value,
    dia: +$("cd").value || 14,
    vr: $("cvr").checked,
    fech: $("cft").checked ? Math.max(1, Math.min(28, +$("cfz").value || 16)) : 0,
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
    payFlow(cc0, mm0);
    return;
  }
  if (a == "snr") {
    snapRestore(+i);
    return;
  }
  if (a == "pgm") {
    pmode(b.dataset.v);
    return;
  }
  if (a == "cundo") {
    pgUndo(find("contas", i), +b.dataset.m);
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

/* ---- parts/06-periodo-e-lancamento.js ---- */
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
  var n = parseFloat(s);
  return isFinite(n) ? r2(n) : n;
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
  if (c.fech) {
    var f = fatSum(c, m);
    if (f > 0) return f;
  }
  return c.valor;
}

/* valor real de uma conta em um mês */
function vopen(c, m, pay) {
  vctx = { id: c.id, m: m };
  $("vlh").textContent = c.nome;
  $("vls").textContent = mlab(m) + " · vence dia " + vdate(c, m).getDate();
  $("vlv").value = vm(c, m);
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
  var vm0 = vctx.m;
  toast("Valor do mês salvo");
  vctx = null;
  shClose();
  if (pg)
    setTimeout(function () {
      popen(c, vm0);
    }, 260);
};

/* pagamento: pergunta o dia e se é inteiro ou parcial */
var pctx = null,
  pmd = "i";
/* dinheiro que realmente saiu pelas contas pagas (inclui pagamentos de meses em que a conta já não cobra) */
function paidTotal() {
  var t = 0;
  S.pagos.forEach(function (p) {
    if (p.v != null && isFinite(+p.v)) t = add(t, p.v);
    else if (!p.parcial) {
      var c = find("contas", p.conta);
      if (c) t = add(t, Math.max(0, sub(vm(c, p.mes), pgPart(c, p.mes))));
    }
  });
  return t;
}
function pgPart(c, m) {
  var t = 0;
  S.pagos.forEach(function (p) {
    if (p.conta == c.id && p.mes == m && p.parcial) t = add(t, p.v);
  });
  return t;
}
function pgRest(c, m) {
  return Math.max(0, sub(vm(c, m), pgPart(c, m)));
}
function pgUndo(c, m) {
  if (!c) return;
  var l = S.pagos
    .filter(function (p) {
      return p.conta == c.id && p.mes == m;
    })
    .map(function (p) {
      return Object.assign({}, p);
    });
  l.forEach(function (p) {
    rem("pagos", p.id);
  });
  toastU("Pagamento desfeito", function () {
    l.forEach(function (p) {
      put("pagos", p);
    });
  });
}
function pgInfo() {
  if (!pctx) return;
  var c = find("contas", pctx.id);
  if (!c) return;
  var rest = pgRest(c, pctx.m),
    t = "";
  if (pmd == "i") t = "Quita a conta: " + fmt(rest);
  else {
    var v = num($("pgv").value);
    t =
      v > 0 && v < rest
        ? "Depois deste pagamento faltam " + fmt(sub(rest, v))
        : v >= rest && v > 0
          ? "Esse valor quita a conta"
          : "Falta pagar " + fmt(rest);
  }
  $("pgf").textContent = t;
}
function pmode(v) {
  pmd = v;
  document.querySelectorAll("#pgt button").forEach(function (b) {
    b.classList.toggle("on", b.dataset.v == v);
  });
  $("pgw").style.display = v == "p" ? "" : "none";
  $("pgb").textContent = v == "p" ? "Registrar pagamento parcial" : "Confirmar pagamento";
  pgInfo();
  if (v == "p")
    setTimeout(function () {
      try {
        $("pgv").focus();
      } catch (e) {}
    }, 60);
}
function payFlow(c, m) {
  if (c && c.vr && !hasV(c, m)) vopen(c, m, true);
  else popen(c, m);
}
function popen(c, m) {
  if (!c) return;
  pctx = { id: c.id, m: m };
  var pp = pgPart(c, m);
  $("pgh").textContent = c.nome;
  $("pgs").textContent =
    mlab(m) +
    " · vence dia " +
    vdate(c, m).getDate() +
    " · " +
    (pp > 0 ? "já pago " + fmt(pp) + " · faltam " + fmt(pgRest(c, m)) : "total " + fmt(vm(c, m)));
  $("pgv").value = "";
  $("pgd").value = iso(new Date());
  pmode("i");
  shOpen("pgc");
}
$("pgv").addEventListener("input", function () {
  setTimeout(pgInfo, 0);
});
$("pgc").onsubmit = function (ev) {
  ev.preventDefault();
  if (!pctx) return;
  var c = find("contas", pctx.id),
    m = pctx.m,
    d = $("pgd").value;
  if (!c) return;
  if (!d) {
    $("pgd").focus();
    return;
  }
  var rest = pgRest(c, m),
    full = pmd == "i";
  if (!full) {
    var v = r2(num($("pgv").value));
    if (!(v > 0)) {
      $("pgv").focus();
      return;
    }
    if (v >= rest) full = true;
    else {
      put("pagos", {
        id: c.id + "_" + m + "_p" + Date.now().toString(36),
        conta: c.id,
        mes: m,
        data: d,
        v: v,
        parcial: true,
      });
      toast("Pagamento parcial registrado · faltam " + fmt(sub(rest, v)));
      pctx = null;
      shClose();
      return;
    }
  }
  put("pagos", { id: c.id + "_" + m, conta: c.id, mes: m, data: d, v: rest });
  toast("Conta paga em " + dmy(d).slice(0, 5));
  pctx = null;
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
    o.t = add(o.t, e.valor);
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

/* ---- parts/07-desfazer-relatorio.js ---- */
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

/* ---- parts/08-categorias.js ---- */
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
    return {
      c: t || (tp == "usoreserva" ? "Da reserva" : tp == "reembolso" ? "Reembolso" : "Reserva"),
      d: desc,
    };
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
    o.v = add(o.v, e.valor);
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
    return e.tipo == tp && inPer(e);
  });
  if (!L.length) return '<div class="em">Sem lançamentos neste período.</div>';
  var tot = L.reduce(function (a, e) {
    return r2(a + e.valor);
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
    o.v = add(o.v, e.valor);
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

/* ---- parts/09-conta-proxima.js ---- */
/* ===== v8: Contas — destaque da conta mais próxima, com avanço e meta por dia ===== */
/* Plano das contas em aberto: considera as DUAS próximas contas (as atrasadas vêm primeiro) e calcula
   quanto fazer por dia para pagar CADA uma em dia. Ao pagar uma, ela sai e a seguinte entra na janela. */
function planCon(up, disp, h0) {
  if (!up.length) return null;
  var L = up.slice(0, 2),
    cum = 0,
    best = null,
    steps = [];
  L.forEach(function (o) {
    cum = add(cum, o.v);
    var fa = Math.max(0, sub(cum, disp)),
      di = ddays(h0, o.d),
      pd = fa <= 0 ? 0 : di > 0 ? cdiv(fa, di) : fa,
      s = { o: o, cum: cum, fa: fa, di: di, pd: pd };
    steps.push(s);
    if (!best || pd > best.pd) best = s;
  });
  return {
    L: L,
    steps: steps,
    total: cum,
    fa: Math.max(0, sub(cum, disp)),
    best: best,
    last: steps[steps.length - 1],
  };
}
function planHtml(P) {
  if (!P || P.steps.length < 2) return "";
  return (
    '<div class="cpl"><div class="cplh">As duas próximas contas · total ' +
    fmt(P.total) +
    "</div>" +
    P.steps
      .map(function (s) {
        return (
          '<div class="cpr"><span>' +
          esc(s.o.n) +
          " <small>" +
          dmy(iso(s.o.d)).slice(0, 5) +
          "</small></span><b>" +
          fmt(s.o.v) +
          '</b><em class="' +
          (s.fa <= 0 ? "gn" : "") +
          '">' +
          (s.fa <= 0
            ? "garantida com o que você já tem"
            : "até aqui falta " +
              fmt(s.fa) +
              (s.di > 0 ? " · " + fmt(s.pd) + " por dia" : " · hoje")) +
          "</em></div>"
        );
      })
      .join("") +
    "</div>"
  );
}
function conNext() {
  var h0 = t0d(),
    tg = 0,
    tx = 0,
    tr = 0,
    tp = 0,
    up = [];
  var hk0 = iso(new Date());
  S.lanc.forEach(function (e) {
    if (saldoData(e) > hk0) return;
    if (e.tipo == "ganho") tg = add(tg, e.valor);
    else if (e.tipo == "gasto" || e.tipo == "reembolso") tx = add(tx, cashX(e));
    else if (e.tipo == "reserva") tr = add(tr, e.valor);
  });
  for (var m = 0; m < NP; m++)
    S.contas.forEach(function (c) {
      if (cobra(c, m)) {
        if (!paga(c, m)) {
          var pq2 = pgPart(c, m);
          up.push({
            id: c.id,
            m: m,
            n: c.nome,
            v: Math.max(0, sub(vm(c, m), pq2)),
            d: vdate(c, m),
          });
        }
      }
    });
  tp = paidTotal();
  up.sort(function (a, b) {
    return a.d - b.d;
  });
  var dsp = add(sub(tg, tx, tr, tp), SI);
  return { u: up[0], more: up.length - 1, disp: dsp, h0: h0, P: planCon(up, dsp, h0) };
}
function sldRender() {}
function conHero() {
  sldRender();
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
  var P = x.P,
    dn = Math.round((u.d - x.h0) / 864e5),
    fa = P.fa,
    pc = P.total > 0 ? Math.max(0, Math.min(1, x.disp / P.total)) : 1,
    di = P.best.di,
    pdia = P.best.pd,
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
      ? '<b class="gn">Você já tem o valor ' +
        (P.L.length > 1
          ? "das duas próximas contas"
          : "desta conta") +
        ".</b> Pague antes do vencimento."
      : di > 0
        ? 'Faça <b class="mv">' +
          fmt(pdia) +
          " por dia</b> " +
          (di == 1 ? "em 1 dia" : "nos próximos " + di + " dias") +
          " para pagar " +
          (P.L.length > 1 ? "as duas contas em dia" : "a conta em dia") +
          "."
        : '<b class="rd">Falta <span class="mv">' +
          fmt(pdia) +
          "</span> hoje</b> para pagar em dia.";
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
      (ok ? "—" : fmt(pdia)) +
      "</b></div></div>" +
      '<div class="chm">' +
      msg +
      "</div>" +
      planHtml(P)
  );
}

/* ---- parts/10-tema-moedas.js ---- */
/* ===== v9: tema com moedas e notas caindo; contadores e gráficos animados ===== */
var NB = String.fromCharCode(160),
  themeBusy = false;
function themeToggle() {
  if (themeBusy) return;
  var next = tm == "dark" ? "light" : "dark";
  coinSwap(next);
}

/* ---- parts/11-numeros-graficos.js ---- */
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
    pages: {},
    quiet: false,
    snap: null,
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
  var a = (r.from || 0) + (r.v - (r.from || 0)) * x;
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
      if (r.tn.parentNode) {
        r.tn.parentNode.style.fill = "";
        r.tn.parentNode.style.visibility = "";
      }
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
    var p = (now - r.t0) / (r.dur || 2700);
    if (p <= 0) {
      live++;
      return;
    }
    if (!r.vis) {
      r.vis = 1;
      var ve = r.el || (r.tn && r.tn.parentNode);
      if (ve) ve.style.visibility = "";
    }
    if (p >= 1) {
      r.done = true;
      if (r.el) {
        r.el.textContent = r.fin;
        r.el.style.visibility = "";
        r.el.classList.remove("fxneg");
      } else if (r.tn) {
        r.tn.nodeValue = r.fin;
        if (r.tn.parentNode) {
          r.tn.parentNode.style.fill = "";
          r.tn.parentNode.style.visibility = "";
        }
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
  if (
    !live &&
    !FX.chart.some(function (e) {
      return e.style.animationPlayState == "paused";
    })
  )
    document.documentElement.classList.add("fxq");
}
function fxOpen() {
  FX.played = {};
  FX.cplayed = {};
  FX.sess = true;
  var pk = tab + (dopen ? "*" : ""),
    first = !FX.pages[pk];
  FX.pages[pk] = 1;
  FX.quiet = !first;
  document.documentElement.classList.toggle("fxq", !first);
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
  else document.documentElement.classList.add("fxq");
}
function fxScan() {
  fxClear();
  if (motionOff() || !FX.ready || FX.quiet) return;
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
      p.style.visibility = "hidden";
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
      sp.textContent = r.fin;
      sp.style.visibility = "hidden";
      r.last = null;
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
      if (FX.cplayed[e._ck]) {
        e.style.animation = "none";
        return;
      }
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
if (!motionOff()) {
  document.documentElement.classList.add("fxwait");
  setTimeout(fxReady, 3500);
} else FX.ready = true;

/* números que mudam: animam do valor antigo para o novo */
var FXDI = [
  "cards",
  "kpi",
  "lcr",
  "hjt",
  "conhero",
  "consum",
  "prox",
  "pt",
  "rit",
  "saude",
  "orcv",
  "insg",
  "metv",
  "rsv",
  "vis",
  "plt",
  "fatc",
  "calinfo",
  "central",
  "pode",
  "dayv",
];
function fxWalk(fn) {
  FXDI.forEach(function (id) {
    var el = $(id);
    if (!el || !el.offsetParent) return;
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null),
      n,
      list = [];
    while ((n = w.nextNode())) {
      var p = n.parentNode;
      if (!p || p.nodeType != 1 || !/\d/.test(n.nodeValue)) continue;
      if (p.closest("script,style,textarea,input,select,option,[data-nofx]")) continue;
      if (p.namespaceURI == "http://www.w3.org/2000/svg") continue;
      var live = p.classList.contains("fxn") && p._fx;
      if (!live && p.closest(".fxn")) continue;
      list.push({ n: n, live: live, t: live ? p._fx.fin : n.nodeValue });
    }
    var ord = 0;
    list.forEach(function (it) {
      RXM.lastIndex = 0;
      var m,
        hits = [];
      while ((m = RXM.exec(it.t))) {
        if (!m[0]) break;
        hits.push({ m: m, i: m.index });
      }
      fn(
        id,
        it.n,
        hits,
        function () {
          return ord++;
        },
        it.live
      );
    });
  });
}
function fxVal(r) {
  return r.neg ? -r.v : r.v;
}
function fxTok() {
  var o = {};
  fxWalk(function (id, tn, hits, nx) {
    hits.forEach(function (h) {
      var r = fxMk(h.m, false);
      o[id + "#" + nx()] = { k: r.k, v: fxVal(r) };
    });
  });
  return o;
}
function fxDiff() {
  var old = FX.snap;
  FX.snap = null;
  if (!old || motionOff() || !FX.ready) return;
  FX.recs = FX.recs.filter(function (r) {
    return !r.done;
  });
  var now = performance.now(),
    any = false;
  fxWalk(function (id, tn, hits, nx, live) {
    var plan = hits.map(function (h) {
      var r = fxMk(h.m, false),
        o = old[id + "#" + nx()],
        nv = fxVal(r);
      if (live || !o || o.k != r.k || r.k == "i" || Math.abs(nv - o.v) < 0.005) return null;
      if (r.k == "m" && nv < 0 != o.v < 0 && o.v !== 0 && nv !== 0) return null;
      if (r.k == "p" && Math.abs(nv - o.v) < 1) return null;
      r.from = Math.abs(o.v);
      return r;
    });
    if (!plan.some(Boolean)) return;
    var t = tn.nodeValue,
      frag = document.createDocumentFragment(),
      set = { orig: tn, nodes: [], left: 0, gone: false },
      last = 0;
    hits.forEach(function (h, i) {
      if (h.i > last) frag.appendChild(document.createTextNode(t.slice(last, h.i)));
      last = h.i + h.m[0].length;
      var r = plan[i];
      if (!r) {
        frag.appendChild(document.createTextNode(h.m[0]));
        return;
      }
      var sp = document.createElement("span");
      sp.className = "fxn";
      var z = fxTxt(r, 0);
      sp.textContent = z[0];
      r.el = sp;
      r.set = set;
      r.go = true;
      r.vis = 1;
      r.dur = 900;
      r.t0 = now;
      r.last = z[0];
      r.lneg = false;
      set.left++;
      frag.appendChild(sp);
      FX.recs.push(r);
      any = true;
    });
    if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
    set.nodes = [].slice.call(frag.childNodes);
    tn.parentNode.replaceChild(frag, tn);
    FX.sets.push(set);
  });
  if (any && !FX.raf) FX.raf = requestAnimationFrame(fxStep);
}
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
  var snap = FX.ready && FX.sess && !motionOff() ? fxTok() : null;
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
    rgRender,
    lcrRender,
    rmgRender,
    pltRender,
    fatRender,
    scRender,
    nwApply,
    payApply,
    hitFx,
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
    FX.snap = snap;
    fxDiff();
  }
};
/* dias corridos de hoje até a véspera do vencimento (hoje conta; o dia do vencimento não) */
function ddays(a, due) {
  var b = new Date(due.getFullYear(), due.getMonth(), due.getDate()),
    n = Math.max(0, Math.round((b - a) / 864e5));
  if (!FD || !n) return n;
  var w = 0;
  for (var i = 0; i < n; i++) {
    var d = new Date(a.getFullYear(), a.getMonth(), a.getDate() + i, 12),
      k = iso(d);
    if (
      d.getDay() != 1 &&
      !S.folgas.some(function (f) {
        return f.id == k;
      })
    )
      w++;
  }
  return Math.max(1, w);
}
function vdate(b, m) {
  return new Date(2027, m - 1, Math.min(b.dia || 14, new Date(2027, m, 0).getDate()));
}
function kf(v) {
  var a = Math.round(Math.abs(v));
  return a >= 1000
    ? (v < 0 ? "-" : "") + (a / 1000).toFixed(1).replace(".", ",") + "k"
    : String(Math.round(v));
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
      if (e.tipo == "ganho") g = add(g, e.valor);
      else if (e.tipo == "gasto" || e.tipo == "reembolso") x = add(x, cashX(e));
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
    esc(e.desc || e.categoria) +
    (e.cc ? " 💳" : "") +
    "<small>" +
    (e.desc ? esc(e.categoria) + " · " : "") +
    dmy(e.data).slice(0, 5) +
    " · " +
    (TL[e.tipo] || e.tipo) +
    '</small></div><b class="' +
    (e.tipo == "gasto" || e.tipo == "usoreserva" ? "rd" : e.tipo == "reserva" ? "am" : "gn") +
    '">' +
    fmt(e.valor) +
    '</b><button class="g" data-a="rep" data-i="' +
    e.id +
    '" aria-label="Repetir hoje" title="Repetir hoje">↻</button><button class="g" data-a="edit" data-i="' +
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
    '<div class="arc"><svg viewBox="0 0 140 84" width="100%"><path d="M16 66A54 54 0 0 1 124 66" fill="none" stroke="rgba(128,140,170,.26)" stroke-width="12" stroke-linecap="round"/>' +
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
    if (paga(b, i)) pg = add(pg, vm(b, i));
    else pg += pgPart(b, i);
  });
  for (var z = 0; z < NP; z++) {
    var qz = sums(z);
    rs = add(rs, sub(qz.reserva, qz.usoreserva));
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
  $("ct").value = t == "reserva" ? "Reserva" : t == "reembolso" ? "Reembolso" : "";
  $("vl").focus();
}
function go(t) {
  tab = t;
  var nb = $("nlb");
  if (nb) nb.style.display = t == "cal" ? "block" : "none";
  $("pick").style.display = t == "cal" ? "flex" : "none";
  $("per").style.display = t == "cal" ? "" : "none";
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
document.addEventListener("click", function (ev) {
  var j = ev.target.closest && ev.target.closest("[data-jn]");
  if (!j) return;
  var el = $(j.dataset.jn);
  if (!el) return;
  var cd = el.closest(".c") || el;
  cd.scrollIntoView({ behavior: motionOff() ? "auto" : "smooth", block: "start" });
});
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
    payFlow(find("contas", i), +b.dataset.m);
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
    var m3 = +b.dataset.m;
    if (paga({ id: i }, m3)) pgUndo(find("contas", i), m3);
    else payFlow(find("contas", i), m3);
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
    var lc2 = JSON.parse(localStorage.getItem("fluxo") || "{}");
    ["lanc", "folgas", "pagos"].forEach(function (k) {
      (Array.isArray(lc2[k]) ? lc2[k] : []).forEach(function (o) {
        if (
          !S[k].some(function (x) {
            return x.id == o.id;
          })
        )
          cols[k].doc(o.id).set(o);
      });
    });
    msg("Dados deste aparelho enviados pra sua conta.");
  } else if (a == "cfg") {
    put("cfg", {
      id: "main",
      piso: num($("gm").value) || 0,
      res: num($("gr").value) || 0,
      dia: num($("gd").value) || 0,
      obj: num($("go").value) || 0,
      si: SI,
      fd: $("gfd").checked,
      d1: $("gd1").value.trim().slice(0, 200),
      pp: (S.cfg && S.cfg[0] && S.cfg[0].pp) || {},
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
    $("lcc").checked = !!e.cc;
    V2CARD = e.cartao || "";
    if (typeof v2CardUI == "function") v2CardUI();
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
    /* os pagamentos ficam: o dinheiro já saiu e continua contando no saldo */
    rem("contas", i);
    if (c0)
      toastU("Conta removida", function () {
        put("contas", c0);
      });
  } else if (a == "ccancel") {
    resetC();
  } else if (a == "bkp") {
    if (DL)
      DL.save({
        filename: "backup-controle-financeiro.json",
        data: JSON.stringify(S, null, 1),
      })
        .then(function () {
          try {
            localStorage.setItem("fluxobk", String(Date.now()));
          } catch (e) {}
        })
        .catch(function () {
          msg("Não foi possível baixar.");
        });
    else msg("Download indisponível neste modo.");
  } else if (a == "csv") {
    var rows = ["Data;Tipo;Categoria;Descrição;Valor"].concat(
      S.lanc
        .slice()
        .sort(function (x, y) {
          return x.data < y.data ? -1 : x.data > y.data ? 1 : 0;
        })
        .map(function (e) {
          var q = function (s) {
            s = String(s || "");
            if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
            return '"' + s.replace(/"/g, '""') + '"';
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
  var v = num($("vl").value);
  if (!(v > 0)) return;
  var ln2 = {
    id: ed || nid(),
    tipo: document.querySelector("input[name=t]:checked").value,
    data: $("dt").value,
    valor: v,
    cc:
      document.querySelector("input[name=t]:checked").value == "gasto" && $("lcc").checked
        ? true
        : undefined,
    categoria: catX(
      $("ct").value,
      $("ds").value,
      document.querySelector("input[name=t]:checked").value
    ).c,
    desc: catX($("ct").value, $("ds").value, document.querySelector("input[name=t]:checked").value)
      .d,
  };
  put("lanc", ln2);
  var t = document.querySelector("input[name=t]:checked").value;
  resetF();
  document.querySelector("input[name=t][value=" + t + "]").checked = true;
  $("ct").value =
    t == "ganho" ? "Trabalho" : t == "reserva" ? "Reserva" : t == "reembolso" ? "Reembolso" : "";
  shClose();
  payAsk(ln2);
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
    if (!ed && ["", "Trabalho", "Reserva", "Reembolso"].indexOf($("ct").value) >= 0)
      $("ct").value =
        r.value == "ganho"
          ? "Trabalho"
          : r.value == "reserva"
            ? "Reserva"
            : r.value == "reembolso"
              ? "Reembolso"
              : "";
  };
});

$("ds").addEventListener("input", fdsR);
$("ds").addEventListener("focus", fdsR);
document.addEventListener("click", function (ev) {
  var b = ev.target.closest && ev.target.closest("[data-hx=f]");
  if (b) {
    $("ds").value = b.dataset.v;
    fdsR();
  }
});
document.querySelectorAll("input[name=t]").forEach(function (r) {
  r.addEventListener("change", fdsR);
});
/* Início: lançamento com tipo (ganho/gasto/reserva) e categoria */
var htp = "ganho",
  hcat = "";
function hcats() {
  var f = $("hlf");
  if (!f) return;
  f.classList.toggle("rsv", htp == "reserva" || htp == "reembolso");
  f.classList.toggle("gst", htp == "gasto");
  var k = htp == "reserva" || htp == "reembolso" ? [] : catsFor(htp);
  if (!hcat || k.indexOf(hcat) < 0) hcat = k[0] || "";
  $("hcats").innerHTML = k
    .map(function (x) {
      return (
        '<button type="button" class="qc' +
        (x == hcat ? " on" : "") +
        '" data-hx="c" data-v="' +
        esc(x) +
        '">' +
        bic(x, 20) +
        esc(x) +
        "</button>"
      );
    })
    .join("");
  document.querySelectorAll("#hts button").forEach(function (b) {
    b.classList.toggle("on", b.dataset.v == htp);
  });
  $("hgo").textContent = "Lançar " + htp;
  hdsR();
}
/* descrições já usadas (mais frequentes primeiro) para sugerir ao lançar */
function descSug(tipo, cat, q) {
  var mp = {};
  S.lanc.forEach(function (e) {
    var d = (e.desc || "").trim();
    if (!d || e.tipo != tipo) return;
    var k = d.toLowerCase(),
      o = mp[k] || (mp[k] = { d: d, n: 0, t: "", c: 0 });
    o.n++;
    if ((e.data || "") >= o.t) {
      o.t = e.data || "";
      o.d = d;
    }
    if (cat && e.categoria == cat) o.c++;
  });
  q = (q || "").trim().toLowerCase();
  var l = Object.keys(mp)
    .map(function (k) {
      return mp[k];
    })
    .filter(function (o) {
      var k = o.d.toLowerCase();
      return !q || (k.indexOf(q) >= 0 && k != q);
    });
  l.sort(function (a, b) {
    return b.c - a.c || b.n - a.n || (a.t < b.t ? 1 : -1);
  });
  return l.slice(0, 8).map(function (o) {
    return o.d;
  });
}
function dsgHtml(l, ax) {
  return l
    .map(function (d) {
      return (
        '<button type="button" class="ds1" data-hx="' +
        ax +
        '" data-v="' +
        esc(d) +
        '">' +
        esc(d) +
        "</button>"
      );
    })
    .join("");
}
function hdsR() {
  var el = $("hds");
  if (!el) return;
  var l = descSug(htp, htp == "gasto" || htp == "ganho" ? hcat : "", $("hd").value);
  el.innerHTML = l.length ? '<span class="dsl">Já usadas:</span>' + dsgHtml(l, "d") : "";
}
function fdsR() {
  var el = $("dsg");
  if (!el) return;
  var t = document.querySelector("input[name=t]:checked");
  var tp = t ? t.value : "gasto",
    l = descSug(tp, tp == "gasto" || tp == "ganho" ? $("ct").value : "", $("ds").value);
  el.innerHTML = l.length ? '<span class="dsl">Já usadas:</span>' + dsgHtml(l, "f") : "";
}
function hlanc() {
  var v = num($("hv").value);
  if (!(v > 0)) {
    $("hv").focus();
    return;
  }
  var x = catX(htp == "reembolso" ? "Reembolso" : htp == "reserva" ? "" : hcat, $("hd").value, htp);
  var ln = { id: nid(), tipo: htp, data: iso(new Date()), valor: v, categoria: x.c, desc: x.d };
  if (htp == "gasto" && $("hcc").checked) ln.cc = true;
  put("lanc", ln);
  payAsk(ln);
  toast(
    htp == "ganho"
      ? "Ganho de " + fmt(v) + " lançado"
      : htp == "gasto"
        ? "Gasto de " + fmt(v) + " lançado" + (ln.cc ? " no cartão" : "")
        : htp == "reembolso"
          ? "Reembolso de " + fmt(v) + " lançado"
          : fmt(v) + " guardados na reserva"
  );
  try {
    navigator.vibrate && navigator.vibrate(12);
  } catch (e) {}
  $("hv").value = "";
  $("hd").value = "";
  $("hcc").checked = false;
  hdsR();
}
(function () {
  var h = $("hj");
  if (!h) return;
  h.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-hx]");
    if (!b) return;
    var a = b.dataset.hx;
    if (a == "t") {
      htp = b.dataset.v;
      hcat = "";
      hcats();
    } else if (a == "c") {
      hcat = b.dataset.v;
      document.querySelectorAll("#hcats .qc").forEach(function (x) {
        x.classList.toggle("on", x === b);
      });
    } else if (a == "go") hlanc();
    else if (a == "d") {
      $("hd").value = b.dataset.v;
      hdsR();
      $("hv").focus();
    }
    if (a == "c") hdsR();
  });
  $("hd").addEventListener("input", hdsR);
  $("hv").addEventListener("keydown", function (ev) {
    if (ev.key == "Enter") {
      ev.preventDefault();
      hlanc();
    }
  });
  $("hd").addEventListener("keydown", function (ev) {
    if (ev.key == "Enter") {
      ev.preventDefault();
      hlanc();
    }
  });
  hcats();
})();

/* Resumo: período à escolha (semana, mês, ano, intervalo) */
var RGS = { k: "mes", ref: "", a: "", b: "" },
  _rgk = "",
  _rgv = null;
try {
  var _rs = JSON.parse(localStorage.getItem("fluxorg") || "null");
  if (_rs && /^(mes|sem|ano|per)$/.test(_rs.k)) RGS = _rs;
} catch (e) {}
function rgSave() {
  try {
    localStorage.setItem("fluxorg", JSON.stringify(RGS));
  } catch (e) {}
}
function addD(s, n) {
  var d = new Date(s + "T12:00:00");
  d.setDate(d.getDate() + n);
  return iso(d);
}
function rgInfo() {
  var key = [RGS.k, RGS.ref, RGS.a, RGS.b, sel, C[sel] ? C[sel].s : "", iso(new Date())].join("|");
  if (key == _rgk && _rgv) return _rgv;
  var k = RGS.k,
    ref = RGS.ref || iso(new Date()),
    a,
    b,
    lab;
  if (k == "sem") {
    var d = new Date(ref + "T12:00:00");
    a = addD(ref, -((d.getDay() + 6) % 7));
    b = addD(a, 6);
    lab = dmy(a) + " a " + dmy(b);
  } else if (k == "ano") {
    a = ref.slice(0, 4) + "-01-01";
    b = ref.slice(0, 4) + "-12-31";
    lab = ref.slice(0, 4);
  } else if (k == "per") {
    a = RGS.a || iso(new Date());
    b = RGS.b || a;
    if (a > b) {
      var t = a;
      a = b;
      b = t;
    }
    lab = dmy(a) + " a " + dmy(b);
  } else {
    k = "mes";
    a = C[sel].s;
    b = C[sel].e;
    lab = mlab(sel);
  }
  _rgk = key;
  _rgv = { k: k, mes: k == "mes", a: a, b: b, lab: lab };
  return _rgv;
}
function inPer(e) {
  var P = rgInfo();
  return P.mes ? idx(e.data) == sel : e.data >= P.a && e.data <= P.b;
}
function rgSums(P) {
  var r = { ganho: 0, gasto: 0, reserva: 0, usoreserva: 0, reembolso: 0, cartao: 0 };
  S.lanc.forEach(function (e) {
    if (e.data >= P.a && e.data <= P.b) addS(r, e);
  });
  return r;
}
function rgDue(P) {
  var o = [],
    m0 = Math.max(0, mIdx(P.a) - 1),
    m1 = Math.min(NP - 1, mIdx(P.b) + 1);
  for (var m = m0; m <= m1; m++)
    dueM(m).forEach(function (x) {
      var k = iso(x.d);
      if (k >= P.a && k <= P.b) o.push(x);
    });
  return o;
}
function payTxt(c, m) {
  var p = S.pagos.filter(function (x) {
    return x.id == c.id + "_" + m;
  })[0];
  return p && p.data ? " em " + dmy(p.data).slice(0, 5) + "" : "";
}
function rgGo(a) {
  var P = rgInfo();
  if (a == "prev" || a == "next") {
    var s = a == "next" ? 1 : -1;
    if (RGS.k == "mes") {
      sel = Math.max(0, Math.min(NP - 1, sel + s));
      $("mes").value = sel;
    } else if (RGS.k == "sem") RGS.ref = addD(P.a, 7 * s);
    else if (RGS.k == "ano") RGS.ref = +P.a.slice(0, 4) + s + "-06-15";
    else {
      var n = Math.round((new Date(P.b + "T12:00:00") - new Date(P.a + "T12:00:00")) / 864e5) + 1;
      RGS.a = addD(P.a, n * s);
      RGS.b = addD(P.b, n * s);
    }
  } else {
    var t = iso(new Date()),
      inM = C[sel] && t >= C[sel].s && t <= C[sel].e;
    if (a == "per") {
      RGS.a = P.a;
      RGS.b = P.b;
    }
    if (a == "sem" || a == "ano") RGS.ref = inM ? t : C[sel].s;
    RGS.k = a;
  }
  rgSave();
  render();
}
var RGV =
  '<span><i style="background:var(--gn);border-color:var(--gn)"></i>Ganhos acumulados</span><span><i style="background:var(--rd);border-color:var(--rd)"></i>Gastos acumulados</span>';
function rgRender() {
  var P = rgInfo(),
    box = $("p-sum");
  if (!box) return;
  box.classList.toggle("rgx", !P.mes);
  document.querySelectorAll("#rgs button").forEach(function (b) {
    b.classList.toggle("on", b.dataset.rgx == P.k);
  });
  $("rgl").textContent = P.lab;
  $("rgd").style.display = P.k == "per" ? "" : "none";
  if (P.k == "per" && document.activeElement !== $("rga") && document.activeElement !== $("rgb")) {
    $("rga").value = P.a;
    $("rgb").value = P.b;
  }
  $("arcs").style.display = P.mes ? "" : "none";
  if (P.mes) return;
  var r = rgSums(P),
    due = rgDue(P),
    tot = due.reduce(function (a, o) {
      return r2(a + o.v);
    }, 0),
    pg = due.reduce(function (a, o) {
      return r2(a + (o.ok ? o.v : o.pp || 0));
    }, 0),
    t = iso(new Date()),
    end = P.b < t ? P.b : t,
    nd =
      end < P.a
        ? 0
        : Math.round((new Date(end + "T12:00:00") - new Date(P.a + "T12:00:00")) / 864e5) + 1,
    days = {};
  S.lanc.forEach(function (e) {
    if (e.tipo == "ganho" && e.data >= P.a && e.data <= P.b) days[e.data] = 1;
  });
  var nw = Object.keys(days).length,
    saldo = sub(r.ganho, r.gasto, tot, r.reserva);
  $("cards").innerHTML =
    card(
      "Ganhos",
      fmt(r.ganho),
      "gn",
      nw ? nw + (nw == 1 ? " dia com ganho" : " dias com ganho") : ""
    ) +
    card("Gastos", fmt(r.gasto), "rd", gSub(r)) +
    card("Contas do período", fmt(tot), "", "pagas " + fmt(pg)) +
    card(
      "Reserva do período",
      fmt(r.reserva),
      "",
      r.usoreserva ? "usou " + fmt(r.usoreserva) : ""
    ) +
    card(
      "Média por dia",
      fmt(nd ? r.ganho / nd : 0),
      "",
      nd + (nd == 1 ? " dia" : " dias") + " no período"
    ) +
    card("Saldo livre", fmt(saldo), saldo < 0 ? "rd" : "gn");
  $("gseg").innerHTML = "";
  var span = Math.round((new Date(P.b + "T12:00:00") - new Date(P.a + "T12:00:00")) / 864e5) + 1,
    lb = [],
    g = [],
    x = [];
  if (span <= 92) {
    var ag = 0,
      ax = 0,
      NM = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    for (var i = 0; i < span; i++) {
      var k = addD(P.a, i),
        d = new Date(k + "T12:00:00");
      S.lanc.forEach(function (e) {
        if (e.data == k) {
          if (e.tipo == "ganho") ag = add(ag, e.valor);
          else if (e.tipo == "gasto" || e.tipo == "reembolso") ax = add(ax, cashX(e));
        }
      });
      lb.push(span <= 7 ? NM[d.getDay()] : String(d.getDate()));
      if (k <= t) {
        g.push(ag);
        x.push(ax);
      }
    }
    $("chl").innerHTML = RGV;
  } else {
    var m0 = mIdx(P.a),
      m1 = mIdx(P.b);
    for (var z = m0; z <= m1; z++) {
      var q = 0,
        y = 0;
      S.lanc.forEach(function (e) {
        if (e.data >= P.a && e.data <= P.b && idx(e.data) == z) {
          if (e.tipo == "ganho") q = add(q, e.valor);
          else if (e.tipo == "gasto" || e.tipo == "reembolso") y = add(y, cashX(e));
        }
      });
      lb.push(mab(z));
      g.push(q);
      x.push(y);
    }
    $("chl").innerHTML = RGV.replace(/acumulados/g, "por mês");
  }
  $("ch2").innerHTML = lineSvg(lb, [
    { v: g, c: "var(--gn)" },
    { v: x, c: "var(--rd)" },
  ]);
}
(function () {
  var c = $("rgc");
  if (!c) return;
  c.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-rgx]");
    if (b) rgGo(b.dataset.rgx);
  });
  function dt() {
    if ($("rga").value && $("rgb").value) {
      RGS.k = "per";
      RGS.a = $("rga").value;
      RGS.b = $("rgb").value;
      rgSave();
      render();
    }
  }
  $("rga").addEventListener("change", dt);
  $("rgb").addEventListener("change", dt);
})();

/* Valores: vírgula e ponto automáticos (69,99 · 6.999,99) */
var vdsc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
function mFmt(s) {
  var d = String(s).replace(/\D/g, "").replace(/^0+/, "").slice(0, 12);
  if (!d) return "";
  while (d.length < 3) d = "0" + d;
  return d.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + d.slice(-2);
}
function mnyBind(el) {
  if (!el || el._mny) return;
  el._mny = 1;
  el.type = "text";
  el.classList.add("mny");
  el.setAttribute("inputmode", "numeric");
  ["min", "max", "step"].forEach(function (a) {
    el.removeAttribute(a);
  });
  Object.defineProperty(el, "value", {
    configurable: true,
    get: function () {
      return vdsc.get.call(el);
    },
    set: function (v) {
      var s = v == null ? "" : String(v);
      if (typeof v == "number" || (/^\d+(\.\d+)?$/.test(s) && s.indexOf(",") < 0))
        s = String(Math.round(parseFloat(s) * 100));
      vdsc.set.call(el, mFmt(s));
    },
  });
}
document.addEventListener("paste", function (ev) {
  var el = ev.target;
  if (!el.classList || !el.classList.contains("mny")) return;
  var t = ((ev.clipboardData && ev.clipboardData.getData("text")) || "").trim();
  var m = /^(?:R\$\s*)?(\d[\d.,\s]*?)[.,](\d{1,2})$/.exec(t);
  if (!m) return;
  ev.preventDefault();
  var cents = m[1].replace(/\D/g, "") + (m[2] + "0").slice(0, 2);
  vdsc.set.call(el, mFmt(cents));
  el.dispatchEvent(new Event("input", { bubbles: true }));
});
document.addEventListener("input", function (ev) {
  var el = ev.target;
  if (!el.classList || !el.classList.contains("mny")) return;
  var f = mFmt(vdsc.get.call(el));
  if (!f && el.dataset.z && /\d/.test(vdsc.get.call(el)) && !/^delete/.test(ev.inputType || ""))
    f = "0,00";
  if (f !== vdsc.get.call(el)) vdsc.set.call(el, f);
  try {
    el.setSelectionRange(f.length, f.length);
  } catch (e) {}
});
["hv", "gm", "gr", "gd", "go", "olm", "mal", "mgu", "cv", "vl", "qv", "vlv", "pgv"].forEach(
  function (i) {
    mnyBind($(i));
  }
);
["vlv"].forEach(function (i) {
  if ($(i)) $(i).dataset.z = "1";
});

/* atualiza sozinho na virada do dia (próxima conta e valor por dia) */
var _hojeK = iso(new Date());
function virou() {
  var k = iso(new Date());
  if (k != _hojeK) {
    if (sel == idx(_hojeK)) {
      sel = idx(k);
      $("mes").value = sel;
    }
    _hojeK = k;
    render();
  }
}
setInterval(virou, 60000);
document.addEventListener("visibilitychange", function () {
  if (!document.hidden) virou();
});

/* ---- parts/12-extras.js ---- */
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

/* ---- parts/13-v2-novidades.js ---- */
/* ===== V2: saldo real no Início, comparativo de meses, lembretes (.ics) e cartão por compra ===== */

/* ---------- saldo real ---------- */
function saldoReal(v) {
  var base = sub(conNext().disp, SI),
    g0 = (S.cfg && S.cfg[0]) || { id: "main", piso: META, res: RES * 6, dia: DIA, obj: OBJ },
    o = Object.assign({}, g0, { si: sub(v, base) });
  o.id = o.id || "main";
  put("cfg", o);
  toast("Saldo atualizado para " + fmt(v));
}
function v2Saldo() {
  var el = $("v2s");
  if (!el) return;
  var N = conNext(),
    d = N.disp,
    P = N.P,
    h = new Date(),
    k = iso(h),
    ent = 0,
    sai = 0;
  S.lanc.forEach(function (e) {
    if (e.tipo == "ganho" && saldoData(e) == k) ent = add(ent, e.valor);
    else if (e.data == k && (e.tipo == "gasto" || e.tipo == "reembolso")) sai = add(sai, cashX(e));
  });
  sai = Math.max(0, sai);
  var pendD = {},
    amanha = iso(new Date(h.getFullYear(), h.getMonth(), h.getDate() + 1));
  S.lanc.forEach(function (e) {
    if (e.tipo != "ganho" || e.data > k) return;
    var sd = saldoData(e);
    if (sd <= k) return;
    pendD[sd] = add(pendD[sd] || 0, e.valor);
  });
  /* ganhos que ainda não caíram no saldo, separados por data de entrada */
  var pendT = Object.keys(pendD)
    .sort()
    .map(function (sd) {
      var w = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][new Date(sd + "T12:00:00").getDay()];
      return sd == amanha
        ? fmt(pendD[sd]) + " entra no saldo amanhã"
        : fmt(pendD[sd]) + " entra em " + w + " " + dmy(sd).slice(0, 5);
    });
  var chips = "";
  if (P && P.best && P.best.fa > 0 && !(P.best.di > 0))
    chips =
      '<span class="v2ch am">Falta ' +
      fmt(P.best.fa) +
      (P.best.di == 0 ? " · para as contas que vencem hoje" : " · para as contas atrasadas") +
      "</span>";
  else if (P && P.best && P.best.pd > 0)
    chips =
      '<span class="v2ch am">Faça ' +
      fmt(P.best.pd) +
      " por dia · para pagar as duas próximas contas em dia" +
      "</span>";
  else if (N.u)
    chips =
      '<span class="v2ch gn">Você já tem o valor ' +
      (P && P.L.length > 1 ? "das duas próximas contas" : "da próxima conta") +
      "</span>";
  else chips = '<span class="v2ch gn">Nenhuma conta em aberto</span>';
  var h2 =
    '<div class="k">Seu saldo hoje</div><div class="v v2big ' +
    (d < 0 ? "rd" : "") +
    '" id="v2big">' +
    (d < 0 ? "-" : "") +
    fmt(Math.abs(d)) +
    '</div><div class="sub">Entrou hoje ' +
    fmt(ent) +
    " · Saiu hoje " +
    fmt(sai) +
    (pendT.length ? " · " + pendT.join(" · ") : "") +
    '</div><div class="v2chs">' +
    chips +
    '</div><form id="v2f" autocomplete="off"><input class="f" id="v2v" inputmode="numeric" placeholder="Saldo real agora" aria-label="Acertar o saldo"><button class="f" type="submit">Acertar saldo</button></form>';
  if (el._h != h2) {
    var typing = document.activeElement && document.activeElement.id == "v2v",
      keep = typing ? $("v2v").value : "";
    setH(el, h2);
    mnyBind($("v2v"));
    $("v2v").dataset.z = "1";
    if (typing) {
      $("v2v").value = keep;
      $("v2v").focus();
    }
  }
}
document.addEventListener("submit", function (ev) {
  if (!ev.target || ev.target.id != "v2f") return;
  ev.preventDefault();
  var v = num($("v2v").value);
  if (!(v >= 0)) {
    $("v2v").focus();
    return;
  }
  saldoReal(v);
});

/* ---------- comparativo entre meses ---------- */
function v2Comp() {
  var el = $("v2cmp");
  if (!el) return;
  var L = [];
  for (var i = Math.max(0, sel - 2); i <= sel; i++) {
    var r = sums(i);
    L.push({ i: i, g: r.ganho, x: r.gasto, s: r.ganho - r.gasto - r.reserva });
  }
  if (
    L.length < 2 ||
    !L.some(function (o) {
      return o.g || o.x;
    })
  ) {
    setH(el, "");
    el.style.display = "none";
    return;
  }
  el.style.display = "";
  var mx = Math.max.apply(
    null,
    L.map(function (o) {
      return Math.max(o.g, o.x, 1);
    })
  );
  function dl(a, b, bom) {
    if (!(b > 0)) return "";
    var p = Math.round(((a - b) / b) * 100);
    if (!p) return '<small class="v2d">igual ao mês anterior</small>';
    var up = p > 0;
    return (
      '<small class="v2d ' +
      (up == bom ? "gn" : "rd") +
      '">' +
      (up ? "▲ " : "▼ ") +
      Math.abs(p) +
      "% vs " +
      ML(L[L.length - 2].i) +
      "</small>"
    );
  }
  var cur = L[L.length - 1],
    prv = L[L.length - 2];
  setH(
    el,
    "<h2>Comparativo dos últimos meses</h2>" +
      L.map(function (o) {
        return (
          '<div class="v2m"><div class="v2mn">' +
          esc(ML(o.i)) +
          '</div><div class="v2bs"><i class="gn" style="width:' +
          Math.round((o.g / mx) * 100) +
          '%"></i><span>' +
          fmt(o.g) +
          '</span></div><div class="v2bs"><i class="rd" style="width:' +
          Math.round((o.x / mx) * 100) +
          '%"></i><span>' +
          fmt(o.x) +
          "</span></div></div>"
        );
      }).join("") +
      '<div class="v2lg"><span><i class="gn"></i>Ganhos</span><span><i class="rd"></i>Gastos</span></div>' +
      '<div class="v2dl">' +
      "Ganhos " +
      dl(cur.g, prv.g, true) +
      " · Gastos " +
      dl(cur.x, prv.x, false) +
      "</div>"
  );
}

/* ---------- lembretes de vencimento (.ics) ---------- */
function icsEsc(t) {
  return String(t)
    .replace(/([,;\\])/g, "\\$1")
    .replace(/\r?\n/g, "\\n");
}
function icsBuild() {
  var out = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Fluxo//PT-BR",
      "CALSCALE:GREGORIAN",
      "X-WR-CALNAME:Contas a pagar",
    ],
    now = new Date()
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d+Z$/, "Z"),
    n = 0,
    m0 = Math.max(0, curI() - 1);
  for (var m = m0; m < Math.min(NP, m0 + 6); m++)
    S.contas.forEach(function (c) {
      if (!cobra(c, m) || paga(c, m)) return;
      var d = vdate(c, m),
        ds = iso(d).replace(/-/g, ""),
        rest = pgRest(c, m);
      if (!(rest > 0)) return;
      n++;
      out.push(
        "BEGIN:VEVENT",
        "UID:" + c.id + "_" + m + "@fluxo",
        "DTSTAMP:" + now,
        "DTSTART;VALUE=DATE:" + ds,
        "SUMMARY:" + icsEsc("Vence: " + c.nome + " · " + fmt(rest)),
        "DESCRIPTION:" +
          icsEsc("Conta " + c.nome + ", valor " + fmt(rest) + ". Marque como paga no app."),
        "TRANSP:TRANSPARENT",
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        "DESCRIPTION:" + icsEsc("Amanhã vence " + c.nome),
        "TRIGGER:-PT15H",
        "END:VALARM",
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        "DESCRIPTION:" + icsEsc("Hoje vence " + c.nome),
        "TRIGGER:PT9H",
        "END:VALARM",
        "END:VEVENT"
      );
    });
  out.push("END:VCALENDAR");
  return { n: n, text: out.join("\r\n") + "\r\n" };
}
document.addEventListener("click", function (ev) {
  var b = ev.target.closest && ev.target.closest("[data-v2=ics]");
  if (!b) return;
  var r = icsBuild();
  if (!r.n) {
    toast("Nenhuma conta em aberto para lembrar");
    return;
  }
  cfPlat.use("downloads").then(function (d) {
    d.save({ filename: "vencimentos-contas.ics", data: r.text });
    toast(r.n + " lembretes criados. Abra o arquivo para adicionar ao calendário.");
  });
});

/* ---------- cartão por compra ---------- */
var V2CARD = "";
function v2Cards() {
  return S.contas.filter(function (c) {
    return c.fech > 0;
  });
}
function v2CardUI() {
  [
    ["hcard", "hcc"],
    ["lcard", "lcc"],
  ].forEach(function (a) {
    var s = $(a[0]),
      cb = $(a[1]);
    if (!s || !cb) return;
    var cs = v2Cards();
    if (cs.length < 2 || !cb.checked) {
      s.style.display = "none";
      return;
    }
    var h =
      '<option value="">Cartão: qualquer</option>' +
      cs
        .map(function (c) {
          return (
            '<option value="' +
            esc(c.id) +
            '"' +
            (c.id == V2CARD ? " selected" : "") +
            ">" +
            esc(c.nome) +
            "</option>"
          );
        })
        .join("");
    setH(s, h);
    s.value = V2CARD;
    s.style.display = "";
  });
}
document.addEventListener("change", function (ev) {
  var id = ev.target && ev.target.id;
  if (id == "hcard" || id == "lcard") V2CARD = ev.target.value;
  if ((id == "hcc" || id == "lcc") && !ev.target.checked) V2CARD = "";
  if (id == "hcc" || id == "lcc" || id == "hcard" || id == "lcard") v2CardUI();
});
var _put13 = put;
put = function (k, o) {
  if (k == "lanc" && o && o.cc && !o.cartao && V2CARD && find("contas", V2CARD)) o.cartao = V2CARD;
  var r = _put13.apply(this, arguments);
  if (k == "lanc" && o && o.cc) V2CARD = "";
  return r;
};

/* ---------- liga tudo ao render ---------- */
var _render13 = render;
render = function () {
  _render13();
  v2Saldo();
  v2Comp();
  v2CardUI();
};
render();

/* calendário e itens com role=button: Enter e Espaço abrem, como o toque */
document.addEventListener("keydown", function (ev) {
  if (
    (ev.key != "Enter" && ev.key != " ") ||
    !ev.target ||
    ev.target.getAttribute("role") != "button"
  )
    return;
  if (ev.target.tagName == "BUTTON") return;
  ev.preventDefault();
  ev.target.click();
});

/* ---- como cada loja paga: pergunta ao lançar um ganho com observação nova ---- */
var PP_DIAS = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];
function ppLabel(r) {
  return r.t == "d1"
    ? "no dia seguinte"
    : r.t == "sem"
      ? "toda semana (segunda a domingo), na " + PP_DIAS[r.w].toLowerCase() + " seguinte"
      : r.t == "mes"
        ? "todo mês, no dia " + r.dia
        : "no mesmo dia";
}
function ppSave(key, rule) {
  var c = S.cfg && S.cfg[0],
    base = c
      ? Object.assign({}, c)
      : { id: "main", piso: META, res: r2(RES * 6), dia: DIA, obj: OBJ, si: SI, fd: FD, d1: "" },
    pp = Object.assign({}, base.pp || {});
  if (rule) pp[key] = rule;
  else delete pp[key];
  base.id = "main";
  base.pp = pp;
  put("cfg", base);
}
function payDlg(key, label, cur) {
  if ($("ppo")) return;
  var prev = document.activeElement,
    o = document.createElement("div");
  o.className = "ppo";
  o.id = "ppo";
  var opt = function (v, t) {
    return (
      '<label class="ppr"><input type="radio" name="ppt" value="' +
      v +
      '"' +
      (cur && cur.t == v ? " checked" : "") +
      "><span>" +
      t +
      "</span></label>"
    );
  };
  var wopts = PP_DIAS.map(function (n, i) {
      return '<option value="' + i + '"' + (cur && cur.t == "sem" ? (cur.w == i ? " selected" : "") : i == 3 ? " selected" : "") + ">" + n + "</option>";
    }).join(""),
    mopts = "";
  for (var i = 1; i <= 31; i++)
    mopts += '<option value="' + i + '"' + (cur && cur.t == "mes" ? (cur.dia == i ? " selected" : "") : i == 5 ? " selected" : "") + ">Dia " + i + "</option>";
  o.innerHTML =
    '<form class="pps" role="dialog" aria-modal="true" aria-labelledby="ppt1"><h3 id="ppt1">Como "' +
    esc(label) +
    '" paga?</h3><p class="sub">O ganho só entra no seu saldo na data de pagamento. Isso vale para os próximos lançamentos com este nome.</p>' +
    opt("d0", "Paga no mesmo dia") +
    opt("d1", "Paga no dia seguinte") +
    opt("sem", "Paga toda semana (fecha de segunda a domingo)") +
    '<select class="f ppsel" id="ppw" aria-label="Dia da semana do pagamento, na semana seguinte" hidden>' +
    wopts +
    "</select>" +
    opt("mes", "Paga todo mês") +
    '<select class="f ppsel" id="ppm" aria-label="Dia do mês do pagamento" hidden>' +
    mopts +
    '</select><div class="ppb"><button type="button" class="g" id="ppx">Agora não</button><button type="submit">Salvar</button></div></form>';
  document.body.appendChild(o);
  var f = o.querySelector("form");
  function sync() {
    var v = (f.querySelector("input[name=ppt]:checked") || {}).value;
    $("ppw").hidden = v != "sem";
    $("ppm").hidden = v != "mes";
  }
  function close() {
    document.removeEventListener("keydown", kd, true);
    o.remove();
    if (prev && prev.focus) try { prev.focus(); } catch (e) {}
  }
  function kd(ev) {
    if (ev.key == "Escape") {
      ev.stopPropagation();
      close();
    }
  }
  document.addEventListener("keydown", kd, true);
  f.addEventListener("change", sync);
  sync();
  o.addEventListener("click", function (ev) {
    if (ev.target == o) close();
  });
  $("ppx").onclick = close;
  f.onsubmit = function (ev) {
    ev.preventDefault();
    var c = f.querySelector("input[name=ppt]:checked");
    if (!c) {
      toast("Escolha como essa loja paga");
      return;
    }
    var r = { t: c.value };
    if (c.value == "sem") r.w = +$("ppw").value;
    if (c.value == "mes") r.dia = +$("ppm").value;
    ppSave(key, r);
    close();
    toast(label + ": paga " + ppLabel(r));
  };
  var first = f.querySelector("input[name=ppt]:checked") || f.querySelector("input[name=ppt]");
  first.focus();
}
function payAsk(ln) {
  if (!ln || ln.tipo != "ganho" || ln.categoria != "Trabalho") return;
  var d = String(ln.desc || "").trim();
  if (!d || ppFind(d)) return;
  payDlg(ppKey(d), d, null);
}
function ppList() {
  var el = $("gpp");
  if (!el) return;
  var pp = (S.cfg && S.cfg[0] && S.cfg[0].pp) || {},
    ks = Object.keys(pp).sort(),
    h = ks.length
      ? ks
          .map(function (k) {
            return (
              '<div class="li"><div class="d"><b>' +
              esc(k) +
              "</b><small>Paga " +
              ppLabel(pp[k]) +
              '</small></div><button class="g" type="button" data-pp="alt" data-k="' +
              esc(k) +
              '">Alterar</button><button class="g" type="button" data-pp="del" data-k="' +
              esc(k) +
              '" aria-label="Remover ' +
              esc(k) +
              '">✕</button></div>'
            );
          })
          .join("")
      : '<div class="sub">Nenhuma ainda. Lance um ganho com uma observação nova e o app pergunta.</div>';
  if (el._h !== h) {
    el._h = h;
    el.innerHTML = h;
  }
}
document.addEventListener("click", function (ev) {
  var b = ev.target.closest && ev.target.closest("[data-pp]");
  if (!b || !$("gpp") || !$("gpp").contains(b)) return;
  var k = b.getAttribute("data-k"),
    pp = (S.cfg && S.cfg[0] && S.cfg[0].pp) || {};
  if (b.getAttribute("data-pp") == "del") {
    ppSave(k, null);
    toast("Regra removida");
  } else payDlg(k, k, pp[k]);
});
ppList();

/* ---- parts/14-v2-tema.js ---- */
/* ===== V2: troca de tema "Amanhecer / Anoitecer" =====
   Um círculo do novo tema se abre a partir do botão de tema. Na borda corre um anel de luz.
   Ao escurecer: a Lua nasce no botão, estrelas acendem e uma estrela cadente cruza o céu.
   Ao clarear: o Sol nasce no botão, com raios girando e partículas de luz subindo.
   Depois do círculo, a cena continua: no claro, nuvens à deriva e pássaros batendo asas;
   no escuro, nuvens, uma montanha que sobe, lobos correndo até o topo e uivando para a Lua.
   Substitui a animação de moedas da V1 (coinSwap). Toque ou tecla pula a animação. */

/* ---- cena animada da troca de tema (claro: nuvens e pássaros; escuro: nuvens, montanha, lobos e Lua) ---- */
var TFX_CLOUD = [[-30, 6, 18], [-10, -7, 24], [16, -3, 22], [38, 6, 16], [4, 9, 20]];
function tfxEase(p) {
  p = Math.max(0, Math.min(1, p));
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
}
function tfxInit(W, H, dark, rnd) {
  var u = 1,
    Z = Math.min(34, W * 0.085),
    s = { W: W, H: H, dark: dark, u: u, clouds: [], birds: [], wolves: [], rg: [], cum: [], tot: 0 },
    i;
  for (i = 0; i < 5; i++)
    s.clouds.push({
      x: rnd() * W * 1.1 - W * 0.1,
      y: H * (0.08 + rnd() * 0.5),
      k: 0.3 + rnd() * 0.28,
      v: 12 + rnd() * 20,
      a: 0.55 + rnd() * 0.4,
    });
  if (!dark)
    for (i = 0; i < 7; i++)
      s.birds.push({
        x: -10 - rnd() * W * 0.45,
        y: H * (0.12 + rnd() * 0.5),
        v: 90 + rnd() * 90,
        vy: -(3 + rnd() * 7),
        z: 3.5 + rnd() * 3,
        ph: rnd() * 6.28,
      });
  if (dark) {
    var f = [[-0.08, 0.9], [0.1, 0.84], [0.28, 0.76], [0.44, 0.68], [0.58, 0.61], [0.68, 0.55]];
    for (i = 0; i < f.length; i++) s.rg.push([f[i][0] * W, f[i][1] * H]);
    s.cum.push(0);
    for (i = 1; i < s.rg.length; i++)
      s.cum.push(
        s.cum[i - 1] + Math.hypot(s.rg[i][0] - s.rg[i - 1][0], s.rg[i][1] - s.rg[i - 1][1])
      );
    s.tot = s.cum[s.cum.length - 1];
    for (i = 0; i < 4; i++)
      s.wolves.push({ d: 0.7 + i * 0.28, stop: 1 - i * 0.15, z: Z * (1 - i * 0.08), ph: rnd() * 6 });
  }
  return s;
}
function tfxRidge(s, d, my) {
  /* ponto e ângulo da crista da montanha na distância d (0..1) */
  var L = Math.max(0, Math.min(1, d)) * s.tot,
    i = 1;
  while (i < s.cum.length - 1 && s.cum[i] < L) i++;
  var a = s.rg[i - 1],
    b = s.rg[i],
    t = (L - s.cum[i - 1]) / (s.cum[i] - s.cum[i - 1] || 1);
  return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t + my, g: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}
var TFX_SPR = {};
function tfxSprite(dark) {
  /* a nuvem é desenhada opaca num canvas à parte; a transparência é aplicada na imagem inteira */
  var k = dark ? "d" : "l";
  if (TFX_SPR[k]) return TFX_SPR[k];
  var c = document.createElement("canvas"),
    g = c.getContext("2d"),
    p;
  c.width = 180;
  c.height = 100;
  g.translate(90, 48);
  if (dark) {
    g.fillStyle = "#6a7fb4";
    for (p = 0; p < TFX_CLOUD.length; p++) {
      g.beginPath();
      g.arc(TFX_CLOUD[p][0], TFX_CLOUD[p][1] - 2, TFX_CLOUD[p][2], 0, 7);
      g.fill();
    }
    g.fillStyle = "#26325a";
  } else {
    g.fillStyle = "#b9cbe6";
    for (p = 0; p < TFX_CLOUD.length; p++) {
      g.beginPath();
      g.arc(TFX_CLOUD[p][0], TFX_CLOUD[p][1] + 2.5, TFX_CLOUD[p][2], 0, 7);
      g.fill();
    }
    g.fillRect(-48, 10, 98, 18);
    g.fillStyle = "#ffffff";
  }
  for (p = 0; p < TFX_CLOUD.length; p++) {
    g.beginPath();
    g.arc(TFX_CLOUD[p][0], TFX_CLOUD[p][1], TFX_CLOUD[p][2], 0, 7);
    g.fill();
  }
  g.fillRect(-48, 8, 98, 18);
  return (TFX_SPR[k] = c);
}
function tfxCloud(cx, x, y, k, al, dark) {
  cx.save();
  cx.globalAlpha *= al * (dark ? 0.7 : 0.9);
  cx.drawImage(tfxSprite(dark), x - 90 * k, y - 48 * k, 180 * k, 100 * k);
  cx.restore();
}
function tfxBird(cx, x, y, z, w) {
  var tip = -w * z,
    ctl = -w * z * 0.3 - z * 0.4;
  cx.beginPath();
  cx.moveTo(-z, tip);
  cx.quadraticCurveTo(-z * 0.45, ctl, 0, 0);
  cx.quadraticCurveTo(z * 0.45, ctl, z, tip);
}
function tfxWolf(cx, x, y, ang, sz, ph, howl, run, t) {
  var pass, i;
  for (pass = 0; pass < 2; pass++) {
    var col = pass == 0 ? "rgba(165,190,245,.7)" : "#04060d",
      ex = pass == 0 ? 0.03 : 0;
    cx.save();
    cx.translate(x, y);
    cx.rotate(ang * (1 - 0.7 * howl));
    cx.scale(sz, sz);
    cx.fillStyle = col;
    cx.strokeStyle = col;
    cx.lineCap = "round";
    cx.lineJoin = "round";
    cx.translate(0, run ? -Math.abs(Math.sin(ph)) * 0.035 : 0);
    /* pernas */
    var hx = [0.22, 0.28, -0.2, -0.27],
      of = [0, 0.6, 3.14, 3.7],
      st = [0.1, -0.06, 0.08, -0.12];
    for (i = 0; i < 4; i++) {
      var th = run ? Math.sin(ph + of[i]) * 0.8 : st[i],
        lift = run ? Math.max(0, Math.cos(ph + of[i])) * 0.07 : 0,
        kx = hx[i] + Math.sin(th) * 0.13,
        ky = -0.24 + Math.cos(th) * 0.13,
        fx = kx + Math.sin(th * 0.4 - 0.35) * 0.12,
        fy = Math.min(0, ky + Math.cos(th * 0.4 - 0.35) * 0.12 - lift);
      cx.lineWidth = 0.055 + ex;
      cx.beginPath();
      cx.moveTo(hx[i], -0.26);
      cx.lineTo(kx, ky);
      cx.lineTo(fx, fy);
      cx.stroke();
    }
    /* corpo */
    cx.lineWidth = ex;
    cx.beginPath();
    cx.ellipse(0, -0.31, 0.35, 0.12, 0, 0, 7);
    cx.fill();
    if (ex) cx.stroke();
    cx.beginPath();
    cx.ellipse(0.2, -0.3, 0.14, 0.15, 0, 0, 7);
    cx.fill();
    if (ex) cx.stroke();
    /* cauda */
    cx.lineWidth = 0.075 + ex;
    cx.beginPath();
    cx.moveTo(-0.32, -0.33);
    cx.quadraticCurveTo(
      -0.5 + 0.05 * howl,
      -0.36 + 0.16 * howl,
      -0.62 + 0.1 * howl,
      -0.27 + 0.2 * howl + (run ? Math.sin(ph * 2) * 0.02 : 0)
    );
    cx.stroke();
    /* cabeça */
    cx.save();
    cx.translate(0.3, -0.36);
    cx.rotate(-howl * 1.0 + (run ? Math.sin(ph) * 0.05 : 0));
    cx.lineWidth = ex;
    cx.beginPath();
    cx.moveTo(-0.04, -0.1);
    cx.lineTo(0.16, -0.1);
    cx.lineTo(0.16, 0.08);
    cx.lineTo(-0.08, 0.1);
    cx.closePath();
    cx.fill();
    if (ex) cx.stroke();
    cx.beginPath();
    cx.ellipse(0.2, -0.02, 0.1, 0.075, 0, 0, 7);
    cx.fill();
    if (ex) cx.stroke();
    cx.beginPath();
    cx.moveTo(0.24, -0.07);
    cx.lineTo(0.42, -0.03);
    cx.lineTo(0.42, 0.015);
    cx.lineTo(0.24, 0.05);
    cx.closePath();
    cx.fill();
    if (ex) cx.stroke();
    var jw = 0.06 * howl * (0.7 + 0.3 * Math.sin(t * 9));
    cx.beginPath();
    cx.moveTo(0.22, 0.03);
    cx.lineTo(0.38, 0.02 + jw);
    cx.lineTo(0.38, 0.05 + jw);
    cx.lineTo(0.22, 0.07);
    cx.closePath();
    cx.fill();
    if (ex) cx.stroke();
    cx.beginPath();
    cx.moveTo(0.14, -0.07);
    cx.lineTo(0.17, -0.2);
    cx.lineTo(0.25, -0.06);
    cx.closePath();
    cx.fill();
    if (ex) cx.stroke();
    cx.restore();
    cx.restore();
  }
}
function tfxScene(cx, s, el, TOT) {
  var t = el / 1000,
    W = s.W,
    H = s.H,
    u = s.u,
    i,
    env = el > TOT - 700 ? Math.max(0, (TOT - el) / 700) : 1;
  cx.save();
  cx.globalAlpha = env;
  if (s.dark) {
    /* Lua grande */
    var ma = Math.min(1, t / 0.9),
      mx = W * 0.8,
      my0 = H * 0.2,
      mr = 12 * (0.85 + 0.15 * ma),
      gl = cx.createRadialGradient(mx, my0, mr * 0.6, mx, my0, mr * 3.2);
    gl.addColorStop(0, "rgba(200,215,255,.45)");
    gl.addColorStop(1, "rgba(200,215,255,0)");
    cx.globalAlpha = env * ma;
    cx.fillStyle = gl;
    cx.beginPath();
    cx.arc(mx, my0, mr * 3.2, 0, 7);
    cx.fill();
    cx.fillStyle = "#eef3ff";
    cx.beginPath();
    cx.arc(mx, my0, mr, 0, 7);
    cx.fill();
    cx.fillStyle = "rgba(150,165,205,.35)";
    [[-0.3, -0.2, 0.2], [0.25, 0.15, 0.25], [-0.1, 0.4, 0.13]].forEach(function (c) {
      cx.beginPath();
      cx.arc(mx + c[0] * mr, my0 + c[1] * mr, c[2] * mr, 0, 7);
      cx.fill();
    });
    cx.globalAlpha = env;
  }
  /* nuvens à deriva */
  for (i = 0; i < s.clouds.length; i++) {
    var c = s.clouds[i],
      cxp = ((c.x + c.v * t + 120) % (W + 240)) - 120;
    tfxCloud(cx, cxp, c.y, c.k, c.a, s.dark);
  }
  if (!s.dark) {
    /* pássaros */
    cx.strokeStyle = "#16233c";
    cx.lineWidth = 1.4;
    cx.lineCap = "round";
    cx.lineJoin = "round";
    for (i = 0; i < s.birds.length; i++) {
      var b = s.birds[i],
        bx = b.x + b.v * t,
        by = b.y + b.vy * t + Math.sin(t * 2.1 + b.ph) * 3,
        w = Math.sin(t * 13 + b.ph);
      cx.save();
      cx.translate(bx, by);
      tfxBird(cx, 0, 0, b.z, w);
      cx.stroke();
      cx.restore();
    }
  } else {
    /* montanha sobe do chão */
    var my = (1 - tfxEase(t / 0.9)) * H * 0.3,
      g = cx.createLinearGradient(0, H * 0.5, 0, H);
    g.addColorStop(0, "#0a1226");
    g.addColorStop(1, "#05080f");
    cx.beginPath();
    cx.moveTo(s.rg[0][0], s.rg[0][1] + my);
    for (i = 1; i < s.rg.length; i++) cx.lineTo(s.rg[i][0], s.rg[i][1] + my);
    cx.lineTo(W * 0.8, H * 0.62 + my);
    cx.lineTo(W * 1.1, H * 0.77 + my);
    cx.lineTo(W * 1.1, H * 1.1);
    cx.lineTo(-W * 0.1, H * 1.1);
    cx.closePath();
    cx.fillStyle = g;
    cx.fill();
    cx.strokeStyle = "rgba(140,165,225,.45)";
    cx.lineWidth = 1;
    cx.beginPath();
    cx.moveTo(s.rg[0][0], s.rg[0][1] + my);
    for (i = 1; i < s.rg.length; i++) cx.lineTo(s.rg[i][0], s.rg[i][1] + my);
    cx.lineTo(W * 0.8, H * 0.62 + my);
    cx.lineTo(W * 1.1, H * 0.77 + my);
    cx.stroke();
    /* lobos correm até o topo e uivam para a Lua */
    for (i = s.wolves.length - 1; i >= 0; i--) {
      var w2 = s.wolves[i],
        rt = (t - w2.d) / 1.6;
      if (rt <= 0) continue;
      var d = tfxEase(rt) * w2.stop,
        pos = tfxRidge(s, d, my),
        run = rt < 1,
        howl = run ? 0 : Math.min(1, (rt - 1) * 1.6),
        ph = t * 15 + w2.ph;
      tfxWolf(cx, pos.x, pos.y + 1, pos.g, w2.z, ph, howl, run, t);
      if (howl > 0.6) {
        /* ondas do uivo rumo à Lua */
        var ang = -1.05 + pos.g * 0.3,
          hx = pos.x + Math.cos(-0.2) * w2.z * 0.5,
          hy = pos.y - w2.z * 0.55;
        cx.save();
        cx.strokeStyle = "#cfe0ff";
        cx.lineWidth = 1;
        for (var k = 0; k < 3; k++) {
          var q = (t * 0.9 + k / 3 + i * 0.17) % 1,
            rr = 6 + q * w2.z * 0.9;
          cx.globalAlpha = env * (1 - q) * 0.75 * Math.min(1, (howl - 0.6) * 4);
          cx.beginPath();
          cx.arc(hx + Math.cos(ang) * q * w2.z * 0.5, hy + Math.sin(ang) * q * w2.z * 0.5, rr, ang - 0.6, ang + 0.6);
          cx.stroke();
        }
        cx.restore();
      }
    }
  }
  cx.restore();
}
function coinSwap(next) {
  var done = function () {
    toast(next == "dark" ? "Tema escuro ativado" : "Tema claro ativado");
  };
  if (motionOff()) {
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
    b = $("thm") ? $("thm").getBoundingClientRect() : null,
    ox = b ? b.left + b.width / 2 : W - 40,
    oy = b ? b.top + b.height / 2 : 40,
    R = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy)) + 30,
    dark = next == "dark",
    DUR = 1300,
    TOT = next == "dark" ? 4500 : 3300,
    cv = doc.createElement("canvas"),
    cx = cv.getContext("2d"),
    vt = !!doc.startViewTransition,
    tr = null,
    fin = false,
    applied = false,
    seed = 7,
    rnd = function () {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    },
    pts = [],
    sc = null,
    BH = 0;
  for (var i = 0; i < (dark ? 70 : 46); i++)
    pts.push({
      a: rnd() * Math.PI * 2,
      d: Math.pow(rnd(), 0.7),
      s: 0.8 + rnd() * 2.2,
      ph: rnd() * 6.28,
      v: 0.5 + rnd(),
    });
  BH = Math.min(120, Math.round(H * 0.16));
  sc = tfxInit(W, BH, dark, rnd);
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  cv.id = "coinfx";
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText =
    "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9999;view-transition-name:themefx";
  var ease = function (p) {
    return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  };
  var sk = function () {
    if (tr)
      try {
        tr.skipTransition();
      } catch (e) {}
    cleanup();
  };
  doc.addEventListener("pointerdown", sk, { once: true, capture: true });
  doc.addEventListener("keydown", sk, { once: true });
  var cleanup = function () {
    if (fin) return;
    fin = true;
    doc.removeEventListener("pointerdown", sk, true);
    doc.removeEventListener("keydown", sk);
    if (cv.parentNode) cv.parentNode.removeChild(cv);
    root.classList.remove("tfade", "tvx");
    themeBusy = false;
    if (!applied) applyTheme(next);
    done();
  };
  function body(r, a) {
    /* astro no botão: Sol com raios ou Lua crescente */
    cx.save();
    cx.translate(ox, oy);
    cx.globalAlpha = a;
    if (dark) {
      var g = cx.createRadialGradient(0, 0, 4, 0, 0, r * 2.2);
      g.addColorStop(0, "rgba(190,210,255,.55)");
      g.addColorStop(1, "rgba(190,210,255,0)");
      cx.fillStyle = g;
      cx.beginPath();
      cx.arc(0, 0, r * 2.2, 0, 7);
      cx.fill();
      cx.fillStyle = "#e8eefc";
      cx.beginPath();
      cx.arc(0, 0, r, 0, 7);
      cx.fill();
      cx.globalCompositeOperation = "destination-out";
      cx.beginPath();
      cx.arc(r * 0.45, -r * 0.25, r * 0.85, 0, 7);
      cx.fill();
    } else {
      var g2 = cx.createRadialGradient(0, 0, 2, 0, 0, r * 2.6);
      g2.addColorStop(0, "rgba(255,200,60,.65)");
      g2.addColorStop(1, "rgba(255,200,60,0)");
      cx.fillStyle = g2;
      cx.beginPath();
      cx.arc(0, 0, r * 2.6, 0, 7);
      cx.fill();
      cx.strokeStyle = "#f5a524";
      cx.lineWidth = Math.max(2, r * 0.12);
      cx.lineCap = "round";
      cx.rotate(a * 2.4);
      for (var k = 0; k < 12; k++) {
        cx.rotate(Math.PI / 6);
        cx.beginPath();
        cx.moveTo(r * 1.35, 0);
        cx.lineTo(r * 1.85, 0);
        cx.stroke();
      }
      cx.fillStyle = "#fbbf24";
      cx.beginPath();
      cx.arc(0, 0, r, 0, 7);
      cx.fill();
    }
    cx.restore();
  }
  var run = function () {
    var t0 = performance.now(),
      lock = setTimeout(sk, TOT + 1500);
    (function fr(now) {
      if (fin) {
        clearTimeout(lock);
        return;
      }
      var el = now - t0,
        p = Math.min(1, el / DUR),
        e = ease(p),
        rad = Math.max(0, R * e);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);
      /* cena pequena só no topo da página: nuvens, pássaros / montanha, lobos e Lua (revelada pelo círculo no início) */
      cx.save();
      if (el < DUR) {
        cx.beginPath();
        cx.arc(ox, oy, rad, 0, 7);
        cx.clip();
      }
      cx.beginPath();
      cx.rect(0, 0, W, BH);
      cx.clip();
      tfxScene(cx, sc, el, TOT);
      /* esmaece a base da faixa para a cena não terminar numa linha seca */
      cx.globalCompositeOperation = "destination-out";
      var fg = cx.createLinearGradient(0, BH - 36, 0, BH);
      fg.addColorStop(0, "rgba(0,0,0,0)");
      fg.addColorStop(1, "rgba(0,0,0,1)");
      cx.fillStyle = fg;
      cx.fillRect(0, BH - 36, W, 36);
      cx.restore();
      /* anel de luz na borda do círculo */
      if (rad > 2) {
        cx.save();
        cx.lineWidth = 10 * (1 - p) + 2;
        cx.strokeStyle = dark ? "rgba(160,190,255,.85)" : "rgba(255,190,70,.9)";
        cx.shadowColor = dark ? "#8fb0ff" : "#ffb52e";
        cx.shadowBlur = 28;
        cx.globalAlpha = 1 - p * p;
        cx.beginPath();
        cx.arc(ox, oy, rad, 0, 7);
        cx.stroke();
        cx.restore();
      }
      /* partículas: estrelas (escuro) ou faíscas de luz (claro) dentro da área nova */
      pts.forEach(function (q) {
        var d = q.d * R * 0.95;
        if (d > rad) return;
        var x = ox + Math.cos(q.a) * d,
          y = oy + Math.sin(q.a) * d - (dark ? 0 : (el / 1000) * 40 * q.v),
          age = Math.min(1, (rad - d) / (R * 0.25)),
          tw = dark ? 0.55 + 0.45 * Math.sin(el / 160 + q.ph) : 1,
          al = age * tw * (1 - Math.max(0, p - 0.6) / 0.4);
        if (al <= 0.02) return;
        cx.globalAlpha = al;
        cx.fillStyle = dark ? "#dbe6ff" : "#ffd36b";
        cx.beginPath();
        if (dark) cx.arc(x, y, q.s, 0, 7);
        else cx.rect(x - q.s, y - q.s, q.s * 2, q.s * 2);
        cx.fill();
      });
      cx.globalAlpha = 1;
      /* estrela cadente (só ao escurecer) */
      if (dark && p > 0.2 && p < 0.85) {
        var sp = (p - 0.2) / 0.65,
          sx = W * 0.15 + sp * W * 0.7,
          sy = H * 0.12 + sp * H * 0.3;
        var gr = cx.createLinearGradient(sx, sy, sx - 90, sy - 36);
        gr.addColorStop(0, "rgba(255,255,255,.95)");
        gr.addColorStop(1, "rgba(255,255,255,0)");
        cx.strokeStyle = gr;
        cx.lineWidth = 2.2;
        cx.lineCap = "round";
        cx.beginPath();
        cx.moveTo(sx, sy);
        cx.lineTo(sx - 90, sy - 36);
        cx.stroke();
      }
      /* Sol ou Lua nasce no botão e some */
      var ba = p < 0.15 ? p / 0.15 : p > 0.55 ? Math.max(0, 1 - (p - 0.55) / 0.3) : 1;
      if (ba > 0) body(10 + 26 * Math.min(1, p * 2.2), ba);
      if (el >= TOT) {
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
      root.classList.add("tvx");
      tr = doc.startViewTransition(function () {
        applyTheme(next);
        applied = true;
        doc.body.appendChild(cv);
      });
      tr.ready.then(
        function () {
          try {
            root.animate(
              {
                clipPath: [
                  "circle(0px at " + ox + "px " + oy + "px)",
                  "circle(" + R + "px at " + ox + "px " + oy + "px)",
                ],
              },
              {
                duration: DUR,
                easing: "cubic-bezier(.6,.02,.3,1)",
                pseudoElement: "::view-transition-new(root)",
                fill: "forwards",
              }
            );
          } catch (e) {}
          run();
        },
        function () {
          cleanup();
        }
      );
      tr.finished.then(
        function () {
          tr = null;
          root.classList.remove("tvx");
        },
        cleanup
      );
    } catch (e) {
      vt = false;
      root.classList.remove("tvx");
      doc.body.appendChild(cv);
      applied = false;
      run();
    }
  } else {
    doc.body.appendChild(cv);
    setTimeout(function () {
      if (!fin && !applied) {
        applied = true;
        root.classList.add("tfade");
        applyTheme(next);
      }
    }, DUR * 0.35);
    run();
  }
}
