/* ===== Versões automáticas dos dados (rede de segurança) ===== */
var SNK = "fluxosnap",
  SNKEYS = ["lanc", "contas", "folgas", "pagos", "orc", "metas", "cfg", "vals"];
function snapRead() {
  try {
    var r = JSON.parse(localStorage.getItem(SNK) || "[]");
    return Array.isArray(r)
      ? r.filter(function (x) {
          return x && typeof x.d == "string";
        })
      : [];
  } catch (e) {
    return [];
  }
}
function snapTake(force) {
  try {
    var o = {};
    SNKEYS.forEach(function (k) {
      o[k] = S[k] || [];
    });
    if (!o.lanc.length && !o.contas.length) return;
    var d = JSON.stringify(o),
      l = snapRead(),
      u = l[0];
    if (u && u.d == d) return;
    if (!force && u && Date.now() - u.t < 4 * 36e5) return;
    l.unshift({ t: Date.now(), d: d });
    l = l.slice(0, 8);
    while (l.length) {
      try {
        localStorage.setItem(SNK, JSON.stringify(l));
        break;
      } catch (e) {
        l.pop();
      }
    }
    snapUI();
  } catch (e) {}
}
function snapUI() {
  var el = $("snl");
  if (!el) return;
  var l = snapRead();
  el.innerHTML = l.length
    ? l
        .map(function (s, i) {
          var o = {};
          try {
            o = JSON.parse(s.d);
          } catch (e) {}
          var dt = new Date(s.t);
          return (
            '<div class="li"><div class="d">' +
            dmy(iso(dt)) +
            " às " +
            ("0" + dt.getHours()).slice(-2) +
            ":" +
            ("0" + dt.getMinutes()).slice(-2) +
            "<small>" +
            (o.lanc || []).length +
            " lançamentos · " +
            (o.contas || []).length +
            ' contas</small></div><button class="g sm" data-x="snr" data-i="' +
            i +
            '">Restaurar</button></div>'
          );
        })
        .join("")
    : "<small>Ainda não há versões. A primeira é guardada sozinha em instantes.</small>";
}
function snapRestore(i) {
  var s = snapRead()[i];
  if (!s) return;
  var o;
  try {
    o = JSON.parse(s.d);
  } catch (e) {
    return;
  }
  snapTake(true);
  SNKEYS.forEach(function (k) {
    var ids = {};
    (o[k] || []).forEach(function (x) {
      if (x && x.id) {
        ids[x.id] = 1;
        put(k, x);
      }
    });
    (S[k] || []).slice().forEach(function (x) {
      if (x && x.id && !ids[x.id]) rem(k, x.id);
    });
  });
  toast("Versão restaurada. O que havia antes ficou guardado em Versões automáticas.");
}
setTimeout(function () {
  snapTake(false);
  snapUI();
}, 6000);
setInterval(function () {
  snapTake(false);
}, 600000);
document.addEventListener("visibilitychange", function () {
  if (document.hidden) snapTake(false);
});
if ($("d-bk"))
  $("d-bk").addEventListener("toggle", function () {
    snapUI();
  });

/* ===== Animações: liga/desliga ===== */
function animApply() {
  document.documentElement.classList.toggle("noanim", !!ANOFF);
  if ($("anm")) $("anm").checked = !ANOFF;
}
animApply();
if ($("anm"))
  $("anm").addEventListener("change", function () {
    ANOFF = !this.checked;
    try {
      localStorage.setItem("fluxoan", ANOFF ? "0" : "1");
    } catch (e) {}
    animApply();
    toast(ANOFF ? "Animações desligadas" : "Animações ligadas");
    render();
  });
