/* ===== V2: troca de tema "Amanhecer / Anoitecer" =====
   Um círculo do novo tema se abre a partir do botão de tema. Na borda corre um anel de luz.
   Ao escurecer: a Lua nasce no botão, estrelas acendem e uma estrela cadente cruza o céu.
   Ao clarear: o Sol nasce no botão, com raios girando e partículas de luz subindo.
   Depois do círculo, a cena continua: no claro, nuvens à deriva e pássaros batendo asas;
   no escuro, nuvens, uma montanha que sobe, lobos correndo até o topo e uivando para a Lua.
   Substitui a animação de moedas da V1 (coinSwap). Toque ou tecla pula a animação. */

/* ---- cena animada da troca de tema (claro: nuvens e pássaros; escuro: nuvens, montanha, lobos e Lua) ---- */
var TFX_CLOUD = [[-30, 6, 18], [-10, -7, 24], [16, -3, 22], [38, 6, 16], [4, 9, 20]];
function tfxEase(p) {
  p = Math.max(0, Math.min(1, p));
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
}
function tfxInit(W, H, dark, rnd) {
  var u = 1,
    Z = Math.min(34, W * 0.085),
    s = { W: W, H: H, dark: dark, u: u, clouds: [], birds: [], wolves: [], rg: [], cum: [], tot: 0 },
    i;
  for (i = 0; i < 5; i++)
    s.clouds.push({
      x: rnd() * W * 1.1 - W * 0.1,
      y: H * (0.08 + rnd() * 0.5),
      k: 0.3 + rnd() * 0.28,
      v: 12 + rnd() * 20,
      a: 0.55 + rnd() * 0.4,
    });
  if (!dark)
    for (i = 0; i < 7; i++)
      s.birds.push({
        x: -10 - rnd() * W * 0.45,
        y: H * (0.12 + rnd() * 0.5),
        v: 90 + rnd() * 90,
        vy: -(3 + rnd() * 7),
        z: 3.5 + rnd() * 3,
        ph: rnd() * 6.28,
      });
  if (dark) {
    var f = [[-0.08, 0.9], [0.1, 0.84], [0.28, 0.76], [0.44, 0.68], [0.58, 0.61], [0.68, 0.55]];
    for (i = 0; i < f.length; i++) s.rg.push([f[i][0] * W, f[i][1] * H]);
    s.cum.push(0);
    for (i = 1; i < s.rg.length; i++)
      s.cum.push(
        s.cum[i - 1] + Math.hypot(s.rg[i][0] - s.rg[i - 1][0], s.rg[i][1] - s.rg[i - 1][1])
      );
    s.tot = s.cum[s.cum.length - 1];
    for (i = 0; i < 4; i++)
      s.wolves.push({ d: 0.7 + i * 0.28, stop: 1 - i * 0.15, z: Z * (1 - i * 0.08), ph: rnd() * 6 });
  }
  return s;
}
function tfxRidge(s, d, my) {
  /* ponto e ângulo da crista da montanha na distância d (0..1) */
  var L = Math.max(0, Math.min(1, d)) * s.tot,
    i = 1;
  while (i < s.cum.length - 1 && s.cum[i] < L) i++;
  var a = s.rg[i - 1],
    b = s.rg[i],
    t = (L - s.cum[i - 1]) / (s.cum[i] - s.cum[i - 1] || 1);
  return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t + my, g: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}
