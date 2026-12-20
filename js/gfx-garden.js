/* ASHWOOD - greenhouse, garden and sublevel props (128 x 256) */
(function () {
  var A = window.ASH, G = A.GFX, S = G.sprite;
  var lg = G.lg, hg = G.hg, rg = G.rg, rr = G.rr, ell = G.ell, poly = G.poly, sh = G.sh, glow = G.glow, lcg = G.lcg;
  function wood(x, y0, y1) { return lg(x, y0, y1, [[0, '#9a7850'], [0.4, '#6e5236'], [0.8, '#4a3522'], [1, '#2c1e14']]); }
  function leaf(x, cx, cy, len, ang, w, c0, c1) {
    x.save(); x.translate(cx, cy); x.rotate(ang);
    var g = x.createLinearGradient(0, 0, len, 0); g.addColorStop(0, c0 || '#1e3a24'); g.addColorStop(0.6, c1 || '#3f7444'); g.addColorStop(1, '#5c8a4a');
    x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(len * 0.5, -w, len, 0); x.quadraticCurveTo(len * 0.5, w, 0, 0); x.fill();
    x.strokeStyle = 'rgba(18,36,20,0.55)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, 0); x.lineTo(len * 0.95, 0); x.stroke();
    x.strokeStyle = 'rgba(220,240,200,0.18)'; x.lineWidth = 1;
    for (var i = 1; i < 4; i++) { var px = len * i / 4.2; x.beginPath(); x.moveTo(px, 0); x.lineTo(px + len * 0.12, -w * 0.42 * (1 - i / 5)); x.moveTo(px, 0); x.lineTo(px + len * 0.12, w * 0.42 * (1 - i / 5)); x.stroke(); }
    x.fillStyle = 'rgba(255,255,255,0.1)'; x.beginPath(); x.moveTo(2, 0); x.quadraticCurveTo(len * 0.5, -w, len * 0.92, 0); x.quadraticCurveTo(len * 0.5, -w * 0.5, 2, 0); x.fill();
    x.restore();
  }
  function potBase(x, top, bot, wTop, wBot, col0, col1) {
    x.fillStyle = hg(x, 64 - wBot / 2, 64 + wBot / 2, [[0, col1 || '#6a3a22'], [0.3, col0 || '#c88458'], [0.65, col0 || '#b06c44'], [1, '#4a2a1a']]);
    poly(x, [[64 - wTop / 2, top], [64 + wTop / 2, top], [64 + wBot / 2, bot], [64 - wBot / 2, bot]]); x.fill();
    x.fillStyle = 'rgba(30,18,12,0.35)'; ell(x, 64, top, wTop / 2, 4, 0); x.fill();
    x.fillStyle = lg(x, top - 6, top + 5, [[0, '#d8a074'], [1, '#8a5232']]); rr(x, 64 - wTop / 2 - 3, top - 6, wTop + 6, 11, 3); x.fill();
    x.fillStyle = 'rgba(255,240,220,0.25)'; x.fillRect(64 - wTop / 2, top - 4, wTop, 1.5);
  }

  S.planter = function (x) {
    var rnd = lcg(701);
    sh(x, 64, 56, 0.42);
    // foliage behind the box
    for (var i = 0; i < 12; i++) {
      var fx = 16 + i * 8.4, h = 58 + rnd() * 42;
      leaf(x, fx, 190, h, -Math.PI / 2 + (rnd() - 0.5) * 1.5, 11 + rnd() * 8, '#1c3a24', i % 3 ? '#3f7444' : '#4d7a3c');
    }
    for (i = 0; i < 9; i++) {
      var col = ['#d8b84a', '#d87a6a', '#e8e0c8', '#b87ac8'][i % 4], fx2 = 20 + rnd() * 88, fy = 96 + rnd() * 48;
      x.fillStyle = col; for (var k = 0; k < 5; k++) { var a = k * Math.PI * 2 / 5; ell(x, fx2 + Math.cos(a) * 3.5, fy + Math.sin(a) * 3.5, 2.6, 2.6, 0); x.fill(); }
      x.fillStyle = '#e8c45a'; ell(x, fx2, fy, 2, 2, 0); x.fill();
    }
    // wooden box
    x.fillStyle = wood(x, 182, 246); rr(x, 8, 182, 112, 64, 3); x.fill();
    for (i = 0; i < 3; i++) { x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(10, 200 + i * 20, 108, 1.5); x.fillStyle = 'rgba(255,232,196,0.16)'; x.fillRect(10, 202 + i * 20, 108, 1.5); }
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(8, 182, 112, 5); x.fillStyle = 'rgba(255,255,255,0.16)'; x.fillRect(10, 188, 108, 2);
    x.fillStyle = '#4a4640'; x.fillRect(8, 188, 8, 56); x.fillRect(112, 188, 8, 56); x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(10, 190, 2, 52); x.fillRect(114, 190, 2, 52);
    x.fillStyle = 'rgba(40,32,22,0.5)'; x.fillRect(20, 196, 88, 0.5);
    // soil lip
    x.fillStyle = '#2c2218'; rr(x, 12, 180, 104, 9, 4); x.fill(); x.fillStyle = 'rgba(120,90,60,0.5)'; for (i = 0; i < 14; i++) { ell(x, 16 + rnd() * 96, 181 + rnd() * 5, 2, 1, 0); x.fill(); }
  };

  S.pot = function (x) {
    var rnd = lcg(709);
    sh(x, 64, 26, 0.36);
    for (var i = 0; i < 8; i++) leaf(x, 64, 196, 34 + rnd() * 34, -Math.PI / 2 + (rnd() - 0.5) * 2.2, 8 + rnd() * 6, '#1e3c26', i % 2 ? '#407446' : '#557e42');
    potBase(x, 194, 246, 46, 34);
  };

  S.bucket = function (x) {
    sh(x, 64, 22, 0.32);
    x.strokeStyle = '#8a948e'; x.lineWidth = 2.5; x.beginPath(); x.arc(64, 190, 22, Math.PI, 0); x.stroke();
    x.fillStyle = hg(x, 42, 86, [[0, '#3a4240'], [0.3, '#b6c0ba'], [0.6, '#7e8a84'], [1, '#343c3a']]);
    poly(x, [[42, 190], [86, 190], [80, 244], [48, 244]]); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.28)'; x.fillRect(46, 192, 4, 48);
    x.fillStyle = '#2a3f3a'; ell(x, 64, 191, 21, 5, 0); x.fill();
    x.fillStyle = 'rgba(150,200,180,0.4)'; ell(x, 60, 191, 12, 2.5, 0); x.fill();
    x.strokeStyle = '#9aa49e'; x.lineWidth = 2; ell(x, 64, 191, 22, 5.5, 0); x.stroke();
    x.fillStyle = 'rgba(140,80,36,0.4)'; x.fillRect(50, 214, 6, 22);
  };

  S.plant = function (x) {
    var rnd = lcg(719);
    sh(x, 64, 34, 0.4);
    // trunk
    x.fillStyle = hg(x, 58, 70, [[0, '#3a2a1c'], [0.4, '#8a6a44'], [1, '#2e2016']]);
    x.beginPath(); x.moveTo(59, 246); x.quadraticCurveTo(62, 170, 60, 110); x.lineTo(68, 110); x.quadraticCurveTo(70, 170, 69, 246); x.closePath(); x.fill();
    for (var i = 0; i < 11; i++) {
      var a = -Math.PI / 2 + (i - 5) * 0.36 + (rnd() - 0.5) * 0.2, len = 46 + rnd() * 34, bx = 64, by = 104 + (i % 3) * 8;
      leaf(x, bx, by, len, a, 10 + rnd() * 7, '#183420', i % 2 ? '#3c6e40' : '#2f5c3a');
    }
    potBase(x, 198, 246, 42, 32, '#b8744e', '#6a3a24');
    x.fillStyle = '#2e2418'; ell(x, 64, 197, 19, 4, 0); x.fill();
  };

  S.plant_small = function (x) {
    var rnd = lcg(727);
    sh(x, 64, 24, 0.32);
    for (var i = 0; i < 7; i++) leaf(x, 64, 202, 22 + rnd() * 22, -Math.PI / 2 + (rnd() - 0.5) * 2.0, 6 + rnd() * 4, '#214026', i % 2 ? '#497a4a' : '#3a6440');
    potBase(x, 200, 246, 36, 26, '#c07c54', '#6e3e26');
  };

  S.growtable = function (x) {
    var rnd = lcg(733);
    sh(x, 64, 56, 0.4);
    x.fillStyle = '#2a1c12'; x.fillRect(14, 176, 9, 70); x.fillRect(105, 176, 9, 70);
    x.fillStyle = wood(x, 176, 188); x.fillRect(12, 178, 104, 8); x.fillStyle = 'rgba(255,232,196,0.2)'; x.fillRect(16, 179, 96, 1.5);
    x.fillStyle = wood(x, 214, 222); x.fillRect(16, 212, 96, 7);
    x.fillStyle = wood(x, 162, 178); rr(x, 6, 162, 116, 16, 3); x.fill();
    x.fillStyle = 'rgba(255,236,204,0.32)'; x.fillRect(10, 163, 108, 2); x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(8, 175, 112, 3);
    // pots with seedlings on top
    for (var i = 0; i < 4; i++) {
      var px = 20 + i * 17;
      x.fillStyle = hg(x, px, px + 13, [[0, '#6a3a22'], [0.4, '#c88458'], [1, '#4a2a1a']]); poly(x, [[px, 152], [px + 13, 152], [px + 11, 163], [px + 2, 163]]); x.fill();
      x.fillStyle = '#8a5232'; rr(x, px - 1, 150, 15, 4, 1.5); x.fill();
      x.strokeStyle = '#3f7444'; x.lineWidth = 2; x.beginPath(); x.moveTo(px + 6, 150); x.lineTo(px + 5 + (i % 2) * 3, 140); x.stroke();
      x.fillStyle = '#4d8448'; ell(x, px + 4, 140, 4, 2.5, -0.5); x.fill(); ell(x, px + 9, 138, 4, 2.5, 0.5); x.fill();
    }
    // soil bag and trowel and watering can
    x.fillStyle = '#8a6e4a'; rr(x, 78, 138, 26, 24, 4); x.fill(); x.fillStyle = '#d8ccb0'; x.fillRect(82, 146, 18, 9); x.fillStyle = 'rgba(40,36,30,0.5)'; x.fillRect(84, 149, 14, 1); x.fillRect(84, 152, 10, 1);
    x.fillStyle = 'rgba(255,255,255,0.14)'; rr(x, 80, 140, 6, 18, 3); x.fill();
    x.strokeStyle = '#8a6a3a'; x.lineWidth = 3; x.beginPath(); x.moveTo(24, 210); x.lineTo(44, 200); x.stroke(); x.fillStyle = '#9a9488'; ell(x, 48, 198, 8, 4, 0.4); x.fill();
    // lower shelf: stacked pots and sack
    for (i = 0; i < 3; i++) { x.fillStyle = hg(x, 26, 44, [[0, '#6a3a22'], [0.4, '#b8744e'], [1, '#4a2a1a']]); poly(x, [[26, 198 - i * 4], [44, 198 - i * 4], [41, 210 - i * 4], [29, 210 - i * 4]]); x.fill(); }
    x.fillStyle = '#7a6244'; rr(x, 72, 190, 30, 22, 5); x.fill(); x.fillStyle = 'rgba(255,240,210,0.15)'; rr(x, 75, 192, 7, 18, 4); x.fill();
  };

  S.wheelbarrow = function (x) {
    sh(x, 64, 48, 0.4);
    // handles and legs
    x.strokeStyle = '#6a4a2e'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(20, 244); x.lineTo(102, 168); x.moveTo(30, 220); x.lineTo(100, 160); x.stroke();
    x.strokeStyle = '#a17c54'; x.lineWidth = 2; x.beginPath(); x.moveTo(21, 242); x.lineTo(102, 167); x.stroke();
    x.fillStyle = '#3a3a36'; x.fillRect(84, 212, 5, 34);
    // tray
    x.fillStyle = hg(x, 22, 112, [[0, '#283832'], [0.25, '#5c7868'], [0.55, '#48685a'], [1, '#22302c']]);
    poly(x, [[18, 170], [100, 152], [112, 192], [86, 212], [34, 214], [18, 194]]); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.16)'; poly(x, [[20, 172], [99, 155], [102, 162], [24, 180]]); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.3)'; poly(x, [[34, 200], [106, 186], [110, 192], [86, 210], [34, 212]]); x.fill();
    x.fillStyle = 'rgba(120,76,38,0.5)'; ell(x, 62, 190, 16, 6, -0.15); x.fill();
    // soil and a seedling in the tray
    x.fillStyle = '#3a2c1c'; ell(x, 64, 176, 32, 8, -0.12); x.fill();
    x.strokeStyle = '#4d8448'; x.lineWidth = 3; x.beginPath(); x.moveTo(66, 172); x.lineTo(64, 152); x.stroke(); x.fillStyle = '#5a9450'; ell(x, 59, 152, 7, 4, -0.5); x.fill(); ell(x, 70, 150, 7, 4, 0.5); x.fill();
    // wheel
    x.strokeStyle = '#1c2020'; x.lineWidth = 6; x.beginPath(); x.arc(34, 228, 18, 0, 7); x.stroke();
    x.strokeStyle = '#98a29e'; x.lineWidth = 2; x.beginPath(); x.arc(34, 228, 14, 0, 7); x.stroke();
    x.strokeStyle = 'rgba(190,198,192,0.7)'; x.lineWidth = 1.3; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; x.beginPath(); x.moveTo(34, 228); x.lineTo(34 + Math.cos(a) * 13, 228 + Math.sin(a) * 13); x.stroke(); }
    x.fillStyle = '#7a8480'; ell(x, 34, 228, 4, 4, 0); x.fill();
  };

  S.sacks = function (x) {
    sh(x, 64, 52, 0.4);
    function sack(cx, cy, w, h, c) {
      var g = hg(x, cx - w / 2, cx + w / 2, [[0, '#5a4a30'], [0.3, '#b8a274'], [0.6, '#9a8458'], [1, '#4a3c26']]);
      x.fillStyle = g; x.beginPath(); x.moveTo(cx - w / 2, cy + h / 2); x.quadraticCurveTo(cx - w * 0.62, cy - h * 0.1, cx - w * 0.3, cy - h / 2); x.quadraticCurveTo(cx, cy - h * 0.6, cx + w * 0.3, cy - h / 2); x.quadraticCurveTo(cx + w * 0.62, cy - h * 0.1, cx + w / 2, cy + h / 2); x.closePath(); x.fill();
      x.fillStyle = 'rgba(0,0,0,0.25)'; ell(x, cx + w * 0.2, cy + h * 0.2, w * 0.26, h * 0.22, 0.2); x.fill();
      x.fillStyle = 'rgba(255,240,210,0.16)'; ell(x, cx - w * 0.18, cy - h * 0.1, w * 0.16, h * 0.26, -0.3); x.fill();
      x.fillStyle = 'rgba(50,38,24,0.55)'; x.fillRect(cx - w * 0.2, cy - h * 0.14, w * 0.4, 2); x.fillRect(cx - w * 0.16, cy + h * 0.06, w * 0.32, 2);
      x.fillStyle = '#3a2e1c'; x.beginPath(); x.moveTo(cx - 8, cy - h / 2 + 2); x.lineTo(cx - 13, cy - h / 2 - 8); x.lineTo(cx - 4, cy - h / 2 - 2); x.closePath(); x.fill();
    }
    sack(42, 216, 48, 58, 0); sack(86, 218, 44, 52, 0); sack(64, 172, 48, 54, 0);
    sack(40, 170, 36, 42, 0);
  };

  S.hose = function (x) {
    x.fillStyle = '#3a4240'; x.fillRect(24, 118, 8, 66); x.fillRect(96, 118, 8, 66);
    x.fillStyle = '#8a948e'; rr(x, 20, 110, 88, 10, 4); x.fill(); x.fillStyle = 'rgba(255,255,255,0.28)'; x.fillRect(24, 111, 80, 2);
    for (var r = 0; r < 4; r++) {
      x.strokeStyle = '#1e2c24'; x.lineWidth = 8; ell(x, 64, 160, 36 - r * 3, 34 - r * 2, 0); x.stroke();
      x.strokeStyle = '#4a7a5a'; x.lineWidth = 5; ell(x, 64, 160, 36 - r * 3, 34 - r * 2, 0); x.stroke();
      x.strokeStyle = 'rgba(200,230,200,0.3)'; x.lineWidth = 1.6; ell(x, 63, 158, 36 - r * 3, 34 - r * 2, 0); x.stroke();
    }
    x.strokeStyle = '#3a6448'; x.lineWidth = 6; x.beginPath(); x.moveTo(98, 176); x.quadraticCurveTo(118, 186, 112, 202); x.stroke();
    x.fillStyle = '#c2a45a'; rr(x, 106, 198, 12, 12, 3); x.fill(); x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(108, 200, 8, 2);
  };

  S.restraint = function (x) {
    sh(x, 64, 34, 0.42);
    x.fillStyle = wood(x, 82, 246);
    rr(x, 40, 78, 48, 100, 16); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(60, 82, 24, 92); x.fillStyle = 'rgba(255,232,194,0.2)'; x.fillRect(44, 86, 3, 84);
    x.fillStyle = '#2c1c12'; x.fillRect(44, 118, 40, 3); x.fillRect(44, 142, 40, 3);
    // arm straps and chest strap
    x.fillStyle = '#3e2c1e'; rr(x, 26, 148, 22, 9, 3); x.fill(); rr(x, 80, 148, 22, 9, 3); x.fill();
    x.fillStyle = '#c2a45a'; x.fillRect(34, 150, 6, 5); x.fillRect(88, 150, 6, 5);
    x.fillStyle = '#4a3222'; rr(x, 44, 124, 40, 8, 2); x.fill(); x.fillStyle = '#c2a45a'; x.fillRect(60, 125, 8, 6);
    // seat and legs
    x.fillStyle = wood(x, 180, 200); rr(x, 32, 180, 64, 20, 5); x.fill(); x.fillStyle = 'rgba(255,238,204,0.28)'; x.fillRect(36, 182, 56, 2);
    x.fillStyle = '#3e2c1e'; rr(x, 30, 176, 14, 8, 3); x.fill(); rr(x, 84, 176, 14, 8, 3); x.fill();
    x.fillStyle = '#2c1c12'; x.fillRect(36, 200, 9, 46); x.fillRect(83, 200, 9, 46);
    x.fillStyle = 'rgba(70,24,16,0.5)'; ell(x, 60, 190, 13, 5, 0); x.fill();
    x.fillStyle = 'rgba(70,24,16,0.45)'; x.fillRect(58, 94, 3, 26);
  };

  S.furnace = function (x) {
    sh(x, 64, 56, 0.48);
    // chimney
    x.fillStyle = hg(x, 78, 102, [[0, '#2e2a26'], [0.35, '#6a5f54'], [0.7, '#453e38'], [1, '#1e1c1a']]);
    x.fillRect(80, 24, 22, 100); x.fillStyle = '#5a5248'; rr(x, 76, 20, 30, 10, 3); x.fill(); x.fillStyle = 'rgba(255,255,255,0.2)'; x.fillRect(82, 26, 3, 94);
    // cast iron body
    x.fillStyle = hg(x, 14, 114, [[0, '#1e1c1c'], [0.25, '#4a4440'], [0.5, '#62584e'], [0.8, '#36302c'], [1, '#181616']]);
    rr(x, 14, 108, 100, 138, 10); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.14)'; x.fillRect(18, 110, 92, 2); x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(16, 238, 96, 8);
    // rivet border
    for (var i = 0; i < 9; i++) { x.fillStyle = 'rgba(10,10,10,0.75)'; ell(x, 20 + i * 11, 116, 2, 2, 0); x.fill(); ell(x, 20 + i * 11, 232, 2, 2, 0); x.fill(); x.fillStyle = 'rgba(255,220,180,0.3)'; ell(x, 19.3 + i * 11, 115.3, 1, 1, 0); x.fill(); }
    // grate window with fire
    x.fillStyle = '#14100e'; rr(x, 30, 138, 58, 44, 5); x.fill();
    x.fillStyle = rg(x, 59, 164, 2, 34, [[0, 'rgba(255,236,160,0.98)'], [0.35, 'rgba(255,140,40,0.9)'], [0.75, 'rgba(160,50,10,0.6)'], [1, 'rgba(40,10,4,0)']]); rr(x, 33, 146, 52, 32, 8); x.fill();
    glow(x, 59, 162, 56, '255,130,50', 0.5);
    x.fillStyle = 'rgba(30,24,20,0.95)'; for (i = 0; i < 4; i++) x.fillRect(38 + i * 13, 142, 4, 36);
    // side firebox door glow
    x.fillStyle = '#8a8478'; x.font = '7px Arial'; x.fillText('No 4', 82, 156);
    x.fillStyle = 'rgba(140,80,36,0.4)'; x.fillRect(18, 184, 10, 50); x.fillRect(100, 172, 9, 62);
    x.fillStyle = '#8a6a46'; rr(x, 40, 196, 46, 22, 3); x.fill(); x.fillStyle = 'rgba(255,255,255,0.16)'; x.fillRect(44, 198, 38, 2); x.fillStyle = '#2a241e'; x.fillRect(58, 204, 10, 4);
  };

  S.fire = function (x) {
    sh(x, 64, 36, 0.46);
    glow(x, 64, 122, 76, '255,140,50', 0.42);
    // rusted burn barrel
    x.fillStyle = hg(x, 34, 94, [[0, '#2a221c'], [0.25, '#6e4c32'], [0.5, '#966444'], [0.8, '#4c3424'], [1, '#201814']]);
    rr(x, 36, 150, 56, 96, 6); x.fill();
    for (var i = 0; i < 3; i++) { var y = 164 + i * 26; x.fillStyle = lg(x, y, y + 5, [[0, '#c08a5a'], [0.5, '#5c3e28'], [1, '#241a14']]); x.fillRect(35, y, 58, 5); x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(35, y + 5, 58, 2); }
    x.fillStyle = '#1a1210'; ell(x, 64, 152, 28, 8, 0); x.fill(); x.strokeStyle = '#7a5638'; x.lineWidth = 3; ell(x, 64, 152, 28, 8, 0); x.stroke();
    x.fillStyle = '#ff9a3c'; ell(x, 64, 153, 22, 5, 0); x.fill();
    // flames
    x.fillStyle = 'rgba(255,120,30,0.92)';
    x.beginPath(); x.moveTo(40, 156); x.quadraticCurveTo(34, 126, 50, 112); x.quadraticCurveTo(50, 130, 58, 118); x.quadraticCurveTo(62, 92, 72, 70); x.quadraticCurveTo(76, 104, 84, 112); x.quadraticCurveTo(90, 100, 92, 122); x.quadraticCurveTo(96, 140, 88, 156); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,180,60,0.9)';
    x.beginPath(); x.moveTo(48, 156); x.quadraticCurveTo(46, 134, 58, 122); x.quadraticCurveTo(60, 140, 66, 128); x.quadraticCurveTo(68, 106, 74, 96); x.quadraticCurveTo(78, 124, 82, 136); x.quadraticCurveTo(86, 146, 80, 156); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,238,170,0.92)';
    x.beginPath(); x.moveTo(56, 156); x.quadraticCurveTo(56, 142, 66, 130); x.quadraticCurveTo(70, 144, 74, 140); x.quadraticCurveTo(78, 150, 72, 156); x.closePath(); x.fill();
    // sparks
    var rnd = lcg(911);
    for (i = 0; i < 12; i++) { x.fillStyle = 'rgba(255,' + (160 + rnd() * 70 | 0) + ',80,' + (0.4 + rnd() * 0.5) + ')'; ell(x, 44 + rnd() * 42, 50 + rnd() * 56, 1.4, 1.4, 0); x.fill(); }
    x.fillStyle = 'rgba(30,20,16,0.6)'; x.fillRect(46, 206, 8, 34);
  };

  S.evidence = function (x) {
    sh(x, 64, 54, 0.4);
    function folder(cx, cy, w, h, rot, c) {
      x.save(); x.translate(cx, cy); x.rotate(rot);
      x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(-w / 2 + 3, -h / 2 + 3, w, h);
      x.fillStyle = c; rr(x, -w / 2, -h / 2, w, h, 2); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.14)'; x.fillRect(-w / 2 + 2, -h / 2 + 2, w - 4, 2);
      x.fillStyle = '#e2dcc6'; x.fillRect(-w / 2 + 6, -h / 2 + 8, w - 20, h - 18);
      x.fillStyle = 'rgba(40,36,30,0.55)'; for (var k = 0; k < 3; k++) x.fillRect(-w / 2 + 9, -h / 2 + 13 + k * 5, w - 28 - k * 4, 1.4);
      if (c === '#9a2c26') { x.fillStyle = 'rgba(150,40,30,0.8)'; x.font = 'bold 8px Georgia'; x.fillText('EVIDENCE', -w / 2 + 12, h / 2 - 8); }
      x.restore();
    }
    folder(48, 218, 68, 46, -0.04, '#7a5a3a'); folder(80, 222, 62, 44, 0.06, '#6a4e32');
    folder(62, 184, 72, 46, 0.02, '#9a2c26'); folder(66, 152, 66, 42, -0.05, '#7a5a3a');
    x.save(); x.translate(66, 130); x.rotate(0.08); x.fillStyle = '#e4dec8'; x.fillRect(-24, -16, 48, 24); x.fillStyle = 'rgba(40,36,30,0.6)'; x.fillRect(-19, -10, 38, 2); x.fillRect(-19, -5, 30, 1.5); x.fillRect(-19, -1, 34, 1.5); x.fillStyle = '#555'; x.fillRect(10, -6, 10, 12); x.restore();
    x.strokeStyle = '#c8b480'; x.lineWidth = 2; x.beginPath(); x.moveTo(34, 206); x.lineTo(98, 208); x.moveTo(46, 174); x.lineTo(102, 180); x.stroke();
  };
})();
