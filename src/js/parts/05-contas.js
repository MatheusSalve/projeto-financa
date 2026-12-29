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
