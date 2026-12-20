/* ASHWOOD - graphics helpers. Textures and sprites are painted at load time. */
(function () {
  var A = window.ASH = window.ASH || {};
  var G = A.GFX = A.GFX || { tex: {}, sprite: {} };

  G.lcg = function (seed) {
    return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  };

  /* vertical linear gradient from y0 to y1 */
  function lg(x, y0, y1, stops) {
    var g = x.createLinearGradient(0, y0, 0, y1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }
  /* horizontal linear gradient from x0 to x1 */
  function hg(x, x0, x1, stops) {
    var g = x.createLinearGradient(x0, 0, x1, 0);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }
  /* radial gradient */
  function rg(x, cx, cy, r0, r1, stops) {
    var g = x.createRadialGradient(cx, cy, r0, cx, cy, r1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }
  /* rounded rectangle path */
  function rr(x, a, b, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    x.beginPath();
    x.moveTo(a + r, b);
    x.lineTo(a + w - r, b); x.quadraticCurveTo(a + w, b, a + w, b + r);
    x.lineTo(a + w, b + h - r); x.quadraticCurveTo(a + w, b + h, a + w - r, b + h);
    x.lineTo(a + r, b + h); x.quadraticCurveTo(a, b + h, a, b + h - r);
    x.lineTo(a, b + r); x.quadraticCurveTo(a, b, a + r, b);
    x.closePath();
  }
  /* ellipse path */
  function ell(x, cx, cy, rx, ry, rot) {
    x.beginPath(); x.ellipse(cx, cy, rx, ry, rot || 0, 0, Math.PI * 2);
  }
  /* polygon path from [[x,y],...] */
  function poly(x, pts) {
    x.beginPath();
    for (var i = 0; i < pts.length; i++) { if (i) x.lineTo(pts[i][0], pts[i][1]); else x.moveTo(pts[i][0], pts[i][1]); }
    x.closePath();
  }
  /* soft ground shadow */
  function sh(x, cx, rx, a) {
    x.fillStyle = rg(x, cx, 247, 2, rx, [[0, 'rgba(0,0,0,' + (a || 0.42) + ')'], [1, 'rgba(0,0,0,0)']]);
    ell(x, cx, 247, rx, rx * 0.22, 0); x.fill();
  }
  /* warm or coloured glow */
  function glow(x, cx, cy, r, rgb, a) {
    x.save();
    x.globalCompositeOperation = 'lighter';
    x.fillStyle = rg(x, cx, cy, 0, r, [[0, 'rgba(' + rgb + ',' + a + ')'], [0.45, 'rgba(' + rgb + ',' + (a * 0.35) + ')'], [1, 'rgba(' + rgb + ',0)']]);
    x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
    x.restore();
  }
  /* fleck noise over a rectangle */
  function fleck(x, rnd, n, x0, y0, w, h, al) {
    for (var i = 0; i < n; i++) {
      x.fillStyle = 'rgba(' + (rnd() < 0.5 ? '0,0,0,' : '255,255,255,') + (al * (0.3 + rnd() * 0.7)).toFixed(3) + ')';
      x.fillRect(x0 + rnd() * w, y0 + rnd() * h, 1 + (rnd() * 2 | 0), 1);
    }
  }

  G.lg = lg; G.hg = hg; G.rg = rg; G.rr = rr; G.ell = ell; G.poly = poly; G.sh = sh; G.glow = glow; G.fleck = fleck;
})();
