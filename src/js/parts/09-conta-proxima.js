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
