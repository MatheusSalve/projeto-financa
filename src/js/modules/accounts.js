// src/js/modules/accounts.js
import { S, put, rem } from './state.js';
import { fmt, dmy, iso, nid, esc } from './utils.js';
import { bic, msg, toast } from './render.js';
import { cobra, paga, vm, idx } from './logic.js';
import { shOpen, shClose } from './ui.js';

// Função auxiliar (deve ser movida ou importada conforme a refatoração avança)
function t0d() {
  var h = new Date();
  return new Date(h.getFullYear(), h.getMonth(), h.getDate());
}

export function dueM(m) {
  return S.contas
    .filter(function (c) {
      return cobra(c, m);
    })
    .map(function (c) {
      return { c: c, m: m, d: vdate(c, m), ok: paga(c, m), v: vm(c, m), aj: hasV(c, m) };
    })
    .sort(function (a, b) {
      return a.d - b.d || String(a.c.nome).localeCompare(String(b.c.nome));
    });
}

export function sumV(a) {
  return a.reduce(function (t, o) {
    return t + o.v;
  }, 0);
}

// ... continuarei movendo as funções relacionadas a contas aqui ...
