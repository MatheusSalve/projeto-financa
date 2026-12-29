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
