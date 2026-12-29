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
