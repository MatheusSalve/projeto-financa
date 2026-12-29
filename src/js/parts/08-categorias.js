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
