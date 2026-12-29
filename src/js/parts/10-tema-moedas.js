/* ===== v9: tema com moedas e notas caindo; contadores e gráficos animados ===== */
var NB = String.fromCharCode(160),
  themeBusy = false;
function themeToggle() {
  if (themeBusy) return;
  var next = tm == "dark" ? "light" : "dark";
  coinSwap(next);
}
