// src/js/modules/ui.js
export function shOpen(id) {
  shClose();
  var e = document.getElementById(id);
  if (!e) return;
  if (!e._mk) {
    e._mk = document.createComment("sh");
    e.parentNode.insertBefore(e._mk, e);
  }
  document.body.appendChild(e);
  e.classList.add("sheet");
  document.body.classList.add("sheet-on");
}

export function shClose() {
  document.querySelectorAll(".sheet").forEach(function (e) {
    e.classList.remove("sheet");
    if (e._mk && e._mk.parentNode) e._mk.parentNode.insertBefore(e, e._mk.nextSibling);
  });
  document.body.classList.remove("sheet-on");
}

export function shAll() {
  // Assuming resetC and resetF are defined elsewhere or need to be moved
  // For now, these might need to be imported or refactored
  shClose();
}
