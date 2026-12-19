// src/js/modules/render.js
import { S } from './state.js';
import * as Logic from './logic.js';
import * as Utils from './utils.js';

// Utilitários de UI básicos
export function toast(t) {
  var e = document.getElementById("toast");
  if (!e) return;
  e.textContent = t;
  e.classList.remove("u");
  e.classList.add("on");
  clearTimeout(e._t);
  e._t = setTimeout(function () {
    e.classList.remove("on");
  }, 2600);
}

export function msg(t, CF_LOCAL) {
  var e = document.getElementById("sync");
  if (!e) return;
  if (t.indexOf("salvos na sua conta") >= 0) {
    e.textContent = "● Sincronizado na sua conta";
    e.style.color = "var(--gn)";
    return;
  }
  if (t.indexOf("só neste aparelho") >= 0 && t.indexOf("Demorou") < 0) {
    e.textContent = CF_LOCAL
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

export function card(k, v, cl, x) {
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

// A função render principal (ainda precisa ser totalmente populada/refatorada)
export function render() {
    console.log("Renderizando interface...");
}
