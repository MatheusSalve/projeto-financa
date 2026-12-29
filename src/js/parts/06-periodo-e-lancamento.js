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
