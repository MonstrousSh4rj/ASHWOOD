/* ASHWOOD - furniture sprites (128 x 256, shaded) */
(function () {
  var A = window.ASH, G = A.GFX, S = G.sprite;
  var lg = G.lg, hg = G.hg, rg = G.rg, rr = G.rr, ell = G.ell, poly = G.poly, sh = G.sh, glow = G.glow, lcg = G.lcg;

  function wood(x, y0, y1) { return lg(x, y0, y1, [[0, '#a17c54'], [0.35, '#7b5c3c'], [0.8, '#543c28'], [1, '#33241a']]); }
  function steel(x, y0, y1) { return lg(x, y0, y1, [[0, '#d2d8d4'], [0.3, '#98a29e'], [0.7, '#65706c'], [1, '#343c3a']]); }
  function grain(x, rnd, x0, y0, w, h, n) {
    x.strokeStyle = 'rgba(40,24,12,0.22)'; x.lineWidth = 1;
    for (var i = 0; i < n; i++) {
      var gx = x0 + rnd() * w, gy = y0 + rnd() * h, gl = 8 + rnd() * 22;
      x.beginPath(); x.moveTo(gx, gy); x.quadraticCurveTo(gx + gl / 2, gy + rnd() * 3 - 1.5, gx + gl, gy); x.stroke();
    }
  }
  function bottle(x, bx, by, w, h, col) {
    x.fillStyle = col; rr(x, bx, by + h * 0.35, w, h * 0.65, 2); x.fill();
    x.fillRect(bx + w * 0.32, by, w * 0.36, h * 0.4);
    x.fillStyle = 'rgba(255,255,255,0.28)'; x.fillRect(bx + 1.5, by + h * 0.42, 1.5, h * 0.5);
    x.fillStyle = '#d8d2b8'; x.fillRect(bx + w * 0.22, by - 2, w * 0.56, 4);
  }

  S.box = function (x) {
    sh(x, 64, 40, 0.4);
    x.fillStyle = wood(x, 150, 246); rr(x, 28, 150, 72, 96, 3); x.fill();
    // lid seam
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(28, 168, 72, 3);
    x.fillStyle = 'rgba(255,235,200,0.14)'; x.fillRect(30, 152, 68, 2); x.fillRect(36, 160, 6, 86);
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(94, 152, 6, 94);
    // side depth
    x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(28, 150, 3, 96);
    x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(97, 150, 3, 96);
    // latch
    x.fillStyle = '#c8c0a4'; x.fillRect(56, 160, 16, 8);
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(56, 166, 16, 2);
    x.fillStyle = 'rgba(255,244,206,0.4)'; x.fillRect(58, 161, 12, 1.5);
    // wear
    x.fillStyle = 'rgba(20,12,6,0.25)'; x.fillRect(40, 200, 12, 2); x.fillRect(66, 184, 10, 2);
  };

  S.crate = function (x, col) {
    sh(x, 64, 48, 0.44);
    // frame
    x.fillStyle = '#3a2a1c'; rr(x, 20, 150, 88, 96, 2); x.fill();
    var g = wood(x, 148, 246);
    for (var i = 0; i < 3; i++) {
      var y = 154 + i * 31;
      x.fillStyle = g; x.fillRect(24, y, 80, 27);
      // top sheen and bottom shade per plank
      x.fillStyle = 'rgba(255,236,204,0.16)'; x.fillRect(24, y, 80, 2);
      x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(24, y + 25, 80, 2);
      // wood grain lines
      x.strokeStyle = 'rgba(40,24,12,0.18)'; x.lineWidth = 1;
      for (var gg = 0; gg < 3; gg++) { x.beginPath(); x.moveTo(26 + gg * 26, y + 2); x.lineTo(26 + gg * 26, y + 25); x.stroke(); }
    }
    // vertical corner battens with wear
    x.fillStyle = '#6b4e34'; x.fillRect(24, 150, 9, 96); x.fillRect(95, 150, 9, 96);
    x.fillStyle = 'rgba(255,236,204,0.2)'; x.fillRect(25, 150, 2, 96); x.fillRect(96, 150, 2, 96);
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(31, 150, 2, 96); x.fillRect(93, 150, 2, 96);
    // diagonal brace
    x.save(); x.beginPath(); x.rect(24, 152, 80, 92); x.clip();
    x.strokeStyle = 'rgba(48,32,18,0.8)'; x.lineWidth = 8; x.beginPath(); x.moveTo(26, 244); x.lineTo(102, 152); x.stroke();
    x.strokeStyle = 'rgba(150,116,76,0.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(27, 240); x.lineTo(98, 155); x.stroke();
    x.restore();
    // stamp
    x.fillStyle = '#22201c'; x.font = 'bold 9px Georgia'; x.fillText('ASHWOOD', 34, 202);
    x.fillStyle = 'rgba(220,220,210,0.28)'; x.fillRect(34, 207, 44, 1);
    // nail heads
    for (var k = 0; k < 8; k++) {
      x.fillStyle = '#2e2a22'; ell(x, 28 + (k % 2) * 71, 156 + (k >> 1) * 27 + 3, 1.7, 1.7, 0); x.fill();
      x.fillStyle = 'rgba(190,196,180,0.25)'; ell(x, 27.5 + (k % 2) * 71, 155.5 + (k >> 1) * 27 + 3, 0.8, 0.8, 0); x.fill();
    }
    // wear and scuffs
    x.fillStyle = 'rgba(20,12,6,0.35)'; x.fillRect(40, 180, 18, 2); x.fillRect(70, 210, 14, 2);
    var rnd = lcg(51);
    grain(x, rnd, 26, 154, 76, 88, 14);
  };

  S.barrel = function (x, col) {
    sh(x, 64, 36, 0.46);
    // body with hoops and rust
    var body = hg(x, 34, 94, [[0, '#2e3832'], [0.22, '#66756b'], [0.45, '#8b9a8c'], [0.75, '#4d5b52'], [1, '#222b26']]);
    x.fillStyle = body; rr(x, 36, 100, 56, 140, 10); x.fill();
    // rust bloom
    x.fillStyle = rg(x, 60, 170, 2, 42, [[0, 'rgba(140,84,42,0.35)'], [1, 'rgba(0,0,0,0)']]); rr(x, 36, 100, 56, 140, 10); x.fill();
    // extra rust patches
    x.fillStyle = 'rgba(120,70,34,0.3)'; ell(x, 52, 130, 8, 12, 0.2); x.fill(); ell(x, 76, 190, 6, 10, -0.1); x.fill();
    for (var i = 0; i < 4; i++) {
      var y = 110 + i * 34;
      // metal hoop with bevel
      x.fillStyle = lg(x, y, y + 6, [[0, '#b6c0b6'], [0.5, '#5c6860'], [1, '#252e29']]); x.fillRect(35, y, 58, 6);
      x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(35, y, 58, 1.5);
      x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(35, y + 6, 58, 2);
      // rivets
      for (var k = 0; k < 4; k++) {
        x.fillStyle = 'rgba(20,26,22,0.7)'; ell(x, 43 + k * 14, y + 3, 1.6, 1.6, 0); x.fill();
        x.fillStyle = 'rgba(255,255,255,0.28)'; ell(x, 42.4 + k * 14, y + 2.4, 0.9, 0.9, 0); x.fill();
      }
    }
    // top rim
    x.fillStyle = '#1d2520'; ell(x, 64, 100, 28, 8, 0); x.fill();
    x.strokeStyle = '#7c8a7e'; x.lineWidth = 3; ell(x, 64, 100, 28, 8, 0); x.stroke();
    x.fillStyle = '#3a463e'; ell(x, 64, 102, 24, 6, 0); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.14)'; x.fillRect(46, 106, 4, 124);
    x.fillStyle = 'rgba(255,255,255,0.08)'; x.fillRect(78, 106, 3, 124);
    // label
    x.fillStyle = 'rgba(220,190,90,0.5)'; x.fillRect(52, 182, 24, 12); x.fillStyle = '#2a2418'; x.font = 'bold 7px Arial'; x.fillText('OIL', 58, 191);
    x.fillStyle = 'rgba(255,255,255,0.2)'; x.fillRect(52, 182, 24, 1.5);
  };

  S.shelf = function (x, col) {
    sh(x, 64, 52, 0.42);
    // back panel with wood grain
    x.fillStyle = '#221812'; rr(x, 14, 62, 100, 184, 2); x.fill();
    var bg = lg(x, 62, 246, [[0, '#3a2a1e'], [1, '#1a120e']]);
    x.fillStyle = bg; x.fillRect(18, 66, 92, 178);
    // back panel vertical planks
    for (var p = 0; p < 6; p++) {
      x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(18 + p * 15, 66, 1, 178);
      x.fillStyle = 'rgba(255,236,204,0.06)'; x.fillRect(19 + p * 15, 66, 1, 178);
    }
    var rnd = lcg(87), cols = ['#5a8a6a', '#8a5a3a', '#6a7a9a', '#a89a5a', '#7a4a5a', '#4a7a7a'];
    for (var r = 0; r < 5; r++) {
      var sy = 100 + r * 36;
      // shelf shadow on back panel
      x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(19, sy - 12, 90, 11);
      var bx = 22;
      while (bx < 106) {
        var kind = rnd(), w = 6 + rnd() * 8;
        if (bx + w > 108) break;
        if (kind < 0.5) bottle(x, bx, sy - 11 - (8 + rnd() * 8), w, 8 + rnd() * 8, cols[(rnd() * cols.length) | 0]);
        else if (kind < 0.82) { x.fillStyle = cols[(rnd() * cols.length) | 0]; x.fillRect(bx, sy - 20, w + 2, 19); x.fillStyle = 'rgba(255,255,255,0.22)'; x.fillRect(bx, sy - 20, w + 2, 2); x.fillStyle = 'rgba(230,220,190,0.5)'; x.fillRect(bx + 1.5, sy - 14, w - 1, 5); }
        else { x.fillStyle = '#b8b2a0'; x.fillRect(bx, sy - 9, 14, 8); x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(bx, sy - 6, 14, 1); }
        bx += w + 3;
      }
      // shelf board with thickness and edge
      x.fillStyle = wood(x, sy, sy + 6); x.fillRect(16, sy, 96, 6);
      x.fillStyle = 'rgba(255,236,204,0.24)'; x.fillRect(16, sy, 96, 1);
      x.fillStyle = 'rgba(0,0,0,0.55)'; x.fillRect(16, sy + 6, 96, 2);
      // underside shadow
      x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(16, sy + 8, 96, 3);
    }
    // side uprights with depth
    x.fillStyle = wood(x, 60, 246); x.fillRect(12, 62, 7, 184); x.fillRect(109, 62, 7, 184);
    x.fillStyle = 'rgba(255,236,204,0.2)'; x.fillRect(13, 62, 2, 184); x.fillRect(110, 62, 2, 184);
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(19, 62, 2, 184); x.fillRect(105, 62, 2, 184);
    // top crown
    x.fillStyle = wood(x, 54, 64); x.fillRect(8, 56, 112, 8);
    x.fillStyle = 'rgba(255,238,204,0.28)'; x.fillRect(12, 57, 104, 2);
    x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(10, 62, 108, 2);
    // base
    x.fillStyle = wood(x, 244, 252); x.fillRect(8, 246, 112, 6);
    x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(8, 246, 112, 2);
  };

  S.desk = function (x, col) {
    sh(x, 64, 54, 0.42);
    // legs with base feet
    x.fillStyle = '#2a1d14'; x.fillRect(14, 172, 14, 74); x.fillRect(100, 172, 14, 74);
    x.fillStyle = 'rgba(255,235,200,0.12)'; x.fillRect(16, 172, 3, 74); x.fillRect(102, 172, 3, 74);
    x.fillStyle = '#1c1610'; rr(x, 12, 242, 18, 4, 2); x.fill(); rr(x, 98, 242, 18, 4, 2); x.fill();
    // stretcher
    x.fillStyle = wood(x, 206, 214); rr(x, 20, 204, 88, 8, 3); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.32)'; x.fillRect(20, 210, 88, 2);
    x.fillStyle = 'rgba(255,238,204,0.18)'; x.fillRect(22, 205, 84, 1.5);
    // drawer body
    x.fillStyle = wood(x, 172, 226); x.fillRect(16, 170, 96, 58);
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(22, 180, 84, 32);
    x.fillStyle = wood(x, 180, 212); x.fillRect(24, 182, 80, 28);
    // drawer front with panel lines
    x.strokeStyle = 'rgba(0,0,0,0.4)'; x.lineWidth = 1; x.strokeRect(26, 184, 76, 24);
    x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(26, 196, 76, 1);
    // brass handle
    x.fillStyle = '#c8a45c'; rr(x, 56, 192, 16, 6, 2); x.fill();
    x.fillStyle = 'rgba(255,244,206,0.4)'; x.fillRect(58, 193, 12, 1.5);
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(56, 197, 16, 1.5);
    // top
    x.fillStyle = wood(x, 156, 172); rr(x, 8, 156, 112, 16, 3); x.fill();
    x.fillStyle = 'rgba(255,238,204,0.32)'; x.fillRect(12, 157, 104, 2);
    x.fillStyle = 'rgba(0,0,0,0.48)'; x.fillRect(10, 170, 108, 4);
    x.fillStyle = 'rgba(0,0,0,0.15)'; x.fillRect(8, 172, 112, 2);
    // papers, book, mug
    x.save(); x.translate(52, 155); x.rotate(-0.08); x.fillStyle = '#d9d4c2'; x.fillRect(-18, -9, 38, 14); x.fillStyle = 'rgba(40,40,36,0.5)'; for (var i = 0; i < 3; i++) x.fillRect(-13, -5 + i * 4, 26 - i * 5, 1); x.restore();
    x.fillStyle = '#5a3a30'; rr(x, 76, 144, 28, 12, 2); x.fill(); x.fillStyle = '#d6cdb4'; x.fillRect(79, 146, 22, 3);
    x.fillStyle = '#b8b6a8'; rr(x, 18, 144, 13, 12, 2); x.fill(); x.strokeStyle = '#8a887c'; x.lineWidth = 2; x.beginPath(); x.arc(31, 150, 4, -1.2, 1.2); x.stroke();
    x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(20, 145, 9, 1);
  };

  S.reception = function (x) {
    sh(x, 64, 58, 0.42);
    x.fillStyle = '#241910'; x.fillRect(8, 232, 112, 14);
    x.fillStyle = wood(x, 172, 246); rr(x, 8, 172, 112, 72, 2); x.fill();
    for (var i = 0; i < 3; i++) {
      var px = 14 + i * 34;
      x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(px, 182, 30, 48);
      x.fillStyle = wood(x, 184, 228); x.fillRect(px + 2, 184, 26, 44);
      x.fillStyle = 'rgba(255,236,204,0.18)'; x.fillRect(px + 2, 184, 26, 2);
    }
    x.fillStyle = wood(x, 152, 174); rr(x, 4, 152, 120, 18, 4); x.fill();
    x.fillStyle = 'rgba(255,238,204,0.34)'; x.fillRect(8, 153, 112, 2);
    x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(6, 169, 116, 4);
    // CRT terminal
    x.fillStyle = '#b9b29c'; rr(x, 76, 110, 38, 42, 4); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(78, 112, 34, 2);
    x.fillStyle = '#0c1c14'; rr(x, 80, 114, 30, 24, 3); x.fill();
    x.fillStyle = 'rgba(110,230,160,0.75)'; x.font = '6px monospace'; x.fillText('ASHWOOD', 83, 123); x.fillText('> INTAKE_', 83, 131);
    glow(x, 95, 126, 26, '90,220,150', 0.25);
    x.fillStyle = '#9a9482'; rr(x, 78, 142, 34, 10, 2); x.fill(); x.fillStyle = '#6f6a5c'; for (i = 0; i < 7; i++) x.fillRect(80 + i * 4, 144, 3, 2);
    // banker lamp
    x.fillStyle = '#b08c46'; x.fillRect(28, 128, 4, 24); ell(x, 30, 152, 10, 3, 0); x.fill();
    x.fillStyle = lg(x, 112, 132, [[0, '#2f6a4c'], [0.5, '#1f4a36'], [1, '#12301f']]); poly(x, [[12, 130], [20, 112], [42, 112], [50, 130]]); x.fill();
    x.fillStyle = 'rgba(255,240,180,0.7)'; x.fillRect(22, 129, 20, 3); glow(x, 32, 132, 24, '255,220,140', 0.4);
    // phone, paperwork, bell
    x.fillStyle = '#2e2c28'; rr(x, 12, 146, 18, 8, 2); x.fill(); rr(x, 9, 140, 24, 7, 3); x.fill(); x.fillStyle = 'rgba(255,255,255,0.15)'; x.fillRect(12, 141, 18, 1);
    x.fillStyle = '#ddd8c6'; x.fillRect(52, 146, 20, 7); x.fillStyle = 'rgba(40,40,36,0.5)'; x.fillRect(54, 148, 16, 1); x.fillRect(54, 150, 11, 1);
    x.fillStyle = '#c8a45c'; ell(x, 66, 142, 5, 3, 0); x.fill(); x.fillStyle = 'rgba(255,245,210,0.6)'; ell(x, 65, 141, 2, 1, 0); x.fill();
  };

  S.chair = function (x) {
    sh(x, 64, 28, 0.36);
    // back posts with turned detail
    function post(cx, cy0, cy1, lean) {
      x.fillStyle = wood(x, cy0, cy1); rr(x, cx - 5, cy0, 10, cy1 - cy0, 4); x.fill();
      x.fillStyle = 'rgba(255,238,204,0.2)'; x.fillRect(cx - 3, cy0 + 2, 2, cy1 - cy0 - 4);
      x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(cx + 3, cy0 + 2, 2, cy1 - cy0 - 4);
      // turnings
      for (var t = 0; t < 4; t++) { x.fillStyle = 'rgba(0,0,0,0.25)'; ell(x, cx, cy0 + 10 + t * 14, 4.5, 3, 0); x.fill(); x.fillStyle = 'rgba(255,238,204,0.15)'; ell(x, cx, cy0 + 8 + t * 14, 3, 2, 0); x.fill(); }
    }
    post(40, 120, 186, 0); post(88, 120, 186, 0);
    // back slats
    for (var i = 0; i < 3; i++) {
      var y = 132 + i * 16;
      x.fillStyle = wood(x, y, y + 12); rr(x, 44, y, 40, 12, 3); x.fill();
      x.fillStyle = 'rgba(255,240,210,0.22)'; x.fillRect(46, y + 1, 36, 2);
      x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(46, y + 10, 36, 2);
      // slat grain
      x.strokeStyle = 'rgba(40,24,12,0.18)'; x.lineWidth = 1;
      for (var g = 0; g < 3; g++) { x.beginPath(); x.moveTo(48 + g * 12, y + 2); x.lineTo(48 + g * 12, y + 10); x.stroke(); }
    }
    // seat
    x.fillStyle = wood(x, 176, 192); rr(x, 36, 174, 56, 16, 5); x.fill();
    x.fillStyle = 'rgba(255,238,204,0.32)'; x.fillRect(40, 175, 48, 2);
    x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(38, 188, 52, 3);
    // seat edge bevel
    x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(36, 188, 56, 2);
    // legs
    x.fillStyle = '#2c1e14'; x.fillRect(40, 188, 8, 58); x.fillRect(80, 188, 8, 58);
    x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(41, 188, 2, 56);
    // stretcher
    x.fillStyle = wood(x, 210, 218); rr(x, 44, 208, 40, 8, 3); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(44, 214, 40, 2);
    // feet
    x.fillStyle = '#1c1610'; rr(x, 38, 242, 12, 4, 2); x.fill(); rr(x, 78, 242, 12, 4, 2); x.fill();
  };
  function el1(x, cx, cy, rx, ry, rot, fill) { x.fillStyle = fill; ell(x, cx, cy, rx, ry, rot); x.fill(); }

  S.bench = function (x) {
    sh(x, 64, 58, 0.42);
    for (var i = 0; i < 3; i++) {
      var y = 122 + i * 26;
      x.fillStyle = wood(x, y, y + 23); rr(x, 12, y, 104, 23, 4); x.fill();
      x.fillStyle = 'rgba(255,240,210,0.18)'; x.fillRect(15, y + 2, 98, 2);
      x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(15, y + 20, 98, 3);
      // slat grain
      x.strokeStyle = 'rgba(40,24,12,0.16)'; x.lineWidth = 1;
      for (var g = 0; g < 4; g++) { x.beginPath(); x.moveTo(20 + g * 24, y + 3); x.lineTo(20 + g * 24, y + 20); x.stroke(); }
    }
    // side frames with depth
    x.fillStyle = '#232826'; rr(x, 4, 110, 11, 136, 5); x.fill(); rr(x, 113, 110, 11, 136, 5); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.16)'; x.fillRect(6, 114, 2, 128); x.fillRect(115, 114, 2, 128);
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(13, 114, 2, 128); x.fillRect(110, 114, 2, 128);
    // seat board under
    x.fillStyle = wood(x, 196, 216); rr(x, 8, 196, 112, 20, 5); x.fill();
    x.fillStyle = 'rgba(255,238,204,0.28)'; x.fillRect(12, 198, 104, 2);
    x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(10, 213, 108, 3);
    x.fillStyle = '#232826'; rr(x, 12, 186, 104, 7, 3); x.fill(); x.fillStyle = 'rgba(255,255,255,0.14)'; x.fillRect(16, 187, 96, 1);
    // legs
    x.fillStyle = '#1c201e'; x.fillRect(12, 216, 7, 30); x.fillRect(109, 216, 7, 30);
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(19, 216, 2, 30); x.fillRect(109, 216, 2, 30);
  };

  S.table = function (x) {
    sh(x, 64, 54, 0.38);
    // legs
    x.fillStyle = '#2a1d14'; x.fillRect(18, 170, 10, 76); x.fillRect(100, 170, 10, 76);
    x.fillStyle = 'rgba(255,235,200,0.12)'; x.fillRect(20, 170, 3, 76); x.fillRect(102, 170, 3, 76);
    x.fillStyle = '#1c1610'; rr(x, 16, 242, 14, 4, 2); x.fill(); rr(x, 98, 242, 14, 4, 2); x.fill();
    // apron
    x.fillStyle = wood(x, 178, 190); x.fillRect(28, 178, 72, 10);
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(28, 186, 72, 2);
    x.fillStyle = 'rgba(255,238,204,0.18)'; x.fillRect(30, 179, 68, 1.5);
    // top
    x.fillStyle = wood(x, 156, 172); rr(x, 8, 156, 112, 16, 3); x.fill();
    x.fillStyle = 'rgba(255,238,204,0.3)'; x.fillRect(12, 157, 104, 2);
    x.fillStyle = 'rgba(0,0,0,0.48)'; x.fillRect(10, 170, 108, 4);
    x.fillStyle = 'rgba(0,0,0,0.15)'; x.fillRect(8, 172, 112, 2);
    // wear
    x.fillStyle = 'rgba(20,12,6,0.2)'; x.fillRect(30, 160, 14, 2); x.fillRect(70, 164, 18, 2);
  };

  S.lamp = function (x) {
    sh(x, 64, 26, 0.35);
    x.fillStyle = '#22201c'; ell(x, 64, 243, 22, 6, 0); x.fill();
    x.fillStyle = steel(x, 130, 244); x.fillRect(61, 132, 6, 110);
    x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(62, 132, 1.5, 110);
    x.fillStyle = lg(x, 168, 180, [[0, '#6c6048'], [1, '#2e2820']]); rr(x, 56, 170, 16, 8, 3); x.fill();
    glow(x, 64, 128, 74, '255,214,140', 0.42);
    x.fillStyle = lg(x, 90, 140, [[0, '#e6cf9c'], [0.5, '#c9aa72'], [1, '#8e6e44']]); poly(x, [[42, 138], [50, 92], [78, 92], [86, 138]]); x.fill();
    x.fillStyle = 'rgba(255,244,206,0.55)'; poly(x, [[50, 93], [62, 93], [58, 137], [46, 137]]); x.fill();
    x.fillStyle = '#4a3a24'; rr(x, 41, 136, 46, 5, 2); x.fill(); rr(x, 48, 89, 32, 5, 2); x.fill();
    x.fillStyle = 'rgba(255,250,220,0.9)'; ell(x, 64, 140, 12, 4, 0); x.fill();
  };

  S.pillar = function (x) {
    sh(x, 64, 38, 0.42);
    x.fillStyle = lg(x, 40, 248, [[0, '#9a94a0'], [0.3, '#7c7884'], [0.75, '#5a5862'], [1, '#3a3942']]);
    x.fillRect(31, 60, 66, 172);
    for (var i = 0; i < 6; i++) {
      var fx = 35 + i * 10;
      x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(fx, 64, 3, 164);
      x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(fx + 3, 64, 4, 164);
    }
    x.fillStyle = lg(x, 40, 64, [[0, '#b4aeb8'], [0.5, '#8a8692'], [1, '#57545e']]); rr(x, 22, 40, 84, 22, 3); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(26, 42, 76, 2);
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(28, 58, 72, 4);
    x.fillStyle = lg(x, 228, 248, [[0, '#8f8b96'], [1, '#45444c']]); rr(x, 20, 228, 88, 18, 3); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(24, 230, 80, 2);
    x.fillStyle = 'rgba(40,66,44,0.35)'; ell(x, 40, 242, 16, 5, 0); x.fill(); ell(x, 84, 240, 12, 4, 0); x.fill();
  };

  S.filing = function (x) {
    sh(x, 64, 36, 0.42);
    // body with enamel and side depth
    x.fillStyle = hg(x, 34, 96, [[0, '#4a5a5c'], [0.25, '#7c8e90'], [0.6, '#5a6a6c'], [1, '#2e3a3c']]);
    rr(x, 34, 98, 62, 148, 3); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.16)'; x.fillRect(36, 99, 58, 2);
    x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(36, 244, 58, 2);
    for (var i = 0; i < 4; i++) {
      var y = 106 + i * 34;
      // drawer recess
      x.fillStyle = 'rgba(0,0,0,0.4)'; rr(x, 37, y - 1, 56, 30, 2); x.fill();
      x.fillStyle = hg(x, 38, 92, [[0, '#566668'], [0.3, '#849698'], [1, '#465456']]); rr(x, 40, y + 2, 50, 24, 2); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.2)'; x.fillRect(42, y + 3, 46, 1);
      x.fillStyle = 'rgba(0,0,0,0.15)'; x.fillRect(42, y + 24, 46, 1);
      // label plate
      x.fillStyle = '#d8d2bc'; x.fillRect(50, y + 6, 30, 8);
      x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(52, y + 8, 20, 1); x.fillRect(52, y + 10, 14, 1);
      x.fillStyle = '#3a3a34'; x.fillRect(56, y + 9, 14, 1); x.fillRect(56, y + 11, 9, 1);
      // handle
      x.fillStyle = steel(x, y + 14, y + 19); rr(x, 56, y + 15, 18, 4, 2); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(58, y + 16, 14, 1);
    }
    // top label holder
    x.fillStyle = '#d6d0ba'; x.fillRect(44, 92, 38, 7); x.fillStyle = '#b8b29c'; x.fillRect(48, 90, 34, 3);
    x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(46, 95, 34, 1);
    // scuff marks and rust
    x.fillStyle = 'rgba(120,70,36,0.45)'; ell(x, 44, 230, 10, 8, 0); x.fill(); ell(x, 86, 122, 6, 9, 0); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(70, 96, 2, 146);
    x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(32, 96, 2, 146);
  };

  S.cabinet = function (x) {
    sh(x, 64, 40, 0.42);
    // body with enamel paint and shading
    x.fillStyle = hg(x, 30, 100, [[0, '#9aa89c'], [0.25, '#dfe6da'], [0.6, '#b4c0b4'], [1, '#68766c']]);
    rr(x, 30, 92, 70, 154, 4); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(32, 93, 66, 2);
    x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(32, 244, 66, 2);
    // glass door upper
    x.fillStyle = '#162620'; rr(x, 36, 100, 58, 68, 3); x.fill();
    x.fillStyle = lg(x, 103, 165, [[0, '#5a7a70'], [0.4, '#2e4a42'], [1, '#1a2c26']]); x.fillRect(39, 103, 52, 62);
    // glass sheen
    x.fillStyle = 'rgba(190,230,214,0.18)'; poly(x, [[39, 103], [58, 103], [46, 165], [39, 165]]); x.fill();
    for (var r = 0; r < 3; r++) {
      var sy = 122 + r * 22;
      var cs = ['#8ad0a0', '#d8c07a', '#d09a7a', '#9ab8d8', '#c8d0c0'];
      for (var k = 0; k < 5; k++) bottle(x, 42 + k * 10, sy - 13 - (k % 2) * 3, 6, 13 + (k % 2) * 3, cs[(r + k) % 5]);
      x.fillStyle = '#8a968c'; x.fillRect(39, sy + 1, 52, 2);
    }
    // door frame and handle
    x.fillStyle = '#c8d2c6'; x.fillRect(64, 100, 2, 68);
    x.strokeStyle = '#e8eee4'; x.lineWidth = 2; rr(x, 36.5, 100.5, 57, 67, 3); x.stroke();
    x.fillStyle = '#c8a45c'; rr(x, 60, 128, 8, 12, 2); x.fill();
    x.fillStyle = 'rgba(255,244,206,0.5)'; x.fillRect(62, 129, 4, 2);
    // lower drawers
    x.fillStyle = '#aab6aa'; rr(x, 34, 176, 62, 64, 3); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(64, 178, 2, 60);
    for (var d = 0; d < 2; d++) {
      var dy = 178 + d * 30;
      x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(38, dy + 26, 54, 2);
      x.fillStyle = '#6a766c'; rr(x, 56, dy + 10, 16, 6, 2); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.2)'; x.fillRect(58, dy + 11, 12, 1.5);
    }
    x.fillStyle = '#6a766c'; x.fillRect(48, 214, 8, 2); x.fillRect(72, 214, 8, 2);
    for (var v = 0; v < 4; v++) { x.fillStyle = 'rgba(20,30,24,0.45)'; x.fillRect(40, 196 + v * 5, 18, 2); }
    // red cross badge
    x.fillStyle = '#9a3a30'; x.fillRect(62, 86, 6, 14); x.fillRect(58, 90, 14, 6);
    x.fillStyle = 'rgba(255,255,255,0.4)'; x.fillRect(63, 87, 2, 4); x.fillRect(59, 91, 4, 2);
    // side depth
    x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(70, 96, 2, 146);
    x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(28, 96, 2, 146);
  };
})();
