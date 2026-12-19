// src/js/modules/logic.js
import { S } from './state.js';
import { iso } from './utils.js';

export function cobra(c, m) {
  var p = c.ini.split("-"),
    d = m - ((+p[0] - 2027) * 12 + +p[1]);
  return d >= 0 && (c.n == 0 || d < c.n);
}

export function cyc(m, META, RES, DIA) {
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
  // Nota: vm precisa estar disponível no escopo ou ser importado/passado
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

export function sums(i, C) {
  var r = { ganho: 0, gasto: 0, reserva: 0, usoreserva: 0 };
  S.lanc.forEach(function (e) {
    if (idx(e.data, C) == i) r[e.tipo] += e.valor;
  });
  return r;
}

export function idx(d, C, NP) {
  for (var i = 0; i < NP; i++) {
    if (d >= C[i].s && d <= C[i].e) return i;
  }
  return d < C[0].s ? 0 : NP - 1;
}

export function paga(c, m) {
  return S.pagos.some(function (p) {
    return p.id == c.id + "_" + m;
  });
}