var TFX_SPR = {};
function tfxSprite(dark) {
  /* a nuvem é desenhada opaca num canvas à parte; a transparência é aplicada na imagem inteira */
  var k = dark ? "d" : "l";
  if (TFX_SPR[k]) return TFX_SPR[k];
  var c = document.createElement("canvas"),
    g = c.getContext("2d"),
    p;
  c.width = 180;
  c.height = 100;
  g.translate(90, 48);
  if (dark) {
    g.fillStyle = "#6a7fb4";
    for (p = 0; p < TFX_CLOUD.length; p++) {
      g.beginPath();
      g.arc(TFX_CLOUD[p][0], TFX_CLOUD[p][1] - 2, TFX_CLOUD[p][2], 0, 7);
      g.fill();
    }
    g.fillStyle = "#26325a";
  } else {
    g.fillStyle = "#b9cbe6";
    for (p = 0; p < TFX_CLOUD.length; p++) {
      g.beginPath();
      g.arc(TFX_CLOUD[p][0], TFX_CLOUD[p][1] + 2.5, TFX_CLOUD[p][2], 0, 7);
      g.fill();
    }
    g.fillRect(-48, 10, 98, 18);
    g.fillStyle = "#ffffff";
  }
  for (p = 0; p < TFX_CLOUD.length; p++) {
    g.beginPath();
    g.arc(TFX_CLOUD[p][0], TFX_CLOUD[p][1], TFX_CLOUD[p][2], 0, 7);
    g.fill();
  }
  g.fillRect(-48, 8, 98, 18);
  return (TFX_SPR[k] = c);
}
function tfxCloud(cx, x, y, k, al, dark) {
  cx.save();
  cx.globalAlpha *= al * (dark ? 0.7 : 0.9);
  cx.drawImage(tfxSprite(dark), x - 90 * k, y - 48 * k, 180 * k, 100 * k);
  cx.restore();
}
function tfxBird(cx, x, y, z, w) {
  var tip = -w * z,
    ctl = -w * z * 0.3 - z * 0.4;
  cx.beginPath();
  cx.moveTo(-z, tip);
  cx.quadraticCurveTo(-z * 0.45, ctl, 0, 0);
  cx.quadraticCurveTo(z * 0.45, ctl, z, tip);
}
function tfxWolf(cx, x, y, ang, sz, ph, howl, run, t) {
  var pass, i;
  for (pass = 0; pass < 2; pass++) {
    var col = pass == 0 ? "rgba(165,190,245,.7)" : "#04060d",
      ex = pass == 0 ? 0.03 : 0;
    cx.save();
    cx.translate(x, y);
    cx.rotate(ang * (1 - 0.7 * howl));
    cx.scale(sz, sz);
    cx.fillStyle = col;
    cx.strokeStyle = col;
    cx.lineCap = "round";
    cx.lineJoin = "round";
    cx.translate(0, run ? -Math.abs(Math.sin(ph)) * 0.035 : 0);
    /* pernas */
    var hx = [0.22, 0.28, -0.2, -0.27],
      of = [0, 0.6, 3.14, 3.7],
      st = [0.1, -0.06, 0.08, -0.12];
    for (i = 0; i < 4; i++) {
      var th = run ? Math.sin(ph + of[i]) * 0.8 : st[i],
        lift = run ? Math.max(0, Math.cos(ph + of[i])) * 0.07 : 0,
        kx = hx[i] + Math.sin(th) * 0.13,
        ky = -0.24 + Math.cos(th) * 0.13,
        fx = kx + Math.sin(th * 0.4 - 0.35) * 0.12,
        fy = Math.min(0, ky + Math.cos(th * 0.4 - 0.35) * 0.12 - lift);
      cx.lineWidth = 0.055 + ex;
      cx.beginPath();
      cx.moveTo(hx[i], -0.26);
      cx.lineTo(kx, ky);
      cx.lineTo(fx, fy);
      cx.stroke();
    }
    /* corpo */
    cx.lineWidth = ex;
    cx.beginPath();
    cx.ellipse(0, -0.31, 0.35, 0.12, 0, 0, 7);
    cx.fill();
    if (ex) cx.stroke();
    cx.beginPath();
    cx.ellipse(0.2, -0.3, 0.14, 0.15, 0, 0, 7);
    cx.fill();
    if (ex) cx.stroke();
    /* cauda */
    cx.lineWidth = 0.075 + ex;
    cx.beginPath();
    cx.moveTo(-0.32, -0.33);
    cx.quadraticCurveTo(
      -0.5 + 0.05 * howl,
      -0.36 + 0.16 * howl,
      -0.62 + 0.1 * howl,
      -0.27 + 0.2 * howl + (run ? Math.sin(ph * 2) * 0.02 : 0)
    );
    cx.stroke();
    /* cabeça */
    cx.save();
    cx.translate(0.3, -0.36);
    cx.rotate(-howl * 1.0 + (run ? Math.sin(ph) * 0.05 : 0));
    cx.lineWidth = ex;
    cx.beginPath();
    cx.moveTo(-0.04, -0.1);
    cx.lineTo(0.16, -0.1);
    cx.lineTo(0.16, 0.08);
    cx.lineTo(-0.08, 0.1);
    cx.closePath();
    cx.fill();
    if (ex) cx.stroke();
    cx.beginPath();
    cx.ellipse(0.2, -0.02, 0.1, 0.075, 0, 0, 7);
    cx.fill();
    if (ex) cx.stroke();
    cx.beginPath();
    cx.moveTo(0.24, -0.07);
    cx.lineTo(0.42, -0.03);
    cx.lineTo(0.42, 0.015);
    cx.lineTo(0.24, 0.05);
    cx.closePath();
    cx.fill();
    if (ex) cx.stroke();
    var jw = 0.06 * howl * (0.7 + 0.3 * Math.sin(t * 9));
    cx.beginPath();
    cx.moveTo(0.22, 0.03);
    cx.lineTo(0.38, 0.02 + jw);
    cx.lineTo(0.38, 0.05 + jw);
    cx.lineTo(0.22, 0.07);
    cx.closePath();
    cx.fill();
    if (ex) cx.stroke();
    cx.beginPath();
    cx.moveTo(0.14, -0.07);
    cx.lineTo(0.17, -0.2);
    cx.lineTo(0.25, -0.06);
    cx.closePath();
    cx.fill();
    if (ex) cx.stroke();
    cx.restore();
    cx.restore();
  }
}
function tfxScene(cx, s, el, TOT) {
  var t = el / 1000,
    W = s.W,
    H = s.H,
    u = s.u,
    i,
    env = el > TOT - 700 ? Math.max(0, (TOT - el) / 700) : 1;
  cx.save();
  cx.globalAlpha = env;
  if (s.dark) {
    /* Lua grande */
    var ma = Math.min(1, t / 0.9),
      mx = W * 0.8,
      my0 = H * 0.2,
      mr = 12 * (0.85 + 0.15 * ma),
      gl = cx.createRadialGradient(mx, my0, mr * 0.6, mx, my0, mr * 3.2);
    gl.addColorStop(0, "rgba(200,215,255,.45)");
    gl.addColorStop(1, "rgba(200,215,255,0)");
    cx.globalAlpha = env * ma;
    cx.fillStyle = gl;
    cx.beginPath();
    cx.arc(mx, my0, mr * 3.2, 0, 7);
    cx.fill();
    cx.fillStyle = "#eef3ff";
    cx.beginPath();
    cx.arc(mx, my0, mr, 0, 7);
    cx.fill();
    cx.fillStyle = "rgba(150,165,205,.35)";
    [[-0.3, -0.2, 0.2], [0.25, 0.15, 0.25], [-0.1, 0.4, 0.13]].forEach(function (c) {
      cx.beginPath();
      cx.arc(mx + c[0] * mr, my0 + c[1] * mr, c[2] * mr, 0, 7);
      cx.fill();
    });
    cx.globalAlpha = env;
  }
  /* nuvens à deriva */
  for (i = 0; i < s.clouds.length; i++) {
    var c = s.clouds[i],
      cxp = ((c.x + c.v * t + 120) % (W + 240)) - 120;
    tfxCloud(cx, cxp, c.y, c.k, c.a, s.dark);
  }
  if (!s.dark) {
    /* pássaros */
    cx.strokeStyle = "#16233c";
    cx.lineWidth = 1.4;
    cx.lineCap = "round";
    cx.lineJoin = "round";
    for (i = 0; i < s.birds.length; i++) {
      var b = s.birds[i],
        bx = b.x + b.v * t,
        by = b.y + b.vy * t + Math.sin(t * 2.1 + b.ph) * 3,
        w = Math.sin(t * 13 + b.ph);
      cx.save();
      cx.translate(bx, by);
      tfxBird(cx, 0, 0, b.z, w);
      cx.stroke();
      cx.restore();
    }
  } else {
    /* montanha sobe do chão */
    var my = (1 - tfxEase(t / 0.9)) * H * 0.3,
      g = cx.createLinearGradient(0, H * 0.5, 0, H);
    g.addColorStop(0, "#0a1226");
    g.addColorStop(1, "#05080f");
    cx.beginPath();
    cx.moveTo(s.rg[0][0], s.rg[0][1] + my);
    for (i = 1; i < s.rg.length; i++) cx.lineTo(s.rg[i][0], s.rg[i][1] + my);
    cx.lineTo(W * 0.8, H * 0.62 + my);
    cx.lineTo(W * 1.1, H * 0.77 + my);
    cx.lineTo(W * 1.1, H * 1.1);
    cx.lineTo(-W * 0.1, H * 1.1);
    cx.closePath();
    cx.fillStyle = g;
    cx.fill();
    cx.strokeStyle = "rgba(140,165,225,.45)";
    cx.lineWidth = 1;
    cx.beginPath();
    cx.moveTo(s.rg[0][0], s.rg[0][1] + my);
    for (i = 1; i < s.rg.length; i++) cx.lineTo(s.rg[i][0], s.rg[i][1] + my);
    cx.lineTo(W * 0.8, H * 0.62 + my);
    cx.lineTo(W * 1.1, H * 0.77 + my);
    cx.stroke();
    /* lobos correm até o topo e uivam para a Lua */
    for (i = s.wolves.length - 1; i >= 0; i--) {
      var w2 = s.wolves[i],
        rt = (t - w2.d) / 1.6;
      if (rt <= 0) continue;
      var d = tfxEase(rt) * w2.stop,
        pos = tfxRidge(s, d, my),
        run = rt < 1,
        howl = run ? 0 : Math.min(1, (rt - 1) * 1.6),
        ph = t * 15 + w2.ph;
      tfxWolf(cx, pos.x, pos.y + 1, pos.g, w2.z, ph, howl, run, t);
      if (howl > 0.6) {
        /* ondas do uivo rumo à Lua */
        var ang = -1.05 + pos.g * 0.3,
          hx = pos.x + Math.cos(-0.2) * w2.z * 0.5,
          hy = pos.y - w2.z * 0.55;
        cx.save();
        cx.strokeStyle = "#cfe0ff";
        cx.lineWidth = 1;
        for (var k = 0; k < 3; k++) {
          var q = (t * 0.9 + k / 3 + i * 0.17) % 1,
            rr = 6 + q * w2.z * 0.9;
          cx.globalAlpha = env * (1 - q) * 0.75 * Math.min(1, (howl - 0.6) * 4);
          cx.beginPath();
          cx.arc(hx + Math.cos(ang) * q * w2.z * 0.5, hy + Math.sin(ang) * q * w2.z * 0.5, rr, ang - 0.6, ang + 0.6);
          cx.stroke();
        }
        cx.restore();
      }
    }
  }
  cx.restore();
}
function coinSwap(next) {
  var done = function () {
    toast(next == "dark" ? "Tema escuro ativado" : "Tema claro ativado");
  };
  if (motionOff()) {
    applyTheme(next);
    done();
    return;
  }
  themeBusy = true;
  var doc = document,
    root = doc.documentElement,
    W = innerWidth,
    H = innerHeight,
    dpr = Math.min(2, devicePixelRatio || 1),
    b = $("thm") ? $("thm").getBoundingClientRect() : null,
    ox = b ? b.left + b.width / 2 : W - 40,
    oy = b ? b.top + b.height / 2 : 40,
    R = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy)) + 30,
    dark = next == "dark",
    DUR = 1300,
    TOT = next == "dark" ? 4500 : 3300,
    cv = doc.createElement("canvas"),
    cx = cv.getContext("2d"),
    vt = !!doc.startViewTransition,
    tr = null,
    fin = false,
    applied = false,
    seed = 7,
    rnd = function () {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    },
    pts = [],
    sc = null,
    BH = 0;
  for (var i = 0; i < (dark ? 70 : 46); i++)
    pts.push({
      a: rnd() * Math.PI * 2,
      d: Math.pow(rnd(), 0.7),
      s: 0.8 + rnd() * 2.2,
      ph: rnd() * 6.28,
      v: 0.5 + rnd(),
    });
  BH = Math.min(120, Math.round(H * 0.16));
  sc = tfxInit(W, BH, dark, rnd);
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  cv.id = "coinfx";
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText =
    "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9999;view-transition-name:themefx";
  var ease = function (p) {
    return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  };
  var sk = function () {
    if (tr)
      try {
        tr.skipTransition();
      } catch (e) {}
    cleanup();
  };
  doc.addEventListener("pointerdown", sk, { once: true, capture: true });
  doc.addEventListener("keydown", sk, { once: true });
  var cleanup = function () {
    if (fin) return;
    fin = true;
    doc.removeEventListener("pointerdown", sk, true);
    doc.removeEventListener("keydown", sk);
    if (cv.parentNode) cv.parentNode.removeChild(cv);
    root.classList.remove("tfade", "tvx");
    themeBusy = false;
    if (!applied) applyTheme(next);
    done();
  };
  function body(r, a) {
    /* astro no botão: Sol com raios ou Lua crescente */
    cx.save();
    cx.translate(ox, oy);
    cx.globalAlpha = a;
    if (dark) {
      var g = cx.createRadialGradient(0, 0, 4, 0, 0, r * 2.2);
      g.addColorStop(0, "rgba(190,210,255,.55)");
      g.addColorStop(1, "rgba(190,210,255,0)");
      cx.fillStyle = g;
      cx.beginPath();
      cx.arc(0, 0, r * 2.2, 0, 7);
      cx.fill();
      cx.fillStyle = "#e8eefc";
      cx.beginPath();
      cx.arc(0, 0, r, 0, 7);
      cx.fill();
      cx.globalCompositeOperation = "destination-out";
      cx.beginPath();
      cx.arc(r * 0.45, -r * 0.25, r * 0.85, 0, 7);
      cx.fill();
    } else {
      var g2 = cx.createRadialGradient(0, 0, 2, 0, 0, r * 2.6);
      g2.addColorStop(0, "rgba(255,200,60,.65)");
      g2.addColorStop(1, "rgba(255,200,60,0)");
      cx.fillStyle = g2;
      cx.beginPath();
      cx.arc(0, 0, r * 2.6, 0, 7);
      cx.fill();
      cx.strokeStyle = "#f5a524";
      cx.lineWidth = Math.max(2, r * 0.12);
      cx.lineCap = "round";
      cx.rotate(a * 2.4);
      for (var k = 0; k < 12; k++) {
        cx.rotate(Math.PI / 6);
        cx.beginPath();
        cx.moveTo(r * 1.35, 0);
        cx.lineTo(r * 1.85, 0);
        cx.stroke();
      }
      cx.fillStyle = "#fbbf24";
      cx.beginPath();
      cx.arc(0, 0, r, 0, 7);
      cx.fill();
    }
    cx.restore();
  }
  var run = function () {
    var t0 = performance.now(),
      lock = setTimeout(sk, TOT + 1500);
    (function fr(now) {
      if (fin) {
        clearTimeout(lock);
        return;
      }
      var el = now - t0,
        p = Math.min(1, el / DUR),
        e = ease(p),
        rad = Math.max(0, R * e);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);
      /* cena pequena só no topo da página: nuvens, pássaros / montanha, lobos e Lua (revelada pelo círculo no início) */
      cx.save();
      if (el < DUR) {
        cx.beginPath();
        cx.arc(ox, oy, rad, 0, 7);
        cx.clip();
      }
      cx.beginPath();
      cx.rect(0, 0, W, BH);
      cx.clip();
      tfxScene(cx, sc, el, TOT);
      /* esmaece a base da faixa para a cena não terminar numa linha seca */
      cx.globalCompositeOperation = "destination-out";
      var fg = cx.createLinearGradient(0, BH - 36, 0, BH);
      fg.addColorStop(0, "rgba(0,0,0,0)");
      fg.addColorStop(1, "rgba(0,0,0,1)");
      cx.fillStyle = fg;
      cx.fillRect(0, BH - 36, W, 36);
      cx.restore();
      /* anel de luz na borda do círculo */
      if (rad > 2) {
        cx.save();
        cx.lineWidth = 10 * (1 - p) + 2;
        cx.strokeStyle = dark ? "rgba(160,190,255,.85)" : "rgba(255,190,70,.9)";
        cx.shadowColor = dark ? "#8fb0ff" : "#ffb52e";
        cx.shadowBlur = 28;
        cx.globalAlpha = 1 - p * p;
        cx.beginPath();
        cx.arc(ox, oy, rad, 0, 7);
        cx.stroke();
        cx.restore();
      }
      /* partículas: estrelas (escuro) ou faíscas de luz (claro) dentro da área nova */
      pts.forEach(function (q) {
        var d = q.d * R * 0.95;
        if (d > rad) return;
        var x = ox + Math.cos(q.a) * d,
          y = oy + Math.sin(q.a) * d - (dark ? 0 : (el / 1000) * 40 * q.v),
          age = Math.min(1, (rad - d) / (R * 0.25)),
          tw = dark ? 0.55 + 0.45 * Math.sin(el / 160 + q.ph) : 1,
          al = age * tw * (1 - Math.max(0, p - 0.6) / 0.4);
        if (al <= 0.02) return;
        cx.globalAlpha = al;
        cx.fillStyle = dark ? "#dbe6ff" : "#ffd36b";
        cx.beginPath();
        if (dark) cx.arc(x, y, q.s, 0, 7);
        else cx.rect(x - q.s, y - q.s, q.s * 2, q.s * 2);
        cx.fill();
      });
      cx.globalAlpha = 1;
      /* estrela cadente (só ao escurecer) */
      if (dark && p > 0.2 && p < 0.85) {
        var sp = (p - 0.2) / 0.65,
          sx = W * 0.15 + sp * W * 0.7,
          sy = H * 0.12 + sp * H * 0.3;
        var gr = cx.createLinearGradient(sx, sy, sx - 90, sy - 36);
        gr.addColorStop(0, "rgba(255,255,255,.95)");
        gr.addColorStop(1, "rgba(255,255,255,0)");
        cx.strokeStyle = gr;
        cx.lineWidth = 2.2;
        cx.lineCap = "round";
        cx.beginPath();
        cx.moveTo(sx, sy);
        cx.lineTo(sx - 90, sy - 36);
        cx.stroke();
      }
      /* Sol ou Lua nasce no botão e some */
      var ba = p < 0.15 ? p / 0.15 : p > 0.55 ? Math.max(0, 1 - (p - 0.55) / 0.3) : 1;
      if (ba > 0) body(10 + 26 * Math.min(1, p * 2.2), ba);
      if (el >= TOT) {
        clearTimeout(lock);
        if (tr)
          try {
            tr.skipTransition();
          } catch (e) {}
        cleanup();
        return;
      }
      requestAnimationFrame(fr);
    })(t0);
  };
  if (vt) {
    try {
      root.classList.add("tvx");
      tr = doc.startViewTransition(function () {
        applyTheme(next);
        applied = true;
        doc.body.appendChild(cv);
      });
      tr.ready.then(
        function () {
          try {
            root.animate(
              {
                clipPath: [
                  "circle(0px at " + ox + "px " + oy + "px)",
                  "circle(" + R + "px at " + ox + "px " + oy + "px)",
                ],
              },
              {
                duration: DUR,
                easing: "cubic-bezier(.6,.02,.3,1)",
                pseudoElement: "::view-transition-new(root)",
                fill: "forwards",
              }
            );
          } catch (e) {}
          run();
        },
        function () {
          cleanup();
        }
      );
      tr.finished.then(
        function () {
          tr = null;
          root.classList.remove("tvx");
        },
        cleanup
      );
    } catch (e) {
      vt = false;
      root.classList.remove("tvx");
      doc.body.appendChild(cv);
      applied = false;
      run();
    }
  } else {
    doc.body.appendChild(cv);
    setTimeout(function () {
      if (!fin && !applied) {
        applied = true;
        root.classList.add("tfade");
        applyTheme(next);
      }
    }, DUR * 0.35);
    run();
  }
}
