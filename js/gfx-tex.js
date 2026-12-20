/* ASHWOOD - procedural wall and floor textures (128-unit art, painted at 256 px) */
(function () {
  var A = window.ASH, G = A.GFX, T = G.tex;
  var lcg = G.lcg, lg = G.lg, hg = G.hg, rg = G.rg, rr = G.rr, ell = G.ell, poly = G.poly, fleck = G.fleck;
  var S = 128;

  function vfill(x, stops, y0, y1) {
    y0 = y0 || 0; y1 = y1 == null ? S : y1;
    x.fillStyle = lg(x, y0, y1, stops); x.fillRect(0, y0, S, y1 - y0);
  }
  /* fine film grain: dark and light single pixels */
  function grain(x, rnd, n, al, x0, y0, w, h) {
    x0 = x0 || 0; y0 = y0 || 0; w = w || S; h = h || S;
    for (var i = 0; i < n; i++) {
      var l = rnd() < 0.5 ? 0 : 255;
      x.fillStyle = 'rgba(' + l + ',' + l + ',' + l + ',' + (al * (0.3 + rnd() * 0.7)).toFixed(3) + ')';
      x.fillRect(x0 + rnd() * w, y0 + rnd() * h, 1, 1);
    }
  }
  /* soft stains and light patches, like age and damp */
  function clouds(x, rnd, n, dark, light, rmin, rmax, x0, y0, w, h) {
    x0 = x0 || 0; y0 = y0 || 0; w = w || S; h = h || S;
    for (var i = 0; i < n; i++) {
      var cx = x0 + rnd() * w, cy = y0 + rnd() * h, r = rmin + rnd() * (rmax - rmin);
      x.fillStyle = rg(x, cx, cy, r * 0.15, r, [[0, rnd() < 0.58 ? dark : light], [0.6, 'rgba(0,0,0,0.02)'], [1, 'rgba(0,0,0,0)']]);
      x.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
  }
  /* irregular crack with a thin branch */
  function crack(x, rnd, sx, sy, len, col) {
    x.strokeStyle = col || 'rgba(12,18,15,0.6)'; x.lineWidth = 1;
    x.beginPath(); x.moveTo(sx, sy);
    var px = sx, py = sy;
    for (var i = 0; i < len; i++) {
      px += rnd() * 12 - 6; py += 5 + rnd() * 7;
      x.lineTo(px, py);
      if (rnd() < 0.35) { x.moveTo(px, py); x.lineTo(px + rnd() * 12 - 6, py + 4 + rnd() * 5); x.moveTo(px, py); }
    }
    x.stroke();
  }

  /* ---------- lobby plaster with wood wainscot ---------- */
  T.plaster = function (x, v) {
    var rnd = lcg(v ? 991 : 227);
    // old lime plaster, painted a faded institutional green
    vfill(x, [[0, '#8fa091'], [0.3, '#788c80'], [0.6, '#62786c'], [1, '#4e6256']]);
    clouds(x, rnd, 34, 'rgba(30,44,36,0.16)', 'rgba(198,210,190,0.13)', 8, 30, 0, 0, S, 82);
    // roller mottling: soft vertical bands
    for (var i = 0; i < 16; i++) {
      var bx = rnd() * S, bw = 3 + rnd() * 8;
      x.fillStyle = lg(x, 0, 82, [[0, rnd() < 0.5 ? 'rgba(40,54,46,0.08)' : 'rgba(180,196,176,0.07)'], [1, 'rgba(0,0,0,0)']]);
      x.fillRect(bx, 0, bw, 82);
    }
    // damp runs down from the ceiling
    for (i = 0; i < 12; i++) {
      var dx = rnd() * S, dl = 14 + rnd() * 54, dw = 1.2 + rnd() * 3;
      x.fillStyle = lg(x, 0, dl, [[0, 'rgba(24,36,30,0.52)'], [0.55, 'rgba(28,42,34,0.2)'], [1, 'rgba(28,42,34,0)']]);
      x.fillRect(dx, 0, dw, dl);
    }
    grain(x, rnd, 2600, 0.1, 0, 0, S, 82);
    crack(x, rnd, 20 + rnd() * 30, 6, 6);
    // tongue-and-groove wainscot, painted dark green
    x.fillStyle = lg(x, 82, 120, [[0, '#4b6156'], [0.14, '#394f45'], [0.6, '#2c4038'], [1, '#1f2e28']]);
    x.fillRect(0, 82, S, 38);
    for (i = 0; i < 4; i++) {
      var px = i * 32;
      x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(px, 82, 1.6, 38);
      x.fillStyle = 'rgba(255,255,255,0.08)'; x.fillRect(px + 2, 86, 1.4, 30);
      x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(px + 29, 82, 2.4, 38);
      // recessed panel with bevel
      x.fillStyle = 'rgba(0,0,0,0.22)'; rr(x, px + 6, 89, 20, 25, 1.5); x.fill();
      x.strokeStyle = 'rgba(255,255,255,0.1)'; x.lineWidth = 1; x.strokeRect(px + 6.5, 89.5, 19, 24);
      x.strokeStyle = 'rgba(0,0,0,0.3)'; x.strokeRect(px + 8.5, 91.5, 15, 20);
    }
    // chair rail: stained oak
    x.fillStyle = lg(x, 76, 84, [[0, '#8a7456'], [0.35, '#56432f'], [0.8, '#32251a'], [1, '#18120d']]);
    x.fillRect(0, 76, S, 8);
    x.fillStyle = 'rgba(255,238,206,0.22)'; x.fillRect(0, 76, S, 1);
    x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(0, 82, S, 1.6);
    // skirting board
    x.fillStyle = lg(x, 118, 128, [[0, '#30271e'], [0.3, '#221b14'], [1, '#0d0b08']]);
    x.fillRect(0, 118, S, 10);
    x.fillStyle = 'rgba(255,255,255,0.1)'; x.fillRect(0, 118, S, 1);
    x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(0, 120.5, S, 1);
    // scuffs near the floor line
    for (i = 0; i < 22; i++) { x.fillStyle = 'rgba(200,206,190,0.08)'; x.fillRect(rnd() * S, 104 + rnd() * 12, 2 + rnd() * 8, 1); }
    if (v) {
      // plaster fallen away: laths, brick and a ragged shadowed edge
      x.fillStyle = 'rgba(8,12,10,0.35)'; poly(x, [[66, 18], [94, 13], [115, 30], [112, 57], [89, 66], [68, 49]]); x.fill();
      x.fillStyle = '#6e5f4e'; poly(x, [[66, 14], [92, 10], [112, 26], [110, 52], [88, 60], [68, 44]]); x.fill();
      for (var r = 0; r < 6; r++) for (var c = 0; c < 5; c++) {
        var bx2 = 70 + c * 8.5 + (r % 2) * 4, by2 = 22 + r * 6;
        if (bx2 > 108 || by2 > 56) continue;
        x.fillStyle = 'rgba(' + (128 + rnd() * 30 | 0) + ',' + (70 + rnd() * 18 | 0) + ',' + (52 + rnd() * 12 | 0) + ',0.8)';
        x.fillRect(bx2, by2, 7, 4.4);
      }
      // horizontal laths where mortar is gone
      x.strokeStyle = 'rgba(40,30,22,0.8)'; x.lineWidth = 1.6;
      for (i = 0; i < 7; i++) { x.beginPath(); x.moveTo(68, 18 + i * 6.4); x.lineTo(110, 15 + i * 6.4); x.stroke(); }
      x.fillStyle = 'rgba(200,192,166,0.55)'; poly(x, [[66, 14], [70, 15], [72, 45], [88, 58], [87, 61], [68, 46]]); x.fill();
      crack(x, rnd, 100, 8, 6);
      // water stain under the patch
      x.fillStyle = lg(x, 44, 82, [[0, 'rgba(36,52,42,0.4)'], [1, 'rgba(36,52,42,0)']]); x.fillRect(70, 44, 34, 36);
      crack(x, rnd, 26, 30, 4);
    }
  };

  /* ---------- east wing glazed ceramic tile ---------- */
  T.tile = function (x, v) {
    var rnd = lcg(v ? 431 : 137);
    // deep grout bed
    x.fillStyle = '#131d1a'; x.fillRect(0, 0, S, S);
    for (var ty = 0; ty < 4; ty++) for (var tx = 0; tx < 4; tx++) {
      var px = tx * 32, py = ty * 32, b = 1 - py / S * 0.2;
      var r = (166 + rnd() * 14) * b, g = (182 + rnd() * 12) * b, bl = (168 + rnd() * 10) * b;
      if (ty === 3) { r *= 0.74; g *= 0.82; bl *= 0.86; }
      x.fillStyle = 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (bl | 0) + ')';
      rr(x, px + 2, py + 2, 28, 28, 2.4); x.fill();
      // glazed sheen: bright top-left, cool shade at bottom-right
      x.fillStyle = lg(x, py + 2, py + 30, [[0, 'rgba(255,255,255,0.32)'], [0.22, 'rgba(255,255,255,0.07)'], [0.62, 'rgba(0,0,0,0.04)'], [1, 'rgba(0,0,0,0.28)']]);
      rr(x, px + 2, py + 2, 28, 28, 2.4); x.fill();
      // diagonal reflection
      x.fillStyle = 'rgba(255,255,255,0.1)';
      poly(x, [[px + 6, py + 26], [px + 20, py + 4], [px + 25, py + 4], [px + 11, py + 26]]); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.42)'; x.fillRect(px + 4, py + 3, 23, 1);
      x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(px + 4, py + 28, 23, 1);
      // grime, craze and chips
      if (rnd() < 0.45) { x.fillStyle = 'rgba(42,58,46,0.24)'; ell(x, px + 8 + rnd() * 16, py + 8 + rnd() * 16, 4 + rnd() * 7, 3 + rnd() * 5, rnd() * 3); x.fill(); }
      if (rnd() < 0.3) { x.fillStyle = 'rgba(20,30,24,0.2)'; ell(x, px + (rnd() < 0.5 ? 5 : 27), py + (rnd() < 0.5 ? 5 : 27), 4, 4, 0); x.fill(); }
      if (rnd() < 0.22) crack(x, rnd, px + 6 + rnd() * 14, py + 3, 3, 'rgba(26,38,32,0.6)');
      if (rnd() < 0.18) {
        var cx = rnd() < 0.5 ? px + 2 : px + 30, cy = rnd() < 0.5 ? py + 2 : py + 30;
        x.fillStyle = '#16221e'; poly(x, [[cx, cy], [cx + (cx < px + 16 ? 6 : -6), cy], [cx, cy + (cy < py + 16 ? 6 : -6)]]); x.fill();
      }
    }
    // grout shadows between tiles
    x.strokeStyle = 'rgba(8,14,12,0.6)'; x.lineWidth = 1;
    for (var k = 1; k < 4; k++) { x.beginPath(); x.moveTo(0, k * 32 + 0.5); x.lineTo(S, k * 32 + 0.5); x.moveTo(k * 32 + 0.5, 0); x.lineTo(k * 32 + 0.5, S); x.stroke(); }
    // damp streaks under the ceiling and rising grime
    for (var i = 0; i < 9; i++) {
      var sx = rnd() * S, sl = 20 + rnd() * 60;
      x.fillStyle = lg(x, 0, sl, [[0, 'rgba(16,28,24,0.42)'], [1, 'rgba(16,28,24,0)']]);
      x.fillRect(sx, 0, 2 + rnd() * 3, sl);
    }
    x.fillStyle = lg(x, 86, 128, [[0, 'rgba(16,26,22,0)'], [1, 'rgba(16,26,22,0.6)']]); x.fillRect(0, 86, S, 42);
    grain(x, rnd, 900, 0.07);
    if (v) {
      // tiles knocked out: dark cavity, chipped edges and a crack running out
      x.fillStyle = '#0b1210'; poly(x, [[63, 36], [85, 31], [97, 44], [95, 62], [76, 68], [61, 54]]); x.fill();
      x.fillStyle = 'rgba(70,92,84,0.55)'; poly(x, [[64, 38], [84, 34], [94, 45], [92, 60], [76, 65], [63, 53]]); x.fill();
      x.fillStyle = 'rgba(10,16,14,0.7)'; poly(x, [[68, 42], [82, 38], [90, 48], [86, 58], [74, 58], [67, 50]]); x.fill();
      x.strokeStyle = 'rgba(200,214,200,0.5)'; x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(63, 36); x.lineTo(61, 54); x.lineTo(76, 68); x.moveTo(63, 36); x.lineTo(85, 31); x.stroke();
      crack(x, rnd, 96, 30, 5, 'rgba(22,34,28,0.65)');
      // leak stain below the hole
      x.fillStyle = lg(x, 64, 124, [[0, 'rgba(14,26,22,0.45)'], [1, 'rgba(14,26,22,0)']]); x.fillRect(66, 64, 26, 60);
      x.fillStyle = lg(x, 0, 92, [[0, 'rgba(18,28,24,0.5)'], [1, 'rgba(18,28,24,0)']]); x.fillRect(16, 0, 9, 92); x.fillRect(102, 0, 6, 70);
    }
  };

  /* ---------- greenhouse glass and iron frame ---------- */
  T.glass = function (x, v) {
    var rnd = lcg(v ? 773 : 541);
    // night garden beyond the panes
    vfill(x, [[0, '#2a4a42'], [0.5, '#1c3632'], [1, '#102420']]);
    for (var i = 0; i < 34; i++) {
      x.fillStyle = 'rgba(' + (22 + rnd() * 26 | 0) + ',' + (58 + rnd() * 36 | 0) + ',' + (40 + rnd() * 20 | 0) + ',0.55)';
      ell(x, rnd() * S, rnd() * S, 8 + rnd() * 18, 5 + rnd() * 11, rnd() * 3); x.fill();
    }
    // moon glow through the glass
    x.fillStyle = rg(x, 98, 22, 2, 56, [[0, 'rgba(196,224,204,0.4)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, S, S);
    for (var py = 0; py < 4; py++) for (var px = 0; px < 4; px++) {
      var a = px * 32, b = py * 32;
      x.fillStyle = lg(x, b, b + 32, [[0, 'rgba(186,220,202,0.3)'], [0.45, 'rgba(112,152,136,0.08)'], [1, 'rgba(8,18,16,0.28)']]);
      x.fillRect(a, b, 32, 32);
      // reflected streaks on old glass
      x.fillStyle = 'rgba(255,255,255,0.1)';
      poly(x, [[a + 4, b + 30], [a + 18, b + 2], [a + 24, b + 2], [a + 10, b + 30]]); x.fill();
      poly(x, [[a + 21, b + 30], [a + 29, b + 12], [a + 31, b + 12], [a + 23, b + 30]]); x.fill();
      // condensation droplets and dirt
      if (rnd() < 0.5) {
        for (var d = 0; d < 6; d++) { x.fillStyle = 'rgba(214,236,226,' + (0.12 + rnd() * 0.22).toFixed(2) + ')'; ell(x, a + 3 + rnd() * 26, b + 4 + rnd() * 24, 0.9 + rnd() * 1.3, 0.9 + rnd() * 1.3, 0); x.fill(); }
      }
      if (rnd() < 0.35) { x.fillStyle = 'rgba(20,34,28,0.3)'; ell(x, a + 8 + rnd() * 16, b + 8 + rnd() * 16, 8, 5, rnd() * 3); x.fill(); }
      if (rnd() < 0.16 && !(v && px === 2 && py === 1)) { x.strokeStyle = 'rgba(222,238,226,0.45)'; x.lineWidth = 1; x.beginPath(); x.moveTo(a + 20, b + 3); x.lineTo(a + 12, b + 14); x.lineTo(a + 17, b + 20); x.lineTo(a + 8, b + 29); x.stroke(); }
    }
    // iron glazing bars with rust bloom at the joints
    for (i = 0; i <= 4; i++) {
      var p = i * 32 - 2.5;
      x.fillStyle = hg(x, p, p + 6, [[0, '#2c3a36'], [0.35, '#9aada3'], [0.55, '#5c6c66'], [1, '#141e1b']]); x.fillRect(p, 0, 6, S);
      x.fillStyle = lg(x, p, p + 6, [[0, '#2c3a36'], [0.35, '#9aada3'], [0.55, '#5c6c66'], [1, '#141e1b']]); x.fillRect(0, p, S, 6);
      for (var j = 0; j < 4; j++) {
        var jx = i * 32, jy = j * 32; if (jx > S) continue;
        x.fillStyle = 'rgba(126,74,36,0.5)'; ell(x, Math.min(S, jx) + 1, jy + 1, 4, 3, 0); x.fill();
        x.fillStyle = 'rgba(10,16,14,0.6)'; ell(x, Math.min(S, jx), jy, 1.5, 1.5, 0); x.fill();
      }
    }
    // moss and dirt at the bottom
    x.fillStyle = 'rgba(30,22,14,0.4)';
    for (i = 0; i < 9; i++) { ell(x, 6 + rnd() * 116, 6 + rnd() * 116, 3 + rnd() * 8, 2 + rnd() * 5, rnd() * 3); x.fill(); }
    for (i = 0; i < 8; i++) { x.fillStyle = 'rgba(44,74,46,0.35)'; ell(x, rnd() * S, 104 + rnd() * 24, 6 + rnd() * 10, 3 + rnd() * 4, 0); x.fill(); }
    x.fillStyle = lg(x, 94, 128, [[0, 'rgba(10,20,16,0)'], [1, 'rgba(10,20,16,0.55)']]); x.fillRect(0, 94, S, 34);
    if (v) {
      // a cracked pane: fracture lines and a dark hole
      x.strokeStyle = 'rgba(226,240,230,0.5)'; x.lineWidth = 1;
      x.beginPath(); x.moveTo(74, 36); x.lineTo(80, 48); x.lineTo(72, 56); x.lineTo(84, 62); x.moveTo(80, 48); x.lineTo(92, 44); x.moveTo(72, 56); x.lineTo(64, 62); x.stroke();
      x.fillStyle = 'rgba(8,16,14,0.62)'; poly(x, [[72, 56], [80, 48], [92, 44], [94, 60], [82, 64]]); x.fill();
      x.fillStyle = 'rgba(150,190,170,0.35)'; poly(x, [[76, 55], [81, 50], [88, 48], [89, 57], [82, 60]]); x.fill();
    }
  };

  /* ---------- chapel ashlar stone ---------- */
  T.stone = function (x, v) {
    var rnd = lcg(v ? 619 : 311);
    // ashlar blocks in cool grey stone with deep mortar
    vfill(x, [[0, '#7d7a80'], [0.5, '#63606a'], [1, '#42404a']]);
    for (var row = 0; row < 4; row++) {
      var y = row * 32, off = row % 2 ? 32 : 0;
      for (var k = -1; k < 2; k++) {
        var bx = k * 64 + off, w = 64, s = 1 - row * 0.05;
        var r = (108 + rnd() * 20) * s, g = (104 + rnd() * 18) * s, bl = (110 + rnd() * 20) * s;
        x.fillStyle = 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (bl | 0) + ')';
        x.fillRect(bx + 1, y + 1, w - 2, 30);
        // soft top light and bottom shade
        x.fillStyle = lg(x, y + 1, y + 31, [[0, 'rgba(255,255,255,0.14)'], [0.2, 'rgba(255,255,255,0.03)'], [0.7, 'rgba(0,0,0,0.05)'], [1, 'rgba(0,0,0,0.3)']]);
        x.fillRect(bx + 1, y + 1, w - 2, 30);
        // mottled mineral tone
        for (var m = 0; m < 4; m++) {
          var mx = bx + 6 + rnd() * (w - 28), my = y + 4 + rnd() * 22, mr = 5 + rnd() * 9;
          x.fillStyle = rg(x, mx, my, 1, mr, [[0, rnd() < 0.5 ? 'rgba(30,28,36,0.22)' : 'rgba(205,198,190,0.16)'], [1, 'rgba(0,0,0,0)']]);
          x.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
        }
        // chiselled edges
        x.fillStyle = 'rgba(255,255,255,0.16)'; x.fillRect(bx + 2, y + 2, w - 4, 1);
        x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(bx + 2, y + 29, w - 4, 2); x.fillRect(bx + w - 3, y + 2, 2, 28);
        x.fillStyle = 'rgba(0,0,0,0.28)'; x.fillRect(bx + 1, y + 2, 2, 28);
        // tool marks and pits
        x.strokeStyle = 'rgba(22,20,28,0.32)'; x.lineWidth = 1;
        for (m = 0; m < 4; m++) { x.beginPath(); var ax = bx + 8 + rnd() * 44, ay = y + 5 + rnd() * 20; x.moveTo(ax, ay); x.lineTo(ax + 5 + rnd() * 10, ay + rnd() * 5 - 2.5); x.stroke(); }
        for (m = 0; m < 3; m++) { x.fillStyle = 'rgba(14,12,18,0.4)'; ell(x, bx + 6 + rnd() * 52, y + 6 + rnd() * 20, 1 + rnd(), 0.8 + rnd() * 0.6, 0); x.fill(); }
        if (rnd() < 0.35) crack(x, rnd, bx + 10 + rnd() * 40, y + 4, 3, 'rgba(16,14,22,0.55)');
        // chipped corner
        if (rnd() < 0.3) {
          var cx2 = rnd() < 0.5 ? bx + 1 : bx + w - 1, cy2 = rnd() < 0.5 ? y + 1 : y + 31, d = 4 + rnd() * 4;
          x.fillStyle = 'rgba(30,28,36,0.7)'; poly(x, [[cx2, cy2], [cx2 + (cx2 < bx + 32 ? d : -d), cy2], [cx2, cy2 + (cy2 < y + 16 ? d : -d)]]); x.fill();
        }
      }
    }
    // deep mortar joints
    x.fillStyle = 'rgba(14,14,20,0.72)';
    for (var yy = 0; yy < S; yy += 32) { x.fillRect(0, yy, S, 1.6); x.fillStyle = 'rgba(255,255,255,0.05)'; x.fillRect(0, yy + 1.6, S, 1); x.fillStyle = 'rgba(14,14,20,0.72)'; }
    for (row = 0; row < 4; row++) { var o = row % 2 ? 32 : 0; x.fillRect(o - 0.8, row * 32, 1.6, 32); x.fillRect(o + 63.2, row * 32, 1.6, 32); }
    // damp and moss creeping up from the floor
    for (var i = 0; i < 8; i++) { x.fillStyle = lg(x, 100 - rnd() * 20, 128, [[0, 'rgba(24,38,30,0)'], [1, 'rgba(24,38,30,0.5)']]); x.fillRect(rnd() * S, 96, 6 + rnd() * 12, 32); }
    for (i = 0; i < 18; i++) { x.fillStyle = 'rgba(42,66,44,0.3)'; ell(x, rnd() * S, 80 + rnd() * 46, 3 + rnd() * 8, 2 + rnd() * 4, 0); x.fill(); }
    // soot runs from above
    for (i = 0; i < 7; i++) { x.fillStyle = lg(x, 0, 36 + rnd() * 44, [[0, 'rgba(18,18,24,0.5)'], [1, 'rgba(18,18,24,0)']]); x.fillRect(rnd() * S, 0, 4 + rnd() * 9, 74); }
    grain(x, rnd, 1700, 0.08);
    x.fillStyle = lg(x, 92, 128, [[0, 'rgba(8,8,14,0)'], [1, 'rgba(8,8,14,0.5)']]); x.fillRect(0, 92, S, 36);
    if (v) {
      // a dark water stain running down the wall
      x.fillStyle = lg(x, 0, 108, [[0, 'rgba(8,7,10,0.66)'], [0.6, 'rgba(8,7,10,0.3)'], [1, 'rgba(8,7,10,0)']]);
      x.beginPath(); x.moveTo(44, 0); x.lineTo(82, 0); x.lineTo(93, 72); x.lineTo(66, 104); x.lineTo(39, 74); x.closePath(); x.fill();
      x.fillStyle = 'rgba(60,74,58,0.25)'; ell(x, 64, 98, 22, 6, 0); x.fill();
    }
  };

  /* ---------- generic wall wood / metal ---------- */
  T.wood = function (x) {
    var rnd = lcg(71);
    vfill(x, [[0, '#7f5f40'], [0.5, '#614530'], [1, '#3a281a']]);
    for (var y = 0; y < S; y += 16) {
      var v = 0.85 + rnd() * 0.3;
      x.fillStyle = 'rgba(' + (26 * v | 0) + ',' + (16 * v | 0) + ',9,0.42)'; x.fillRect(0, y, S, 16);
      for (var k = 0; k < 9; k++) {
        var gx = rnd() * S, gy = y + 2 + rnd() * 12, gl = 10 + rnd() * 34;
        x.strokeStyle = 'rgba(' + (rnd() < 0.5 ? '28,16,8' : '176,138,96') + ',0.24)'; x.lineWidth = 1;
        x.beginPath(); x.moveTo(gx, gy); x.quadraticCurveTo(gx + gl / 2, gy + rnd() * 3 - 1.5, gx + gl, gy + rnd() * 2 - 1); x.stroke();
      }
      if (rnd() < 0.5) { x.fillStyle = 'rgba(22,12,6,0.55)'; ell(x, 10 + rnd() * 108, y + 5 + rnd() * 7, 2.2, 1.6, 0); x.fill(); }
      x.fillStyle = 'rgba(0,0,0,0.55)'; x.fillRect(0, y + 15, S, 1);
      x.fillStyle = 'rgba(255,226,186,0.12)'; x.fillRect(0, y, S, 1);
      for (k = 0; k < 2; k++) { x.fillStyle = 'rgba(210,190,150,0.35)'; ell(x, 6 + rnd() * 116, y + 4, 1.2, 1.2, 0); x.fill(); }
    }
    clouds(x, rnd, 10, 'rgba(20,10,4,0.25)', 'rgba(190,150,100,0.1)', 10, 30);
    grain(x, rnd, 900, 0.08);
  };
  T.metal = function (x) {
    var rnd = lcg(83);
    vfill(x, [[0, '#86938f'], [0.45, '#606e6c'], [1, '#354143']]);
    for (var i = 0; i < 70; i++) {
      x.fillStyle = 'rgba(' + (rnd() < 0.5 ? '220,230,226' : '16,24,26') + ',' + (0.04 + rnd() * 0.07).toFixed(3) + ')';
      x.fillRect(rnd() * S, rnd() * S, 14 + rnd() * 40, 1);
    }
    x.fillStyle = hg(x, 0, S, [[0, 'rgba(255,255,255,0.08)'], [0.3, 'rgba(255,255,255,0)'], [0.7, 'rgba(0,0,0,0.1)'], [1, 'rgba(0,0,0,0.3)']]);
    x.fillRect(0, 0, S, S);
    x.strokeStyle = 'rgba(14,20,22,0.75)'; x.lineWidth = 2; x.strokeRect(2, 2, S - 4, S - 4);
    x.strokeStyle = 'rgba(196,208,208,0.28)'; x.lineWidth = 1; x.strokeRect(5.5, 5.5, S - 11, S - 11);
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(7, 7, S - 14, 1.5); x.fillRect(7, 7, 1.5, S - 14);
    for (i = 0; i < 10; i++) {
      var px = 11 + (i % 2) * (S - 26), py = 11 + (i >> 1) * 26;
      x.fillStyle = 'rgba(0,0,0,0.5)'; ell(x, px + 1.2, py + 1.2, 3, 3, 0); x.fill();
      x.fillStyle = 'rgba(210,220,216,0.6)'; ell(x, px, py, 2.6, 2.6, 0); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.5)'; ell(x, px - 0.8, py - 0.9, 1, 1, 0); x.fill();
    }
    for (i = 0; i < 8; i++) {
      var sx = rnd() * S, sy = rnd() * 50, sl = 30 + rnd() * 50;
      x.fillStyle = lg(x, sy, sy + sl, [[0, 'rgba(104,58,28,0.45)'], [0.7, 'rgba(104,58,28,0.16)'], [1, 'rgba(104,58,28,0)']]);
      x.fillRect(sx, sy, 2 + rnd() * 5, sl);
    }
    grain(x, rnd, 900, 0.08);
  };

  /* ---------- doors ---------- */
  T.door = function (x, v) {
    var rnd = lcg(v ? 901 : 811), ward = v === 2;
    // dark frame reveal
    x.fillStyle = '#1c1510'; x.fillRect(0, 0, S, S);
    x.fillStyle = lg(x, 0, S, ward ? [[0, '#56625e'], [0.45, '#3e4b48'], [1, '#242d2c']] : [[0, '#7e5a36'], [0.45, '#604226'], [1, '#382616']]);
    x.fillRect(8, 6, S - 16, S - 6);
    if (ward) {
      // steel ward door: brushed plate, wired glass porthole, push bar, label
      x.fillStyle = hg(x, 8, 18, [[0, 'rgba(255,255,255,0.16)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(8, 6, 10, S - 6);
      x.fillStyle = 'rgba(0,0,0,0.38)'; x.fillRect(S - 17, 6, 9, S - 6);
      for (var i = 0; i < 40; i++) { x.fillStyle = 'rgba(' + (rnd() < 0.5 ? '230,238,232' : '14,20,18') + ',' + (0.04 + rnd() * 0.06).toFixed(3) + ')'; x.fillRect(10 + rnd() * 104, 8 + rnd() * 112, 1, 8 + rnd() * 20); }
      x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(10, 8, 108, 1.5);
      // porthole
      x.fillStyle = '#16211f'; rr(x, 34, 18, 60, 42, 5); x.fill();
      x.fillStyle = rg(x, 52, 30, 2, 44, [[0, 'rgba(160,208,186,0.55)'], [0.6, 'rgba(56,96,84,0.4)'], [1, 'rgba(20,44,38,0.55)']]); rr(x, 38, 22, 52, 34, 3); x.fill();
      x.strokeStyle = 'rgba(10,16,14,0.85)'; x.lineWidth = 1;
      for (var gx = 48; gx < 90; gx += 9) { x.beginPath(); x.moveTo(gx + 0.5, 22); x.lineTo(gx + 0.5, 56); x.stroke(); }
      for (var gy = 31; gy < 56; gy += 9) { x.beginPath(); x.moveTo(38, gy + 0.5); x.lineTo(90, gy + 0.5); x.stroke(); }
      x.fillStyle = 'rgba(255,255,255,0.22)'; poly(x, [[42, 50], [54, 25], [60, 25], [48, 50]]); x.fill();
      x.strokeStyle = '#c8d0c8'; x.lineWidth = 1.6; rr(x, 36.5, 20.5, 55, 37, 4); x.stroke();
      // push bar
      x.fillStyle = '#1c2422'; rr(x, 18, 71, 92, 11, 4); x.fill();
      x.fillStyle = lg(x, 70, 82, [[0, '#d4dad4'], [0.4, '#9aa6a0'], [1, '#4a5450']]); rr(x, 20, 72, 88, 8, 3); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.32)'; x.fillRect(24, 73, 80, 1.8);
      x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(22, 79, 84, 1.5);
      // kick plate
      x.fillStyle = lg(x, 94, 124, [[0, '#93a09a'], [0.5, '#6b7974'], [1, '#3e4a46']]); rr(x, 18, 94, 92, 28, 2); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.24)'; x.fillRect(20, 95, 88, 1.5);
      for (i = 0; i < 6; i++) { x.fillStyle = 'rgba(16,22,20,0.6)'; ell(x, 23 + (i % 2) * 80, 99 + (i >> 1) * 8, 1.4, 1.4, 0); x.fill(); }
      x.fillStyle = 'rgba(120,70,36,0.4)'; ell(x, 30, 112, 10, 6, 0.2); x.fill();
      // label
      x.fillStyle = '#c6d0c8'; rr(x, 44, 84, 40, 12, 2); x.fill(); x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(46, 85, 36, 1);
      x.fillStyle = '#2e3a38'; x.font = 'bold 7px Arial'; x.fillText('WARD B', 52, 93);
      grain(x, rnd, 500, 0.07, 10, 8, 108, 116);
    } else {
      // panelled oak door with grain, bevels, brass plate and knob
      for (i = 0; i < 60; i++) {
        var gx2 = 10 + rnd() * 108, gy2 = 8 + rnd() * 116, gl2 = 8 + rnd() * 26;
        x.strokeStyle = 'rgba(' + (rnd() < 0.5 ? '40,24,12' : '196,150,102') + ',0.18)'; x.lineWidth = 1;
        x.beginPath(); x.moveTo(gx2, gy2); x.quadraticCurveTo(gx2 + gl2 / 2, gy2 + rnd() * 3 - 1.5, gx2 + gl2, gy2 + rnd() * 2 - 1); x.stroke();
      }
      var panels = [[18, 16, 92, 40], [18, 64, 92, 46]];
      for (i = 0; i < panels.length; i++) {
        var p = panels[i];
        x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(p[0] - 1.5, p[1] - 1.5, p[2] + 3, p[3] + 3);
        x.fillStyle = lg(x, p[1], p[1] + p[3], [[0, '#3a2615'], [0.22, '#6e4c2c'], [0.7, '#583c24'], [1, '#402c1a']]);
        x.fillRect(p[0], p[1], p[2], p[3]);
        x.fillStyle = lg(x, p[1], p[1] + p[3], [[0, 'rgba(0,0,0,0.35)'], [0.2, 'rgba(255,220,170,0.12)'], [0.8, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.28)']]);
        x.fillRect(p[0] + 4, p[1] + 4, p[2] - 8, p[3] - 8);
        x.strokeStyle = 'rgba(16,9,5,0.85)'; x.lineWidth = 2; x.strokeRect(p[0] + 0.5, p[1] + 0.5, p[2] - 1, p[3] - 1);
        x.strokeStyle = 'rgba(255,220,170,0.2)'; x.lineWidth = 1; x.strokeRect(p[0] + 3.5, p[1] + 3.5, p[2] - 7, p[3] - 7);
        x.strokeStyle = 'rgba(20,12,6,0.5)'; x.lineWidth = 1; x.strokeRect(p[0] + 6.5, p[1] + 6.5, p[2] - 13, p[3] - 13);
      }
      x.fillStyle = 'rgba(255,255,255,0.09)'; x.fillRect(8, 6, 3, S - 6);
      x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(S - 12, 6, 4, S - 6);
      // brass plate
      x.fillStyle = 'rgba(0,0,0,0.35)'; rr(x, 47, 12, 36, 10, 2); x.fill();
      x.fillStyle = lg(x, 11, 22, [[0, '#e2c47a'], [0.5, '#b0904e'], [1, '#6e5424']]); rr(x, 46, 11, 36, 10, 2); x.fill();
      x.fillStyle = 'rgba(46,34,18,0.7)'; x.fillRect(51, 14.5, 26, 1.4); x.fillRect(55, 17.5, 18, 1.1);
      x.fillStyle = 'rgba(255,244,206,0.5)'; x.fillRect(48, 12, 32, 1);
      // knob with shadow and highlight
      x.fillStyle = 'rgba(0,0,0,0.4)'; ell(x, 99, 64, 6.5, 6.5, 0); x.fill();
      x.fillStyle = rg(x, 97, 60, 1, 10, [[0, '#fff0b8'], [0.45, '#c09a50'], [1, '#4e3818']]); ell(x, 97, 61.5, 5.6, 5.6, 0); x.fill();
      x.fillStyle = 'rgba(255,255,230,0.6)'; ell(x, 95.4, 59.6, 1.6, 1.4, -0.4); x.fill();
      x.fillStyle = '#2a1c0c'; ell(x, 94.6, 61, 1.5, 1.5, 0); x.fill();
      // hinges
      for (i = 0; i < 2; i++) {
        var hy = i ? 96 : 22;
        x.fillStyle = lg(x, hy, hy + 14, [[0, '#c8c4b4'], [0.5, '#8a867a'], [1, '#4a463e']]); x.fillRect(8, hy, 4.5, 13);
        x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(8, hy + 3, 4.5, 1); x.fillRect(8, hy + 9, 4.5, 1);
      }
      grain(x, rnd, 400, 0.06, 10, 8, 108, 116);
    }
    x.strokeStyle = 'rgba(0,0,0,0.7)'; x.lineWidth = 2.4; x.strokeRect(7, 5, S - 14, S - 6);
    x.strokeStyle = 'rgba(255,255,255,0.08)'; x.lineWidth = 1; x.strokeRect(9.5, 7.5, S - 19, S - 11);
  };
  T.door_ward = function (x) { T.door(x, 2); };

  /* ---------- floors ---------- */
  T.floor_wood = function (x) {
    var rnd = lcg(1201);
    vfill(x, [[0, '#5e4632'], [0.5, '#4c3728'], [1, '#3a2a1e']]);
    for (var row = 0; row < 8; row++) {
      var y = row * 16, start = Math.floor(rnd() * 5) * 24 + 8, v = 0.82 + rnd() * 0.36;
      x.fillStyle = 'rgba(' + (118 * v | 0) + ',' + (86 * v | 0) + ',' + (56 * v | 0) + ',0.92)'; x.fillRect(0, y, S, 15);
      // long grain and soft sheen along the board
      for (var k = 0; k < 12; k++) {
        var gx = rnd() * S, gy = y + 2 + rnd() * 11, gl = 10 + rnd() * 30;
        x.strokeStyle = 'rgba(' + (rnd() < 0.5 ? '30,18,10' : '176,138,98') + ',0.22)'; x.lineWidth = 1;
        x.beginPath(); x.moveTo(gx, gy); x.quadraticCurveTo(gx + gl / 2, gy + rnd() * 3.5 - 1.7, gx + gl, gy + rnd() * 2 - 1); x.stroke();
      }
      if (rnd() < 0.4) { x.fillStyle = 'rgba(26,15,8,0.55)'; ell(x, 8 + rnd() * 112, y + 4 + rnd() * 8, 1.6 + rnd() * 1.5, 1 + rnd(), 0); x.fill(); }
      x.fillStyle = 'rgba(244,216,172,0.13)'; x.fillRect(0, y, S, 1);
      x.fillStyle = 'rgba(8,5,3,0.72)'; x.fillRect(0, y + 15, S, 1);
      // butt joints and nail heads
      x.fillStyle = 'rgba(8,5,3,0.7)'; x.fillRect(start, y, 1, 15); x.fillRect((start + 64) % S, y, 1, 15);
      for (k = 0; k < 2; k++) {
        x.fillStyle = 'rgba(12,8,5,0.85)'; ell(x, start + 3 + k * 58, y + 4, 1.1, 1.1, 0); x.fill(); ell(x, start + 3 + k * 58, y + 11, 1.1, 1.1, 0); x.fill();
        x.fillStyle = 'rgba(190,196,180,0.25)'; ell(x, start + 2.6 + k * 58, y + 3.6, 0.6, 0.6, 0); x.fill();
      }
    }
    // traffic wear: dark dirt patches and lighter polished paths
    clouds(x, rnd, 9, 'rgba(12,8,6,0.34)', 'rgba(190,160,120,0.08)', 12, 34);
    // scratches
    for (var s = 0; s < 18; s++) {
      x.strokeStyle = 'rgba(' + (rnd() < 0.5 ? '20,12,8' : '210,180,140') + ',0.14)'; x.lineWidth = 1;
      var sx = rnd() * S, sy = rnd() * S, sl = 6 + rnd() * 22, sa = rnd() * 0.5 - 0.25;
      x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + Math.cos(sa) * sl, sy + Math.sin(sa) * sl); x.stroke();
    }
    grain(x, rnd, 1100, 0.06);
  };

  T.floor_tile = function (x) {
    var rnd = lcg(1301);
    x.fillStyle = '#141c19'; x.fillRect(0, 0, S, S);
    for (var ty = 0; ty < 8; ty++) for (var tx = 0; tx < 8; tx++) {
      var px = tx * 16, py = ty * 16, ck = (tx + ty) % 2, v = rnd() * 10 - 5;
      var c = ck ? [102 + v, 118 + v, 108 + v] : [136 + v, 143 + v, 126 + v];
      x.fillStyle = 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'; x.fillRect(px + 0.8, py + 0.8, 14.4, 14.4);
      // glaze: light sheen top-left, shade bottom-right
      x.fillStyle = lg(x, py + 0.8, py + 15.2, [[0, 'rgba(255,255,255,0.2)'], [0.3, 'rgba(255,255,255,0.02)'], [0.7, 'rgba(0,0,0,0.05)'], [1, 'rgba(0,0,0,0.25)']]); x.fillRect(px + 0.8, py + 0.8, 14.4, 14.4);
      x.fillStyle = 'rgba(255,255,255,0.22)'; x.fillRect(px + 2, py + 1.4, 12, 0.8);
      // grime in corners and hairline cracks
      if (rnd() < 0.35) { x.fillStyle = 'rgba(26,38,30,0.26)'; ell(x, px + 4 + rnd() * 8, py + 4 + rnd() * 8, 3 + rnd() * 4, 2 + rnd() * 3, rnd() * 3); x.fill(); }
      if (rnd() < 0.12) crack(x, rnd, px + 3 + rnd() * 8, py + 2, 2, 'rgba(16,24,20,0.5)');
      if (rnd() < 0.1) { x.fillStyle = 'rgba(20,28,24,0.5)'; x.fillRect(px + 2 + rnd() * 9, py + 3 + rnd() * 8, 4, 1); }
    }
    // grout lines
    x.strokeStyle = 'rgba(10,16,14,0.5)'; x.lineWidth = 0.8;
    for (var g = 0; g <= 8; g++) { x.beginPath(); x.moveTo(0, g * 16); x.lineTo(S, g * 16); x.moveTo(g * 16, 0); x.lineTo(g * 16, S); x.stroke(); }
    clouds(x, rnd, 6, 'rgba(14,22,18,0.3)', 'rgba(200,214,200,0.06)', 12, 34);
    grain(x, rnd, 900, 0.05);
  };

  T.floor_stone = function (x) {
    var rnd = lcg(1409);
    x.fillStyle = '#121218'; x.fillRect(0, 0, S, S);
    for (var row = 0; row < 4; row++) {
      var y = row * 32, off = row % 2 ? 24 : 0, widths = [44, 40, 44];
      var cx = -off;
      for (var k = 0; k < 4; k++) {
        var w = widths[(k + row) % 3], v = 0.82 + rnd() * 0.34;
        x.fillStyle = 'rgba(0,0,0,0.5)'; rr(x, cx + 0.5, y + 0.5, w - 1, 31, 3.5); x.fill();
        x.fillStyle = 'rgb(' + (76 * v | 0) + ',' + (72 * v | 0) + ',' + (80 * v | 0) + ')'; rr(x, cx + 1.5, y + 1.5, w - 3, 29, 3); x.fill();
        x.fillStyle = lg(x, y + 1, y + 31, [[0, 'rgba(255,255,255,0.12)'], [0.25, 'rgba(255,255,255,0.02)'], [0.75, 'rgba(0,0,0,0.06)'], [1, 'rgba(0,0,0,0.3)']]); rr(x, cx + 1.5, y + 1.5, w - 3, 29, 3); x.fill();
        for (var m = 0; m < 3; m++) {
          var mx = cx + 6 + rnd() * (w - 22), my = y + 5 + rnd() * 20, mr = 5 + rnd() * 8;
          x.fillStyle = rg(x, mx, my, 1, mr, [[0, rnd() < 0.5 ? 'rgba(24,22,30,0.25)' : 'rgba(186,182,180,0.14)'], [1, 'rgba(0,0,0,0)']]);
          x.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
        }
        x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(cx + 4, y + 2, w - 8, 1);
        x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(cx + 4, y + 29, w - 8, 2);
        if (rnd() < 0.45) crack(x, rnd, cx + 6 + rnd() * 16, y + 5, 3, 'rgba(12,12,18,0.6)');
        if (rnd() < 0.35) { x.fillStyle = 'rgba(38,60,42,0.32)'; ell(x, cx + 6 + rnd() * (w - 12), y + 25 + rnd() * 3, 5 + rnd() * 8, 2 + rnd() * 2, 0); x.fill(); }
        // worn dip
        if (rnd() < 0.4) { x.fillStyle = rg(x, cx + w * 0.5, y + 16, 2, 12, [[0, 'rgba(214,204,184,0.14)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(cx, y, w, 32); }
        cx += w;
      }
    }
    clouds(x, rnd, 8, 'rgba(6,6,10,0.42)', 'rgba(190,184,174,0.05)', 10, 30);
    // wet sheen patches
    for (var i = 0; i < 4; i++) {
      var wx = rnd() * S, wy = rnd() * S, wr = 8 + rnd() * 14;
      x.fillStyle = rg(x, wx, wy, 1, wr, [[0, 'rgba(120,150,146,0.16)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(wx - wr, wy - wr, wr * 2, wr * 2);
    }
    grain(x, rnd, 1200, 0.07);
  };

  T.floor_dirt = function (x) {
    var rnd = lcg(1511);
    vfill(x, [[0, '#3f3b2d'], [0.5, '#353026'], [1, '#26231c']]);
    clouds(x, rnd, 30, 'rgba(18,16,12,0.4)', 'rgba(96,88,64,0.2)', 8, 26);
    // pebbles with tiny shadows and highlights
    for (var i = 0; i < 110; i++) {
      var px = rnd() * S, py = rnd() * S, r = 0.8 + rnd() * 2.4, v = 68 + rnd() * 54;
      x.fillStyle = 'rgba(0,0,0,0.4)'; ell(x, px + 0.9, py + 1.1, r * 0.95, r * 0.6, 0); x.fill();
      x.fillStyle = 'rgb(' + (v | 0) + ',' + ((v * 0.92) | 0) + ',' + ((v * 0.78) | 0) + ')'; ell(x, px, py, r, r * 0.72, rnd() * 3); x.fill();
      x.fillStyle = 'rgba(255,240,210,0.25)'; ell(x, px - r * 0.3, py - r * 0.3, r * 0.35, r * 0.25, 0); x.fill();
    }
    // moss, damp mud and fallen leaves
    for (i = 0; i < 16; i++) { x.fillStyle = 'rgba(42,74,40,0.42)'; ell(x, rnd() * S, rnd() * S, 5 + rnd() * 10, 3 + rnd() * 5, rnd() * 3); x.fill(); }
    for (i = 0; i < 12; i++) { x.fillStyle = rg(x, rnd() * S, rnd() * S, 1, 12 + rnd() * 10, [[0, 'rgba(20,16,10,0.5)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, S, S); }
    for (i = 0; i < 22; i++) {
      var lx = rnd() * S, ly = rnd() * S, lr = rnd() * 3, ls = 2.5 + rnd() * 3;
      x.fillStyle = rnd() < 0.5 ? 'rgba(110,82,40,0.75)' : 'rgba(66,60,34,0.75)'; ell(x, lx, ly, ls, ls * 0.42, lr); x.fill();
      x.strokeStyle = 'rgba(40,28,14,0.4)'; x.lineWidth = 0.7; x.beginPath(); x.moveTo(lx - Math.cos(lr) * ls, ly - Math.sin(lr) * ls); x.lineTo(lx + Math.cos(lr) * ls, ly + Math.sin(lr) * ls); x.stroke();
    }
    // puddle reflecting the glass roof
    x.fillStyle = rg(x, 84, 92, 2, 30, [[0, 'rgba(96,124,118,0.42)'], [0.6, 'rgba(64,90,84,0.2)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(48, 58, 74, 60);
    x.fillStyle = 'rgba(190,220,206,0.2)'; ell(x, 76, 88, 12, 3, -0.1); x.fill();
    grain(x, rnd, 1100, 0.07);
  };

  /* ---------- pressed plaster ceiling ---------- */
  T.ceiling = function (x) {
    var rnd = lcg(1601);
    vfill(x, [[0, '#73756e'], [0.5, '#61645e'], [1, '#4a4e4a']]);
    // four pressed panels with a bevelled border and a raised centre boss
    for (var i = 0; i < 4; i++) {
      var cx = i % 2 ? 64 : 0, cy = i < 2 ? 0 : 64, v = rnd() * 12 - 6;
      x.fillStyle = 'rgba(' + (100 + v | 0) + ',' + (102 + v | 0) + ',' + (96 + v | 0) + ',0.62)'; x.fillRect(cx + 2, cy + 2, 60, 60);
      // inner bevel
      x.fillStyle = 'rgba(255,255,255,0.07)'; x.fillRect(cx + 3, cy + 3, 58, 1.5); x.fillRect(cx + 3, cy + 3, 1.5, 58);
      x.fillStyle = 'rgba(0,0,0,0.26)'; x.fillRect(cx + 3, cy + 60, 58, 2); x.fillRect(cx + 60, cy + 3, 2, 58);
      x.strokeStyle = 'rgba(0,0,0,0.22)'; x.lineWidth = 1.2; x.strokeRect(cx + 9.5, cy + 9.5, 45, 45);
      x.strokeStyle = 'rgba(255,255,255,0.1)'; x.lineWidth = 1; x.strokeRect(cx + 11, cy + 11, 42, 42);
      // centre rosette
      x.fillStyle = 'rgba(0,0,0,0.14)'; ell(x, cx + 32, cy + 33, 12, 12, 0); x.fill();
      x.strokeStyle = 'rgba(255,255,255,0.1)'; x.lineWidth = 1.4; ell(x, cx + 32, cy + 32, 11, 11, 0); x.stroke();
      x.fillStyle = 'rgba(0,0,0,0.16)'; ell(x, cx + 32, cy + 32, 5, 5, 0); x.fill();
      // corner rivets
      for (var k = 0; k < 4; k++) {
        var rx = cx + (k % 2 ? 57 : 7), ry = cy + (k < 2 ? 7 : 57);
        x.fillStyle = 'rgba(0,0,0,0.35)'; ell(x, rx + 0.6, ry + 0.7, 1.4, 1.4, 0); x.fill();
        x.fillStyle = 'rgba(220,224,214,0.4)'; ell(x, rx, ry, 1.3, 1.3, 0); x.fill();
      }
    }
    // seams between panels
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, 0, S, 2); x.fillRect(0, 64, S, 2); x.fillRect(0, 0, 2, S); x.fillRect(64, 0, 2, S);
    // water leaks and tide rings
    for (i = 0; i < 7; i++) {
      var lx = rnd() * S, ly = rnd() * S, lr = 10 + rnd() * 20;
      x.fillStyle = rg(x, lx, ly, 2, lr, [[0, 'rgba(84,62,36,0.34)'], [0.7, 'rgba(84,62,36,0.14)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(lx - lr, ly - lr, lr * 2, lr * 2);
      if (rnd() < 0.5) { x.strokeStyle = 'rgba(52,38,22,0.28)'; x.lineWidth = 1.4; ell(x, lx, ly, lr * 0.62, lr * 0.55, 0); x.stroke(); }
    }
    // hairline cracks and flaking paint
    for (i = 0; i < 3; i++) crack(x, rnd, rnd() * S, rnd() * S, 4, 'rgba(24,24,22,0.45)');
    for (i = 0; i < 90; i++) { x.fillStyle = 'rgba(216,214,200,0.16)'; x.fillRect(rnd() * S, rnd() * S, 1.4, 1.4); }
    grain(x, rnd, 1600, 0.07);
  };
})();
