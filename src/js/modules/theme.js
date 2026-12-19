// src/js/modules/theme.js
import { IC } from './utils.js';

export function applyTheme(m, document, $) {
  const tm = m === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", tm);
  var b = $("thm"),
    n = tm === "dark" ? "Mudar para o tema claro" : "Mudar para o tema escuro";
  if (b) {
    b.innerHTML = tm === "dark" ? IC.sun : IC.moon;
    b.title = n;
    b.setAttribute("aria-label", n);
  }
  var mt = document.querySelector("meta[name=theme-color]");
  if (mt) mt.setAttribute("content", tm === "dark" ? "#0a1020" : "#f3f5f9");
}
