/* ASHWOOD - medical, hydro and industrial props (128 x 256) */
(function () {
  var A = window.ASH, G = A.GFX, S = G.sprite;
  var lg = G.lg, hg = G.hg, rg = G.rg, rr = G.rr, ell = G.ell, poly = G.poly, sh = G.sh, glow = G.glow, lcg = G.lcg;
  function steel(x, y0, y1) { return lg(x, y0, y1, [[0, '#d6dcd8'], [0.3, '#9aa4a0'], [0.7, '#66716d'], [1, '#343c3a']]); }
  function tube(x, x0, y0, x1, y1, w) {
    x.strokeStyle = '#3a4240'; x.lineWidth = w + 2; x.lineCap = 'round'; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
    x.strokeStyle = '#aab4ae'; x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(x0 - 1, y0); x.lineTo(x1 - 1, y1); x.stroke();
  }
  function wheel(x, cx, cy, r) {
    x.fillStyle = '#1c2020'; ell(x, cx, cy, r, r, 0); x.fill();
    x.fillStyle = '#6c7672'; ell(x, cx, cy, r * 0.55, r * 0.55, 0); x.fill();
    x.fillStyle = '#c8cec8'; ell(x, cx - r * 0.15, cy - r * 0.2, r * 0.2, r * 0.2, 0); x.fill();
  }

  S.bed = function (x) {
    sh(x, 64, 58, 0.45);
    // headboard and footboard: tubular steel with joints
    tube(x, 14, 108, 14, 240, 6); tube(x, 118, 108, 118, 240, 6);
    // horizontal rails
    for (var i = 0; i < 5; i++) { tube(x, 14, 124 + i * 24, 26, 124 + i * 24, 2.4); tube(x, 106, 158 + i * 24, 118, 158 + i * 24, 2.4); }
    // joints
    x.fillStyle = '#8a948e'; ell(x, 14, 108, 6, 6, 0); x.fill(); ell(x, 118, 108, 6, 6, 0); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.3)'; ell(x, 12.5, 106, 2, 2, 0); x.fill(); ell(x, 116.5, 106, 2, 2, 0); x.fill();
    // spring base
    x.fillStyle = steel(x, 192, 206); x.fillRect(10, 192, 112, 10);
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(10, 202, 112, 2);
    x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(12, 193, 108, 1.5);
    // mattress with tufting and side piping
    x.fillStyle = lg(x, 164, 194, [[0, '#f2f2e6'], [0.5, '#cfd4c4'], [1, '#8a968c']]); rr(x, 12, 164, 108, 30, 6); x.fill();
    // side piping
    x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 1.2; rr(x, 12.5, 164.5, 107, 29, 5.5); x.stroke();
    x.fillStyle = 'rgba(60,80,70,0.22)'; ell(x, 74, 186, 24, 6, 0); x.fill();
    // tufts
    for (i = 0; i < 6; i++) for (var j = 0; j < 2; j++) {
      x.fillStyle = 'rgba(90,100,90,0.4)'; ell(x, 22 + i * 16, 170 + j * 12, 1.2, 1.2, 0); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.25)'; ell(x, 21.6 + i * 16, 169.6 + j * 12, 0.6, 0.6, 0); x.fill();
    }
    // pillow
    x.fillStyle = lg(x, 144, 170, [[0, '#ffffff'], [0.6, '#e2e2d6'], [1, '#a8b0a2']]); rr(x, 18, 146, 38, 24, 10); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.5)'; rr(x, 20, 148, 34, 4, 8); x.fill();
    x.fillStyle = 'rgba(120,130,118,0.3)'; ell(x, 32, 156, 12, 3, 0); x.fill();
    // pillow seam
    x.strokeStyle = 'rgba(180,180,170,0.5)'; x.lineWidth = 1; x.beginPath(); x.moveTo(20, 158); x.quadraticCurveTo(37, 156, 54, 158); x.stroke();
    // blanket
    x.fillStyle = lg(x, 156, 198, [[0, '#86a89a'], [0.5, '#5a7e72'], [1, '#3a564c']]); rr(x, 56, 158, 66, 36, 6); x.fill();
    // blanket folds
    for (i = 0; i < 5; i++) {
      x.fillStyle = 'rgba(20,40,34,0.32)'; x.fillRect(64 + i * 12, 162, 2, 30);
      x.fillStyle = 'rgba(220,240,230,0.16)'; x.fillRect(67 + i * 12, 162, 3, 28);
    }
    // blanket top edge and shadow
    x.fillStyle = 'rgba(255,255,255,0.24)'; rr(x, 60, 158, 58, 4, 3); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(56, 192, 66, 2);
    // wheels with spokes
    wheel(x, 20, 232, 9); wheel(x, 112, 232, 9);
    // wheel caps
    x.fillStyle = '#c8cec8'; ell(x, 20, 232, 2.5, 2.5, 0); x.fill(); ell(x, 112, 232, 2.5, 2.5, 0); x.fill();
  };

  S.cot = function (x) {
    sh(x, 64, 56, 0.36);
    tube(x, 16, 150, 16, 242, 4); tube(x, 112, 168, 112, 242, 4);
    x.fillStyle = '#9aa49e'; ell(x, 16, 147, 4, 4, 0); x.fill();
    for (var i = 0; i < 3; i++) tube(x, 16, 158 + i * 14, 16, 172 + i * 14, 2);
    x.fillStyle = steel(x, 190, 204); x.fillRect(12, 192, 104, 8);
    x.fillStyle = lg(x, 176, 198, [[0, '#c2c0aa'], [0.5, '#9c9a84'], [1, '#66685c']]); rr(x, 14, 176, 102, 22, 5); x.fill();
    x.fillStyle = 'rgba(80,50,30,0.3)'; ell(x, 46, 186, 18, 5, 0); x.fill(); ell(x, 86, 190, 12, 4, 0); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.2)'; x.fillRect(18, 177, 94, 2);
    x.fillStyle = lg(x, 168, 190, [[0, '#8a7a5a'], [1, '#564a36']]); rr(x, 84, 170, 38, 22, 6); x.fill();
    x.fillStyle = 'rgba(255,240,210,0.16)'; x.fillRect(88, 171, 30, 2);
    tube(x, 20, 198, 20, 234, 3); tube(x, 110, 198, 110, 234, 3);
  };

  S.gurney = function (x) {
    sh(x, 64, 58, 0.42);
    // frame and wheels
    tube(x, 26, 176, 26, 232, 4); tube(x, 102, 176, 102, 232, 4);
    x.strokeStyle = '#59635f'; x.lineWidth = 4; x.beginPath(); x.moveTo(28, 184); x.lineTo(100, 222); x.moveTo(100, 184); x.lineTo(28, 222); x.stroke();
    x.strokeStyle = '#aab4ae'; x.lineWidth = 2; x.beginPath(); x.moveTo(28, 183); x.lineTo(99, 220); x.moveTo(100, 183); x.lineTo(29, 220); x.stroke();
    wheel(x, 26, 233, 9); wheel(x, 102, 233, 9);
    // mattress
    x.fillStyle = lg(x, 150, 178, [[0, '#f0f0e6'], [0.5, '#c6ccc0'], [1, '#7e8a82']]); rr(x, 8, 150, 112, 28, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.45)'; x.fillRect(12, 151, 104, 2);
    x.fillStyle = 'rgba(110,80,50,0.25)'; ell(x, 70, 166, 20, 5, 0); x.fill();
    x.fillStyle = lg(x, 138, 156, [[0, '#fbfbf4'], [1, '#b8c0b4']]); rr(x, 14, 139, 36, 19, 8); x.fill();
    // side rails
    x.strokeStyle = '#8a948e'; x.lineWidth = 3; x.beginPath(); x.moveTo(8, 134); x.lineTo(120, 134); x.moveTo(22, 134); x.lineTo(22, 152); x.moveTo(60, 134); x.lineTo(60, 152); x.moveTo(106, 134); x.lineTo(106, 152); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.4)'; x.lineWidth = 1; x.beginPath(); x.moveTo(8, 133); x.lineTo(120, 133); x.stroke();
    // strap
    x.fillStyle = '#4a3a2a'; x.fillRect(66, 148, 5, 32); x.fillStyle = '#c2a45a'; x.fillRect(65, 160, 7, 4);
  };

  S.wheelchair = function (x) {
    sh(x, 64, 40, 0.4);
    // big wheel
    x.strokeStyle = '#1c2020'; x.lineWidth = 5; x.beginPath(); x.arc(82, 202, 30, 0, 7); x.stroke();
    x.strokeStyle = '#aab4ae'; x.lineWidth = 2; x.beginPath(); x.arc(82, 202, 25, 0, 7); x.stroke();
    for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5; x.strokeStyle = 'rgba(190,198,192,0.7)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(82, 202); x.lineTo(82 + Math.cos(a) * 24, 202 + Math.sin(a) * 24); x.stroke(); }
    x.fillStyle = '#6c7672'; ell(x, 82, 202, 5, 5, 0); x.fill();
    // frame
    tube(x, 34, 120, 34, 228, 3); tube(x, 34, 128, 82, 150, 3); tube(x, 82, 150, 82, 202, 3); tube(x, 40, 176, 82, 176, 3);
    wheel(x, 32, 232, 8);
    // seat and back
    x.fillStyle = lg(x, 122, 190, [[0, '#4a5a54'], [0.5, '#2e3c38'], [1, '#1a2422']]); rr(x, 32, 122, 46, 68, 8); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.12)'; rr(x, 34, 124, 10, 62, 5); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.35)'; for (i = 0; i < 3; i++) x.fillRect(38, 142 + i * 14, 34, 2);
    x.fillStyle = lg(x, 176, 190, [[0, '#3c4a46'], [1, '#1e2826']]); rr(x, 36, 176, 62, 14, 6); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.14)'; x.fillRect(40, 177, 54, 2);
    // armrest and footrest
    x.fillStyle = '#2c3432'; rr(x, 30, 164, 50, 7, 3); x.fill(); x.fillStyle = 'rgba(255,255,255,0.16)'; x.fillRect(34, 165, 42, 1);
    x.strokeStyle = '#98a29e'; x.lineWidth = 3; x.beginPath(); x.moveTo(40, 196); x.lineTo(20, 218); x.lineTo(46, 222); x.stroke();
  };

  S.tub = function (x) {
    sh(x, 64, 58, 0.45);
    x.fillStyle = '#3a4240'; x.fillRect(20, 222, 8, 20); x.fillRect(100, 222, 8, 20);
    x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(14, 238, 18, 6); x.fillRect(90, 238, 18, 6);
    // outer tub
    x.fillStyle = hg(x, 6, 122, [[0, '#8c9690'], [0.2, '#e2e8e0'], [0.45, '#f4f6ee'], [0.8, '#b4beb6'], [1, '#6e7872']]);
    x.beginPath(); x.moveTo(6, 150); x.lineTo(122, 150); x.lineTo(112, 214); x.quadraticCurveTo(110, 228, 94, 228); x.lineTo(34, 228); x.quadraticCurveTo(18, 228, 16, 214); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.45)'; x.fillRect(22, 158, 6, 54);
    x.fillStyle = 'rgba(40,54,48,0.25)'; x.fillRect(96, 160, 10, 56);
    // inner water
    x.fillStyle = '#2a3f3a'; ell(x, 64, 152, 56, 12, 0); x.fill();
    x.fillStyle = lg(x, 142, 164, [[0, '#4e7a6e'], [0.5, '#27443e'], [1, '#12231f']]); ell(x, 64, 153, 51, 9, 0); x.fill();
    x.fillStyle = 'rgba(190,230,214,0.3)'; ell(x, 46, 150, 22, 3, -0.05); x.fill(); ell(x, 84, 156, 14, 2, 0.05); x.fill();
    x.strokeStyle = '#e8ece4'; x.lineWidth = 4; x.beginPath(); x.moveTo(7, 150); x.lineTo(121, 150); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.7)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(9, 149); x.lineTo(119, 149); x.stroke();
    // chrome taps
    x.strokeStyle = '#414a48'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(24, 150); x.lineTo(24, 108); x.quadraticCurveTo(24, 96, 38, 96); x.lineTo(44, 96); x.stroke();
    x.strokeStyle = '#c6cec8'; x.lineWidth = 4; x.beginPath(); x.moveTo(24, 150); x.lineTo(24, 108); x.quadraticCurveTo(24, 96, 38, 96); x.lineTo(44, 96); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.65)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(22, 148); x.lineTo(22, 108); x.quadraticCurveTo(22, 93, 38, 93); x.stroke();
    x.fillStyle = '#b8c0ba'; rr(x, 14, 126, 20, 6, 3); x.fill(); rr(x, 14, 134, 20, 6, 3); x.fill();
    x.fillStyle = 'rgba(170,214,198,0.6)'; x.fillRect(43, 98, 2, 10); x.fillStyle = 'rgba(180,220,210,0.35)'; ell(x, 44, 152, 10, 3, 0); x.fill();
  };

  S.boiler = function (x) {
    sh(x, 64, 54, 0.5);
    tube(x, 26, 58, 26, 100, 6); tube(x, 102, 50, 102, 100, 7);
    x.fillStyle = hg(x, 14, 114, [[0, '#2e2620'], [0.25, '#7a5a3c'], [0.45, '#a67a4e'], [0.7, '#5c4430'], [1, '#241e1a']]);
    rr(x, 16, 96, 96, 150, 18); x.fill();
    x.fillStyle = lg(x, 58, 100, [[0, '#8a6c4c'], [1, '#3c2e22']]); ell(x, 64, 96, 48, 22, 0); x.fill();
    x.fillStyle = 'rgba(255,220,170,0.18)'; ell(x, 52, 88, 26, 8, -0.2); x.fill();
    for (var r = 0; r < 5; r++) for (var c = 0; c < 7; c++) {
      var rx = 24 + c * 13, ry = 110 + r * 26 + (c % 2) * 5;
      x.fillStyle = 'rgba(20,14,10,0.65)'; ell(x, rx + 1, ry + 1, 2, 2, 0); x.fill();
      x.fillStyle = 'rgba(255,220,170,0.4)'; ell(x, rx, ry, 1.5, 1.5, 0); x.fill();
    }
    // gauge
    x.fillStyle = '#b8b29a'; ell(x, 64, 124, 13, 13, 0); x.fill(); x.fillStyle = '#e6e0c8'; ell(x, 64, 124, 10, 10, 0); x.fill();
    x.strokeStyle = '#3a3028'; x.lineWidth = 1.5; for (var k = 0; k < 9; k++) { var a = Math.PI * 0.8 + k * Math.PI * 0.225; x.beginPath(); x.moveTo(64 + Math.cos(a) * 7.5, 124 + Math.sin(a) * 7.5); x.lineTo(64 + Math.cos(a) * 9.5, 124 + Math.sin(a) * 9.5); x.stroke(); }
    x.strokeStyle = '#a03020'; x.lineWidth = 2; x.beginPath(); x.moveTo(64, 124); x.lineTo(71, 118); x.stroke(); x.fillStyle = '#2a241c'; ell(x, 64, 124, 2, 2, 0); x.fill();
    // fire door slit
    x.fillStyle = '#2a221c'; rr(x, 40, 164, 48, 44, 5); x.fill(); x.fillStyle = '#12100c'; rr(x, 45, 169, 38, 34, 4); x.fill();
    x.fillStyle = rg(x, 64, 188, 1, 24, [[0, 'rgba(255,220,120,0.95)'], [0.5, 'rgba(255,120,40,0.8)'], [1, 'rgba(120,40,10,0)']]); rr(x, 48, 178, 32, 16, 6); x.fill();
    glow(x, 64, 186, 42, '255,140,60', 0.4);
    for (k = 0; k < 3; k++) { x.fillStyle = '#6a6258'; ell(x, 46 + k * 18, 174, 1.8, 1.8, 0); x.fill(); }
    x.fillStyle = '#8ed08a'; ell(x, 94, 124, 3.5, 3.5, 0); x.fill(); glow(x, 94, 124, 10, '120,240,140', 0.5);
    x.fillStyle = 'rgba(150,90,40,0.35)'; x.fillRect(22, 190, 8, 52); x.fillRect(98, 176, 7, 66);
  };

  S.tank = function (x) {
    sh(x, 64, 36, 0.45);
    x.fillStyle = '#3a3830'; rr(x, 38, 230, 52, 14, 3); x.fill(); x.fillStyle = 'rgba(255,255,255,0.1)'; x.fillRect(40, 231, 48, 2);
    var g = hg(x, 36, 92, [[0, 'rgba(24,60,52,0.92)'], [0.25, 'rgba(90,150,128,0.82)'], [0.45, 'rgba(58,110,94,0.82)'], [0.8, 'rgba(24,58,50,0.92)'], [1, 'rgba(10,26,24,0.96)']]);
    x.fillStyle = g; x.fillRect(38, 60, 52, 172);
    // pale shape inside
    x.fillStyle = 'rgba(196,204,180,0.34)'; ell(x, 64, 136, 11, 14, 0); x.fill();
    x.beginPath(); x.moveTo(48, 210); x.quadraticCurveTo(48, 152, 64, 150); x.quadraticCurveTo(80, 152, 80, 210); x.closePath(); x.fill();
    x.fillStyle = 'rgba(20,30,26,0.5)'; ell(x, 59, 134, 2, 3, 0); x.fill(); ell(x, 69, 134, 2, 3, 0); x.fill();
    // fluid surface and bubbles
    x.fillStyle = 'rgba(170,220,196,0.35)'; ell(x, 64, 84, 25, 5, 0); x.fill();
    for (var i = 0; i < 9; i++) { x.fillStyle = 'rgba(210,240,226,0.3)'; ell(x, 46 + (i * 37 % 34), 96 + (i * 53 % 110), 1.5 + (i % 3), 1.5 + (i % 3), 0); x.fill(); }
    x.fillStyle = 'rgba(230,250,240,0.2)'; x.fillRect(44, 64, 5, 164);
    x.fillStyle = 'rgba(210,230,220,0.12)'; x.fillRect(56, 64, 3, 164); x.fillRect(80, 64, 4, 164);
    // brass caps
    x.fillStyle = hg(x, 34, 94, [[0, '#3a3020'], [0.3, '#b89a5a'], [0.55, '#e0c684'], [0.8, '#7a6238'], [1, '#302618']]);
    rr(x, 34, 48, 60, 18, 4); x.fill(); rr(x, 34, 224, 60, 18, 4); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(38, 50, 52, 2); x.fillRect(38, 226, 52, 2);
    for (i = 0; i < 5; i++) { x.fillStyle = 'rgba(30,24,14,0.6)'; ell(x, 42 + i * 11, 57, 1.6, 1.6, 0); x.fill(); ell(x, 42 + i * 11, 233, 1.6, 1.6, 0); x.fill(); }
    x.fillStyle = '#6a7680'; rr(x, 54, 30, 20, 20, 3); x.fill(); x.fillStyle = '#8a969e'; x.fillRect(58, 26, 12, 6);
  };

  S.pipes = function (x) {
    var rows = [[92, 9, '#7a8a86'], [132, 7, '#6a7874'], [170, 11, '#8a7a62']];
    for (var r = 0; r < rows.length; r++) {
      var y = rows[r][0], rad = rows[r][1];
      if (r === 0) { x.fillStyle = '#4a5654'; rr(x, 76, 60, rad * 2, 70, 4); x.fill(); }
      x.fillStyle = hg(x, 0, 128, [[0, 'rgba(30,38,36,0.9)'], [0.2, rows[r][2]], [0.4, '#d0d8d2'], [0.62, rows[r][2]], [1, 'rgba(24,30,28,0.95)']]);
      x.fillRect(2, y - rad, 124, rad * 2);
      x.fillStyle = 'rgba(20,24,22,0.5)'; x.fillRect(2, y + rad - 2, 124, 2);
      for (var f = 0; f < 3; f++) {
        var fx = 16 + f * 44 + r * 8;
        x.fillStyle = hg(x, fx, fx + 10, [[0, '#2a3230'], [0.4, '#9aa6a0'], [1, '#2a3230']]); x.fillRect(fx, y - rad - 4, 10, rad * 2 + 8);
        x.fillStyle = 'rgba(20,24,22,0.7)'; ell(x, fx + 3, y - rad - 1, 1.5, 1.5, 0); x.fill(); ell(x, fx + 7, y + rad + 1, 1.5, 1.5, 0); x.fill();
      }
    }
    // valve wheel
    x.strokeStyle = '#5a2c22'; x.lineWidth = 5; x.beginPath(); x.arc(94, 132, 15, 0, 7); x.stroke();
    x.strokeStyle = '#b84a34'; x.lineWidth = 3; x.beginPath(); x.arc(94, 132, 15, 0, 7); x.stroke();
    x.strokeStyle = '#8a3a2a'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(80, 132); x.lineTo(108, 132); x.moveTo(94, 118); x.lineTo(94, 146); x.stroke();
    x.fillStyle = '#c2a45a'; ell(x, 94, 132, 3.5, 3.5, 0); x.fill();
    x.fillStyle = 'rgba(130,74,34,0.4)'; x.fillRect(34, 102, 5, 30); x.fillRect(70, 180, 6, 18); x.fillRect(104, 140, 4, 26);
  };

  S.breaker = function (x) {
    x.fillStyle = '#4a5654'; rr(x, 40, 60, 12, 50, 3); x.fill(); rr(x, 76, 68, 9, 42, 3); x.fill();
    x.fillStyle = hg(x, 26, 102, [[0, '#3a4442'], [0.3, '#7c8a86'], [0.65, '#56625e'], [1, '#2a3230']]);
    rr(x, 26, 96, 76, 104, 5); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(28, 98, 72, 2);
    x.strokeStyle = '#1c2422'; x.lineWidth = 3; rr(x, 27.5, 97.5, 73, 101, 5); x.stroke();
    // fuse sockets
    for (var i = 0; i < 3; i++) {
      x.fillStyle = '#161c1a'; ell(x, 42 + i * 21, 122, 8, 8, 0); x.fill();
      x.fillStyle = '#b8b29c'; rr(x, 38 + i * 21, 116, 8, 12, 2); x.fill(); x.fillStyle = '#d8d2bc'; rr(x, 39 + i * 21, 115, 6, 3, 1); x.fill();
    }
    // main lever
    x.fillStyle = '#1a201e'; rr(x, 52, 142, 24, 38, 4); x.fill();
    x.fillStyle = lg(x, 140, 180, [[0, '#d0d4c8'], [1, '#6a706a']]); rr(x, 58, 140, 12, 28, 4); x.fill();
    x.fillStyle = '#b03a2a'; rr(x, 56, 136, 16, 9, 3); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(60, 138, 8, 1.5);
    // warning plate and lamp
    x.fillStyle = '#d8c05a'; poly(x, [[82, 152], [96, 152], [89, 166]]); x.fill(); x.fillStyle = '#2a2418'; x.fillRect(88, 155, 2, 5); x.fillRect(88, 161, 2, 2);
    x.fillStyle = '#8ed08a'; ell(x, 36, 166, 4, 4, 0); x.fill(); glow(x, 36, 166, 14, '120,240,140', 0.5);
    x.fillStyle = '#8a8470'; x.font = '6px Arial'; x.fillText('MAIN', 60, 196);
  };

  S.keypad = function (x, col) {
    col = col || '#4a5654';
    x.fillStyle = hg(x, 40, 88, [[0, '#2e3836'], [0.35, col], [0.7, '#3a4442'], [1, '#1c2422']]);
    rr(x, 40, 118, 48, 78, 6); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.2)'; x.fillRect(42, 120, 44, 2);
    x.strokeStyle = '#141a18'; x.lineWidth = 2; rr(x, 41, 119, 46, 76, 6); x.stroke();
    x.fillStyle = '#0e2218'; rr(x, 46, 126, 36, 14, 3); x.fill();
    x.fillStyle = 'rgba(120,230,160,0.85)'; x.font = '7px monospace'; x.fillText('ENTER', 53, 136);
    glow(x, 64, 133, 20, '90,220,150', 0.25);
    for (var r = 0; r < 4; r++) for (var c = 0; c < 3; c++) {
      x.fillStyle = '#1c2220'; rr(x, 48 + c * 11, 145 + r * 10, 8, 7, 2); x.fill();
      x.fillStyle = 'rgba(190,200,190,0.6)'; x.fillRect(50 + c * 11, 147 + r * 10, 4, 1);
    }
    x.fillStyle = '#3a4442'; x.fillRect(58, 190, 12, 8); x.fillStyle = '#8a948e'; x.fillRect(62, 192, 4, 4);
  };

  S.medcart = function (x) {
    sh(x, 64, 42, 0.4);
    tube(x, 30, 160, 30, 232, 3); tube(x, 98, 160, 98, 232, 3);
    wheel(x, 30, 236, 7); wheel(x, 98, 236, 7);
    x.fillStyle = hg(x, 26, 102, [[0, '#55605c'], [0.25, '#b6c0ba'], [0.6, '#7e8a84'], [1, '#3c4642']]);
    rr(x, 26, 160, 76, 66, 3); x.fill();
    for (var i = 0; i < 3; i++) {
      var y = 164 + i * 21;
      x.fillStyle = 'rgba(0,0,0,0.28)'; rr(x, 30, y, 68, 17, 2); x.fill();
      x.fillStyle = hg(x, 30, 98, [[0, '#6a7672'], [0.3, '#c2ccc6'], [1, '#5a6662']]); rr(x, 31, y + 1, 66, 15, 2); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(33, y + 2, 62, 1);
      x.fillStyle = '#343c3a'; rr(x, 54, y + 6, 20, 4, 2); x.fill(); x.fillStyle = '#c2a45a'; x.fillRect(56, y + 7, 16, 1);
    }
    x.fillStyle = hg(x, 22, 106, [[0, '#55605c'], [0.3, '#c2ccc6'], [0.65, '#7e8a84'], [1, '#3c4642']]); rr(x, 22, 150, 84, 12, 3); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(26, 151, 76, 2);
    // tray with instruments and bottles
    x.fillStyle = steel(x, 138, 150); rr(x, 34, 140, 44, 11, 4); x.fill();
    x.fillStyle = '#c8d0cc'; x.fillRect(38, 138, 12, 3); x.fillRect(56, 137, 16, 3);
    x.fillStyle = '#a8b8b0'; rr(x, 84, 126, 9, 24, 2); x.fill(); x.fillRect(86, 122, 5, 5); x.fillStyle = '#d8d2c0'; x.fillRect(86, 130, 6, 8);
    x.fillStyle = '#7a5a3a'; rr(x, 96, 132, 8, 18, 2); x.fill(); x.fillStyle = '#d8d2c0'; x.fillRect(97, 138, 6, 6);
  };

  S.ivstand = function (x) {
    sh(x, 64, 26, 0.32);
    x.strokeStyle = '#8a948e'; x.lineWidth = 3; x.beginPath(); x.moveTo(34, 226); x.lineTo(94, 226); x.moveTo(46, 226); x.lineTo(82, 226); x.moveTo(64, 196); x.lineTo(64, 232); x.stroke();
    wheel(x, 34, 231, 5); wheel(x, 94, 231, 5); wheel(x, 64, 233, 4);
    x.strokeStyle = '#aab4ae'; x.lineWidth = 4; x.beginPath(); x.moveTo(64, 236); x.lineTo(64, 42); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.4)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(63, 234); x.lineTo(63, 42); x.stroke();
    x.strokeStyle = '#98a29e'; x.lineWidth = 3; x.beginPath(); x.moveTo(44, 46); x.lineTo(84, 46); x.moveTo(44, 46); x.lineTo(44, 52); x.moveTo(84, 46); x.lineTo(84, 52); x.stroke();
    // IV bag
    x.fillStyle = 'rgba(210,230,224,0.8)'; rr(x, 36, 54, 22, 42, 5); x.fill();
    x.fillStyle = 'rgba(150,200,120,0.65)'; rr(x, 37, 70, 20, 25, 4); x.fill();
    x.strokeStyle = 'rgba(255,255,255,0.6)'; x.lineWidth = 1.5; rr(x, 36.5, 54.5, 21, 41, 5); x.stroke();
    x.fillStyle = '#d8d2c0'; x.fillRect(42, 96, 10, 8); x.fillStyle = 'rgba(40,40,36,0.5)'; x.fillRect(43, 99, 8, 1);
    x.strokeStyle = 'rgba(210,220,210,0.75)'; x.lineWidth = 2; x.beginPath(); x.moveTo(47, 104); x.quadraticCurveTo(56, 150, 72, 168); x.quadraticCurveTo(82, 190, 76, 220); x.stroke();
  };

  S.curtain = function (x) {
    // rail
    x.fillStyle = steel(x, 58, 68); rr(x, 2, 58, 124, 7, 3); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(6, 59, 116, 1.5);
    var rnd = lcg(303);
    // two curtain panels with a centre gap
    var panels = [[8, 54], [72, 48]];
    for (var p = 0; p < panels.length; p++) {
      var x0 = panels[p][0], w = panels[p][1];
      var base = lg(x, 66, 244, [[0, 'rgba(126,164,150,0.92)'], [0.35, 'rgba(88,128,116,0.92)'], [0.75, 'rgba(54,90,80,0.92)'], [1, 'rgba(30,54,48,0.95)']]);
      x.fillStyle = base; x.beginPath(); x.moveTo(x0, 66); x.lineTo(x0 + w, 66); x.lineTo(x0 + w + 4 + rnd() * 4, 240); x.lineTo(x0 - 2 - rnd() * 3, 240); x.closePath(); x.fill();
      for (var i = 0; i < 8; i++) {
        var fx = x0 + 2 + i * w / 8;
        x.fillStyle = 'rgba(10,26,22,0.28)'; x.beginPath(); x.moveTo(fx, 68); x.lineTo(fx + 3, 68); x.lineTo(fx + 4 + (fx - 64) * 0.04, 240); x.lineTo(fx + (fx - 64) * 0.04, 240); x.closePath(); x.fill();
        x.fillStyle = 'rgba(220,244,232,0.14)'; x.fillRect(fx + 3.5, 70, 2.5, 168);
      }
      x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(x0 + w * 0.5 - 2, 150, w * 0.5 + 6, 4);
      x.fillStyle = 'rgba(190,170,110,0.6)'; rr(x, x0 + w * 0.5 - 3, 149, 10, 6, 2); x.fill();
      for (i = 0; i < 9; i++) { x.fillStyle = '#8a948e'; ell(x, x0 + 3 + i * w / 9, 66, 2.5, 4, 0); x.fill(); }
    }
  };

  S.stool = function (x) {
    sh(x, 64, 26, 0.32);
    x.strokeStyle = '#5a6662'; x.lineWidth = 4; x.beginPath(); x.moveTo(32, 236); x.lineTo(64, 208); x.lineTo(96, 236); x.moveTo(64, 208); x.lineTo(64, 236); x.stroke();
    x.strokeStyle = '#aab4ae'; x.lineWidth = 2; x.beginPath(); x.moveTo(32, 234); x.lineTo(64, 207); x.lineTo(96, 234); x.stroke();
    wheel(x, 32, 239, 5); wheel(x, 96, 239, 5); wheel(x, 64, 239, 5);
    x.fillStyle = steel(x, 194, 212); x.fillRect(60, 194, 8, 34);
    x.fillStyle = lg(x, 170, 196, [[0, '#5a7a70'], [0.45, '#344f48'], [1, '#1c2e2a']]); rr(x, 40, 170, 48, 24, 9); x.fill();
    x.fillStyle = 'rgba(200,230,218,0.28)'; ell(x, 56, 174, 18, 4, -0.1); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(44, 190, 40, 3);
  };

  S.radiator = function (x) {
    sh(x, 64, 48, 0.34);
    tube(x, 20, 210, 20, 244, 3); tube(x, 104, 210, 104, 244, 3);
    for (var i = 0; i < 13; i++) {
      var rx = 17 + i * 7.4;
      x.fillStyle = hg(x, rx, rx + 8, [[0, '#4a4640'], [0.3, '#b8b2a2'], [0.55, '#8a8478'], [1, '#34302c']]);
      rr(x, rx, 176 + (i % 2) * 2, 8.5, 56 - (i % 2) * 4, 4); x.fill();
    }
    x.fillStyle = 'rgba(255,255,255,0.22)'; x.fillRect(18, 177, 92, 2);
    x.fillStyle = '#8a8478'; rr(x, 10, 206, 110, 8, 4); x.fill(); x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(14, 207, 102, 1.5);
    x.fillStyle = '#9a4a36'; ell(x, 112, 190, 6, 6, 0); x.fill(); x.fillStyle = '#d0a05a'; ell(x, 112, 190, 2.5, 2.5, 0); x.fill();
    x.fillStyle = 'rgba(130,74,34,0.35)'; x.fillRect(30, 214, 5, 28); x.fillRect(80, 218, 4, 22);
  };
})();
