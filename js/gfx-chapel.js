/* ASHWOOD - chapel pieces and wall decor (128 x 256) */
(function () {
  var A = window.ASH, G = A.GFX, S = G.sprite;
  var lg = G.lg, hg = G.hg, rg = G.rg, rr = G.rr, ell = G.ell, poly = G.poly, sh = G.sh, glow = G.glow, lcg = G.lcg;
  function wood(x, y0, y1) { return lg(x, y0, y1, [[0, '#8a6238'], [0.4, '#63421f'], [0.8, '#3e2814'], [1, '#24160c']]); }
  function stoneG(x, y0, y1) { return lg(x, y0, y1, [[0, '#c2beba'], [0.3, '#98948f'], [0.7, '#6a6668'], [1, '#3c3a40']]); }
  function flame(x, cx, cy, s) {
    glow(x, cx, cy, 34 * s, '255,196,110', 0.55);
    x.fillStyle = 'rgba(255,150,50,0.95)'; ell(x, cx, cy, 5 * s, 10 * s, 0); x.fill();
    x.fillStyle = 'rgba(255,214,110,0.95)'; ell(x, cx, cy + 1, 3.2 * s, 7 * s, 0); x.fill();
    x.fillStyle = 'rgba(255,248,210,0.95)'; ell(x, cx, cy + 3, 1.6 * s, 4 * s, 0); x.fill();
  }

  S.pew = function (x) {
    sh(x, 64, 58, 0.42);
    // shaped end panels
    x.fillStyle = wood(x, 120, 246);
    poly(x, [[4, 246], [4, 130], [11, 118], [18, 130], [18, 246]]); x.fill();
    poly(x, [[110, 246], [110, 130], [117, 118], [124, 130], [124, 246]]); x.fill();
    x.fillStyle = 'rgba(255,232,194,0.2)'; x.fillRect(6, 136, 2, 104); x.fillRect(112, 136, 2, 104);
    x.fillStyle = '#d0b070'; x.fillRect(9, 132, 4, 16); x.fillRect(115, 132, 4, 16);
    // back slats
    for (var i = 0; i < 3; i++) {
      var y = 138 + i * 22;
      x.fillStyle = wood(x, y, y + 19); rr(x, 16, y, 96, 19, 3); x.fill();
      x.fillStyle = 'rgba(255,232,194,0.2)'; x.fillRect(18, y + 2, 92, 2);
      x.fillStyle = 'rgba(0,0,0,0.42)'; x.fillRect(18, y + 16, 92, 3);
    }
    // seat
    x.fillStyle = wood(x, 194, 218); rr(x, 8, 194, 112, 22, 5); x.fill();
    x.fillStyle = 'rgba(255,232,194,0.3)'; x.fillRect(12, 196, 104, 2);
    x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(10, 213, 108, 4);
    // kneeler rail
    x.fillStyle = wood(x, 226, 236); rr(x, 20, 226, 88, 9, 4); x.fill();
    x.fillStyle = 'rgba(255,232,194,0.18)'; x.fillRect(24, 227, 80, 1.5);
    x.fillStyle = '#2c1c10'; x.fillRect(24, 235, 5, 11); x.fillRect(99, 235, 5, 11);
    // books
    x.fillStyle = '#5a2c24'; rr(x, 34, 188, 20, 7, 2); x.fill(); x.fillStyle = '#d6c9a4'; x.fillRect(36, 190, 16, 2);
    x.fillStyle = '#2e3c58'; rr(x, 78, 188, 18, 7, 2); x.fill(); x.fillStyle = '#d6c9a4'; x.fillRect(80, 190, 14, 2);
  };

  S.altar = function (x) {
    sh(x, 64, 56, 0.45);
    x.fillStyle = stoneG(x, 176, 246); rr(x, 12, 176, 104, 70, 4); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.2)'; x.fillRect(14, 178, 100, 2);
    for (var i = 0; i < 3; i++) {
      var px = 20 + i * 30;
      x.fillStyle = 'rgba(0,0,0,0.28)'; rr(x, px, 190, 24, 44, 10); x.fill();
      x.strokeStyle = 'rgba(255,255,255,0.2)'; x.lineWidth = 1.5; x.beginPath(); x.arc(px + 12, 196, 12, Math.PI, 0); x.stroke();
      x.fillStyle = 'rgba(210,190,140,0.55)'; x.fillRect(px + 10.5, 198, 3, 14); x.fillRect(px + 6, 202, 12, 3);
    }
    x.fillStyle = stoneG(x, 160, 178); rr(x, 6, 160, 116, 18, 4); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(10, 161, 108, 2);
    // linen cloth
    x.fillStyle = lg(x, 158, 228, [[0, '#f4f2e6'], [0.5, '#dcd8c6'], [1, '#a8a696']]);
    rr(x, 24, 162, 80, 64, 4); x.fill();
    for (i = 0; i < 7; i++) { x.fillStyle = 'rgba(80,76,60,0.18)'; x.fillRect(29 + i * 11, 164, 2, 58); x.fillStyle = 'rgba(255,255,255,0.4)'; x.fillRect(32 + i * 11, 164, 2, 58); }
    x.fillStyle = 'rgba(255,255,255,0.65)'; x.fillRect(28, 164, 72, 3);
    for (i = 0; i < 9; i++) { x.fillStyle = '#ece8d8'; ell(x, 29 + i * 9, 225, 4, 4, 0); x.fill(); }
    // gold cross
    x.fillStyle = lg(x, 172, 206, [[0, '#ffe6a0'], [0.5, '#c8a252'], [1, '#7a5c22']]); x.fillRect(62, 170, 5, 34); x.fillRect(55, 178, 19, 5);
    x.fillStyle = 'rgba(255,250,220,0.6)'; x.fillRect(62, 171, 1.5, 32);
    // candlesticks and book
    for (i = 0; i < 2; i++) {
      var cx = i ? 93 : 35;
      x.fillStyle = '#b08c46'; rr(x, cx - 8, 160, 16, 4, 2); x.fill(); x.fillRect(cx - 1.5, 136, 3, 26); rr(x, cx - 5, 132, 10, 4, 2); x.fill();
      x.fillStyle = '#ece6ce'; x.fillRect(cx - 2.5, 118, 5, 15); flame(x, cx, 111, 0.9);
    }
    x.fillStyle = '#e2dcc6'; poly(x, [[50, 166], [64, 160], [78, 166], [78, 172], [50, 172]]); x.fill();
    x.fillStyle = 'rgba(40,36,30,0.5)'; x.fillRect(52, 170, 24, 1.5); x.fillRect(58, 162, 1.5, 8); x.fillRect(68, 162, 1.5, 8);
  };

  S.lectern = function (x) {
    sh(x, 64, 30, 0.4);
    x.fillStyle = wood(x, 120, 246); rr(x, 48, 120, 32, 118, 6); x.fill();
    x.fillStyle = 'rgba(255,232,194,0.2)'; x.fillRect(52, 126, 4, 104);
    x.fillStyle = '#2a1a0e'; rr(x, 40, 136, 48, 56, 4); x.fill();
    x.fillStyle = wood(x, 138, 192); rr(x, 42, 138, 44, 52, 4); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(48, 146, 32, 2); x.fillRect(48, 156, 32, 2); x.fillRect(48, 166, 24, 2);
    x.fillStyle = wood(x, 228, 246); rr(x, 36, 232, 56, 14, 4); x.fill(); rr(x, 52, 218, 24, 16, 3); x.fill();
    // slanted top and open book
    x.fillStyle = wood(x, 96, 126); poly(x, [[22, 112], [106, 100], [112, 130], [28, 142]]); x.fill();
    x.fillStyle = 'rgba(255,232,194,0.28)'; poly(x, [[24, 113], [105, 101], [106, 105], [26, 117]]); x.fill();
    x.fillStyle = '#e8e2cc'; poly(x, [[28, 106], [66, 99], [68, 126], [32, 134]]); x.fill();
    x.fillStyle = '#d6d0b8'; poly(x, [[66, 99], [102, 94], [108, 122], [68, 126]]); x.fill();
    x.fillStyle = 'rgba(40,36,30,0.45)'; for (var i = 0; i < 4; i++) { x.fillRect(35, 111 + i * 5, 26, 1); x.fillRect(72, 106 + i * 5, 27, 1); }
    x.fillStyle = '#8a2c2c'; x.fillRect(67, 98, 2, 28); x.fillRect(66, 124, 3, 12);
  };

  S.statue = function (x) {
    sh(x, 64, 42, 0.42);
    // pedestal
    x.fillStyle = stoneG(x, 188, 246); rr(x, 34, 190, 60, 56, 3); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.22)'; x.fillRect(36, 192, 56, 2);
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(40, 202, 48, 34);
    x.fillStyle = '#9a948c'; rr(x, 42, 204, 44, 30, 2); x.fill(); x.fillStyle = 'rgba(40,36,34,0.55)'; x.fillRect(48, 212, 32, 2); x.fillRect(48, 218, 24, 2); x.fillRect(48, 224, 28, 2);
    x.fillStyle = stoneG(x, 180, 192); rr(x, 30, 182, 68, 10, 3); x.fill();
    // wings
    x.fillStyle = lg(x, 70, 200, [[0, '#b8b4ae'], [0.6, '#7e7a7a'], [1, '#4a484e']]);
    x.beginPath(); x.moveTo(54, 120); x.quadraticCurveTo(30, 76, 10, 86); x.quadraticCurveTo(22, 112, 16, 136); x.quadraticCurveTo(34, 128, 36, 152); x.quadraticCurveTo(46, 142, 54, 160); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(74, 120); x.quadraticCurveTo(98, 76, 118, 86); x.quadraticCurveTo(106, 112, 112, 136); x.quadraticCurveTo(94, 128, 92, 152); x.quadraticCurveTo(82, 142, 74, 160); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(50,48,52,0.45)'; x.lineWidth = 1.5;
    for (var i = 0; i < 4; i++) { x.beginPath(); x.moveTo(48 - i * 7, 138 + i * 6); x.lineTo(20 + i * 4, 96 + i * 9); x.moveTo(80 + i * 7, 138 + i * 6); x.lineTo(108 - i * 4, 96 + i * 9); x.stroke(); }
    // halo
    x.strokeStyle = 'rgba(214,190,120,0.75)'; x.lineWidth = 3; ell(x, 64, 84, 20, 20, 0); x.stroke();
    // robe
    x.fillStyle = lg(x, 80, 186, [[0, '#d2cec6'], [0.35, '#a6a29c'], [0.75, '#747274'], [1, '#45444c']]);
    x.beginPath(); x.moveTo(52, 96); x.quadraticCurveTo(44, 150, 38, 184); x.lineTo(90, 184); x.quadraticCurveTo(84, 150, 76, 96); x.closePath(); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.22)'; poly(x, [[64, 100], [76, 100], [88, 184], [68, 184]]); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.28)'; poly(x, [[54, 100], [60, 100], [50, 182], [42, 182]]); x.fill();
    for (i = 0; i < 5; i++) { x.strokeStyle = 'rgba(50,48,54,0.35)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(56 + i * 3, 108 + i * 8); x.quadraticCurveTo(52 + i * 4, 150, 46 + i * 6, 182); x.stroke(); }
    // head bowed, folded hands
    x.fillStyle = '#c8c4bc'; ell(x, 64, 84, 11, 13, -0.18); x.fill();
    x.fillStyle = 'rgba(60,58,62,0.6)'; ell(x, 64, 92, 10, 6, 0); x.fill();
    x.fillStyle = '#aaa69e'; rr(x, 58, 96, 12, 14, 3); x.fill();
    x.fillStyle = '#c2beb6'; ell(x, 64, 130, 8, 6, 0); x.fill();
    x.fillStyle = 'rgba(50,48,54,0.5)'; x.fillRect(57, 129, 14, 1.5);
  };

  S.organ = function (x) {
    sh(x, 64, 60, 0.46);
    x.fillStyle = wood(x, 100, 246); rr(x, 2, 110, 124, 136, 3); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(6, 124, 116, 52);
    // pipes
    var rnd = lcg(47);
    for (var i = 0; i < 15; i++) {
      var px = 8 + i * 7.6, h = 74 + Math.sin(i * 0.7) * 22 + (i === 7 ? 26 : 0), top = 118 - h;
      x.fillStyle = hg(x, px, px + 7, [[0, '#3c3a32'], [0.3, '#c8b070'], [0.55, '#f0dca0'], [0.8, '#8a7440'], [1, '#2e2a20']]);
      x.fillRect(px, top, 6.5, h);
      x.fillStyle = '#c8b070'; poly(x, [[px, top], [px + 3.2, top - 6], [px + 6.5, top]]); x.fill();
      x.fillStyle = 'rgba(20,18,14,0.6)'; x.fillRect(px, 112, 6.5, 3);
    }
    x.fillStyle = wood(x, 108, 126); rr(x, 4, 112, 120, 12, 2); x.fill();
    x.fillStyle = 'rgba(255,232,194,0.28)'; x.fillRect(6, 113, 116, 2);
    // console
    x.fillStyle = '#1c140e'; rr(x, 18, 180, 92, 46, 3); x.fill();
    x.fillStyle = '#e6e0ca'; rr(x, 22, 186, 84, 11, 2); x.fill();
    for (i = 0; i < 14; i++) { x.fillStyle = '#2a241c'; x.fillRect(25 + i * 5.6, 189, 4, 6); }
    x.fillStyle = '#d8d2b8'; x.fillRect(24, 200, 80, 2); x.fillRect(24, 206, 80, 2);
    for (i = 0; i < 10; i++) { x.fillStyle = '#d8d2b8'; x.fillRect(24 + i * 8, 202, 5, 4); x.fillRect(28 + i * 8, 208, 5, 3); }
    x.fillStyle = '#7c6a3a'; for (i = 0; i < 6; i++) { rr(x, 26 + i * 13, 172, 7, 7, 2); x.fill(); }
    x.fillStyle = 'rgba(200,190,150,0.8)'; x.fillRect(46, 170, 36, 9); x.fillStyle = 'rgba(40,36,30,0.4)'; x.fillRect(50, 173, 28, 1); x.fillRect(52, 176, 22, 1);
    x.fillStyle = '#8a7440'; rr(x, 10, 226, 30, 8, 2); x.fill(); rr(x, 88, 226, 30, 8, 2); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(4, 240, 120, 6);
  };

  S.candelabra = function (x) {
    sh(x, 64, 28, 0.38);
    var br = lg(x, 100, 246, [[0, '#f0d28a'], [0.4, '#b08a44'], [0.8, '#6a4c20'], [1, '#332410']]);
    x.fillStyle = br; ell(x, 64, 240, 22, 6, 0); x.fill(); ell(x, 64, 232, 12, 5, 0); x.fill();
    x.fillRect(61, 104, 6, 130);
    x.strokeStyle = '#8a6a34'; x.lineWidth = 5; x.beginPath(); x.moveTo(64, 112); x.quadraticCurveTo(40, 108, 38, 128); x.moveTo(64, 112); x.quadraticCurveTo(88, 108, 90, 128); x.stroke();
    x.strokeStyle = '#d8b46a'; x.lineWidth = 2; x.beginPath(); x.moveTo(64, 110); x.quadraticCurveTo(40, 106, 38, 126); x.moveTo(64, 110); x.quadraticCurveTo(88, 106, 90, 126); x.stroke();
    var cs = [[38, 122, 28], [64, 100, 34], [90, 122, 28]];
    for (var i = 0; i < 3; i++) {
      var cx = cs[i][0], top = cs[i][1] - cs[i][2];
      x.fillStyle = '#d8b46a'; rr(x, cx - 9, cs[i][1] - 4, 18, 5, 2); x.fill();
      x.fillStyle = lg(x, top, cs[i][1], [[0, '#fbf4de'], [0.6, '#e2d6b6'], [1, '#a89c80']]); rr(x, cx - 4, top, 8, cs[i][2] - 2, 2); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.5)'; x.fillRect(cx - 2.5, top + 2, 2, cs[i][2] - 8);
      flame(x, cx, top - 7, 1);
    }
    x.fillStyle = 'rgba(240,210,150,0.7)'; ell(x, 64, 180, 4, 9, 0); x.fill();
  };

  S.candle = function (x) {
    sh(x, 64, 26, 0.34);
    x.fillStyle = lg(x, 120, 246, [[0, '#e8ca86'], [0.35, '#ad8842'], [0.8, '#6a4c20'], [1, '#302210']]);
    ell(x, 64, 241, 20, 6, 0); x.fill(); ell(x, 64, 233, 11, 4, 0); x.fill(); rr(x, 58, 170, 12, 66, 4); x.fill();
    x.fillStyle = 'rgba(255,240,200,0.4)'; x.fillRect(60, 174, 2, 58);
    rr(x, 48, 164, 32, 6, 3); x.fill(); x.fillStyle = 'rgba(255,240,200,0.35)'; x.fillRect(50, 165, 28, 1.5);
    x.fillStyle = lg(x, 118, 164, [[0, '#fdf6e0'], [0.5, '#e4d8b8'], [1, '#a4987c']]); rr(x, 57, 120, 14, 45, 3); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.5)'; x.fillRect(59, 123, 3, 38);
    x.fillStyle = 'rgba(240,230,200,0.9)'; rr(x, 56, 128, 4, 16, 2); x.fill(); rr(x, 68, 134, 4, 12, 2); x.fill();
    x.strokeStyle = '#2a2218'; x.lineWidth = 2; x.beginPath(); x.moveTo(64, 120); x.lineTo(64, 114); x.stroke();
    flame(x, 64, 107, 1.15);
  };

  S.font = function (x) {
    sh(x, 64, 38, 0.42);
    x.fillStyle = stoneG(x, 196, 246); rr(x, 42, 228, 44, 18, 3); x.fill(); rr(x, 48, 208, 32, 22, 4); x.fill(); rr(x, 54, 188, 20, 22, 4); x.fill();
    x.fillStyle = lg(x, 164, 200, [[0, '#d4d0c8'], [0.35, '#a09c96'], [1, '#58565c']]);
    x.beginPath(); x.moveTo(22, 170); x.quadraticCurveTo(24, 200, 64, 204); x.quadraticCurveTo(104, 200, 106, 170); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.25)'; ell(x, 64, 176, 38, 5, 0); x.fill();
    x.fillStyle = '#2a4a44'; ell(x, 64, 172, 38, 8, 0); x.fill();
    x.fillStyle = 'rgba(120,170,156,0.6)'; ell(x, 58, 172, 26, 4, 0); x.fill();
    x.fillStyle = 'rgba(220,244,232,0.5)'; ell(x, 48, 170, 10, 1.6, 0); x.fill(); ell(x, 80, 174, 6, 1.2, 0); x.fill();
    x.strokeStyle = '#d4d0c8'; x.lineWidth = 4; ell(x, 64, 170, 42, 11, 0); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.4)'; x.lineWidth = 1.5; ell(x, 64, 169, 42, 11, 0); x.stroke();
  };

  S.stainedglass = function (x) {
    glow(x, 64, 124, 86, '150,120,220', 0.22);
    x.fillStyle = lg(x, 10, 244, [[0, '#2c2a34'], [0.5, '#1e1c24'], [1, '#121116']]);
    x.beginPath(); x.moveTo(24, 242); x.lineTo(24, 86); x.quadraticCurveTo(24, 34, 64, 12); x.quadraticCurveTo(104, 34, 104, 86); x.lineTo(104, 242); x.closePath(); x.fill();
    x.strokeStyle = '#56525e'; x.lineWidth = 5; x.stroke();
    x.strokeStyle = 'rgba(190,186,200,0.25)'; x.lineWidth = 1.5; x.stroke();
    // panes
    var rnd = lcg(19), cols = ['#7a2c34', '#2e4a7a', '#8a6a2a', '#3a6a58', '#5c3a78', '#7a4a2c', '#2c5a6a'];
    for (var r = 0; r < 10; r++) for (var c = 0; c < 4; c++) {
      var px = 30 + c * 17.5, py = 78 + r * 16, inset = r < 2 ? (2 - r) * 5 : 0;
      x.fillStyle = cols[(r * 3 + c * 5 + (rnd() * 3 | 0)) % cols.length];
      x.fillRect(px + inset, py, 15, 14);
      x.fillStyle = rg(x, px + inset + 7, py + 6, 1, 12, [[0, 'rgba(255,255,255,0.3)'], [1, 'rgba(0,0,0,0.25)']]); x.fillRect(px + inset, py, 15, 14);
    }
    // central figure in pale robe
    x.fillStyle = '#c8c0b0'; poly(x, [[56, 92], [72, 92], [80, 196], [48, 196]]); x.fill();
    x.fillStyle = 'rgba(255,244,220,0.4)'; poly(x, [[60, 92], [66, 92], [66, 196], [54, 196]]); x.fill();
    x.fillStyle = '#d8c8a8'; ell(x, 64, 80, 9, 10, 0); x.fill();
    x.fillStyle = 'rgba(200,170,100,0.7)'; ell(x, 64, 76, 13, 13, 0); x.strokeStyle = 'rgba(200,170,100,0.7)'; x.lineWidth = 2; x.stroke();
    x.fillStyle = 'rgba(60,40,30,0.5)'; ell(x, 61, 80, 1.5, 2, 0); x.fill(); ell(x, 67, 80, 1.5, 2, 0); x.fill();
    // lead cames
    x.strokeStyle = 'rgba(14,12,16,0.8)'; x.lineWidth = 2;
    for (r = 0; r <= 10; r++) { x.beginPath(); x.moveTo(27, 78 + r * 16); x.lineTo(101, 78 + r * 16); x.stroke(); }
    for (c = 0; c <= 4; c++) { x.beginPath(); x.moveTo(29 + c * 17.5, 56); x.lineTo(29 + c * 17.5, 242); x.stroke(); }
    x.beginPath(); x.moveTo(26, 80); x.quadraticCurveTo(28, 38, 64, 18); x.quadraticCurveTo(100, 38, 102, 80); x.stroke();
    // stone sill and glow dust
    x.fillStyle = '#3a3842'; rr(x, 18, 238, 92, 10, 3); x.fill(); x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(22, 239, 84, 2);
  };

  S.sconce = function (x) {
    glow(x, 64, 134, 50, '255,200,120', 0.45);
    x.fillStyle = '#3a3630'; rr(x, 56, 160, 16, 30, 3); x.fill();
    x.fillStyle = '#8a7a5a'; rr(x, 54, 158, 20, 5, 2); x.fill();
    x.strokeStyle = '#8a7a5a'; x.lineWidth = 4; x.beginPath(); x.moveTo(64, 164); x.quadraticCurveTo(64, 190, 46, 184); x.stroke();
    x.fillStyle = lg(x, 132, 160, [[0, '#fdf6e0'], [1, '#b0a484']]); rr(x, 59, 134, 10, 26, 2); x.fill();
    x.strokeStyle = '#2a2218'; x.lineWidth = 2; x.beginPath(); x.moveTo(64, 134); x.lineTo(64, 128); x.stroke();
    flame(x, 64, 121, 1);
  };

  function frame(x, y0, y1, inner) {
    x.fillStyle = '#2a1c10'; rr(x, 22, y0, 84, y1 - y0, 3); x.fill();
    x.fillStyle = lg(x, y0, y1, [[0, '#e2c078'], [0.3, '#a8803c'], [0.65, '#6a4c20'], [1, '#3a2810']]);
    rr(x, 24, y0 + 2, 80, y1 - y0 - 4, 2); x.fill();
    x.strokeStyle = 'rgba(255,240,190,0.45)'; x.lineWidth = 2; rr(x, 28, y0 + 6, 72, y1 - y0 - 12, 2); x.stroke();
    x.strokeStyle = 'rgba(30,20,10,0.6)'; x.lineWidth = 1.5; rr(x, 32.5, y0 + 10.5, 63, y1 - y0 - 21, 1); x.stroke();
    inner(34, y0 + 12, 60, y1 - y0 - 24);
  }
  S.painting = function (x) {
    sh(x, 64, 20, 0.2);
    frame(x, 56, 196, function (ix, iy, iw, ih) {
      x.fillStyle = lg(x, iy, iy + ih, [[0, '#2c342e'], [0.5, '#1c221e'], [1, '#10120f']]); x.fillRect(ix, iy, iw, ih);
      // shoulders and pale face
      x.fillStyle = '#2a2e2a'; x.beginPath(); x.moveTo(ix + 4, iy + ih); x.quadraticCurveTo(ix + 10, iy + ih * 0.62, ix + iw / 2, iy + ih * 0.6); x.quadraticCurveTo(ix + iw - 10, iy + ih * 0.62, ix + iw - 4, iy + ih); x.closePath(); x.fill();
      x.fillStyle = '#3a3e38'; poly(x, [[ix + iw / 2 - 10, iy + ih * 0.62], [ix + iw / 2, iy + ih], [ix + iw / 2 - 20, iy + ih]]); x.fill();
      x.fillStyle = '#d2b89c'; poly(x, [[ix + iw / 2 - 6, iy + ih * 0.6], [ix + iw / 2, iy + ih * 0.72], [ix + iw / 2 + 6, iy + ih * 0.6]]); x.fill();
      x.fillStyle = '#d8c0a2'; ell(x, ix + iw / 2, iy + ih * 0.42, 13, 17, 0); x.fill();
      x.fillStyle = 'rgba(120,90,70,0.4)'; ell(x, ix + iw / 2 + 6, iy + ih * 0.44, 7, 15, 0); x.fill();
      x.fillStyle = '#22201c'; x.beginPath(); x.ellipse(ix + iw / 2, iy + ih * 0.33, 14, 11, 0, Math.PI, Math.PI * 2); x.fill();
      x.fillRect(ix + iw / 2 - 14, iy + ih * 0.33, 4, 14); x.fillRect(ix + iw / 2 + 10, iy + ih * 0.33, 4, 14);
      x.fillStyle = 'rgba(30,24,20,0.8)'; ell(x, ix + iw / 2 - 5, iy + ih * 0.42, 2.2, 1.6, 0); x.fill(); ell(x, ix + iw / 2 + 5, iy + ih * 0.42, 2.2, 1.6, 0); x.fill();
      x.fillStyle = 'rgba(90,44,36,0.7)'; x.fillRect(ix + iw / 2 - 4, iy + ih * 0.5, 8, 1.6);
      x.fillStyle = 'rgba(255,240,200,0.06)'; poly(x, [[ix, iy], [ix + iw * 0.5, iy], [ix, iy + ih * 0.7]]); x.fill();
      x.fillStyle = '#b89a5a'; x.fillRect(ix + iw / 2 - 14, iy + ih + 3, 28, 5);
    });
  };
  S.painting2 = function (x) {
    sh(x, 64, 20, 0.2);
    frame(x, 62, 188, function (ix, iy, iw, ih) {
      x.fillStyle = lg(x, iy, iy + ih * 0.55, [[0, '#b8b49a'], [0.6, '#d8c8a0'], [1, '#c8b488']]); x.fillRect(ix, iy, iw, ih * 0.55);
      x.fillStyle = 'rgba(230,214,170,0.5)'; ell(x, ix + iw * 0.7, iy + ih * 0.22, 9, 9, 0); x.fill();
      x.fillStyle = lg(x, iy + ih * 0.5, iy + ih, [[0, '#5a6a4a'], [0.5, '#3a4a36'], [1, '#1c281c']]);
      x.beginPath(); x.moveTo(ix, iy + ih * 0.58); x.quadraticCurveTo(ix + iw * 0.3, iy + ih * 0.46, ix + iw * 0.55, iy + ih * 0.6); x.quadraticCurveTo(ix + iw * 0.8, iy + ih * 0.5, ix + iw, iy + ih * 0.56); x.lineTo(ix + iw, iy + ih); x.lineTo(ix, iy + ih); x.closePath(); x.fill();
      x.fillStyle = '#1e2a1c'; ell(x, ix + iw * 0.22, iy + ih * 0.56, 8, 16, 0); x.fill(); x.fillRect(ix + iw * 0.22 - 1.5, iy + ih * 0.62, 3, 16);
      x.fillStyle = 'rgba(200,200,176,0.35)'; ell(x, ix + iw * 0.72, iy + ih * 0.78, 16, 5, 0); x.fill();
      x.fillStyle = 'rgba(255,240,200,0.05)'; poly(x, [[ix, iy], [ix + iw * 0.5, iy], [ix, iy + ih * 0.7]]); x.fill();
      x.fillStyle = '#b89a5a'; x.fillRect(ix + iw / 2 - 12, iy + ih + 3, 24, 5);
    });
  };

  S.window = function (x, col) {
    var rnd = lcg(col === 'b' ? 17 : 29), boarded = col === 'b';
    // reveal and frame
    x.fillStyle = lg(x, 10, 240, [[0, '#3a4048'], [0.5, '#5a6068'], [1, '#2c3036']]); rr(x, 22, 12, 84, 222, 3); x.fill();
    x.fillStyle = lg(x, 16, 232, [[0, '#c8c2ac'], [0.5, '#a8a28c'], [1, '#7c7868']]); rr(x, 27, 17, 74, 212, 2); x.fill();
    // night scene
    var sky = lg(x, 22, 150, [[0, '#0e1a2c'], [0.5, '#1a2e44'], [0.8, '#2c4054'], [1, '#3c4a50']]);
    x.fillStyle = sky; x.fillRect(33, 23, 62, 200);
    x.fillStyle = rg(x, 78, 54, 1, 26, [[0, 'rgba(220,226,206,0.75)'], [0.3, 'rgba(180,196,190,0.3)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(46, 24, 64, 64);
    x.fillStyle = '#d8dcc8'; ell(x, 78, 52, 7, 7, 0); x.fill();
    x.fillStyle = '#2a3c40'; ell(x, 80, 50, 6, 6, 0); x.fill();
    // bare branches and hedge
    x.strokeStyle = 'rgba(8,12,14,0.9)'; x.lineWidth = 2.5;
    x.beginPath(); x.moveTo(33, 210); x.lineTo(40, 140); x.lineTo(36, 96); x.moveTo(40, 140); x.lineTo(52, 118); x.moveTo(38, 118); x.lineTo(30, 100); x.stroke();
    x.fillStyle = '#0e1814'; x.beginPath(); x.moveTo(33, 224); x.quadraticCurveTo(50, 186, 66, 202); x.quadraticCurveTo(82, 190, 95, 210); x.lineTo(95, 224); x.closePath(); x.fill();
    x.fillStyle = '#1a2622'; x.fillRect(33, 220, 62, 4);
    // pane bars
    x.fillStyle = '#b0aa94'; x.fillRect(62, 23, 4, 200); x.fillRect(33, 96, 62, 4); x.fillRect(33, 162, 62, 4); x.fillRect(33, 23, 2, 200); x.fillRect(93, 23, 2, 200);
    x.fillStyle = 'rgba(255,255,255,0.22)'; x.fillRect(62, 23, 1.5, 200); x.fillRect(33, 96, 62, 1.5);
    // glass sheen and grime
    x.fillStyle = 'rgba(210,230,240,0.12)'; poly(x, [[36, 94], [58, 26], [66, 26], [44, 94]]); x.fill(); poly(x, [[40, 160], [60, 100], [66, 100], [46, 160]]); x.fill();
    x.fillStyle = 'rgba(40,44,36,0.3)'; ell(x, 40, 216, 9, 5, 0); x.fill(); ell(x, 90, 30, 8, 6, 0); x.fill();
    if (boarded) {
      for (var i = 0; i < 4; i++) {
        x.save(); x.translate(64, 60 + i * 48); x.rotate((i % 2 ? 1 : -1) * 0.09);
        x.fillStyle = lg(x, -8, 8, [[0, '#8a6c48'], [0.5, '#644a30'], [1, '#3a2a1a']]); rr(x, -46, -8, 92, 16, 2); x.fill();
        x.fillStyle = 'rgba(255,235,200,0.2)'; x.fillRect(-44, -7, 88, 2); x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(-44, 5, 88, 2);
        x.fillStyle = '#2a2620'; ell(x, -38, 0, 2, 2, 0); x.fill(); ell(x, 38, 0, 2, 2, 0); x.fill(); x.restore();
      }
    }
    // sill
    x.fillStyle = lg(x, 228, 242, [[0, '#d0cab4'], [0.5, '#9a9480'], [1, '#5a5648']]); rr(x, 14, 228, 100, 12, 3); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(18, 229, 92, 2);
  };
  S.window_b = function (x) { S.window(x, 'b'); };

  S.noticeboard = function (x) {
    var rnd = lcg(53);
    x.fillStyle = '#22160e'; rr(x, 6, 64, 116, 112, 3); x.fill();
    x.fillStyle = wood(x, 70, 172); rr(x, 8, 68, 112, 106, 2); x.fill();
    x.fillStyle = '#9a7a52'; x.fillRect(14, 74, 100, 92);
    for (var i = 0; i < 45; i++) { x.fillStyle = 'rgba(60,40,20,0.25)'; x.fillRect(14 + rnd() * 100, 74 + rnd() * 92, 2, 1); }
    var papers = [[20, 80, 24, 34, '#ded8c2', 0.05], [48, 82, 26, 24, '#d2c8a0', -0.04], [78, 78, 28, 32, '#d8d2c0', 0.03], [24, 120, 28, 30, '#cfc8b0', -0.03], [56, 114, 22, 38, '#e2dcc8', 0.06], [84, 116, 24, 28, '#d2c8a0', -0.05]];
    for (i = 0; i < papers.length; i++) {
      var p = papers[i];
      x.save(); x.translate(p[0] + p[2] / 2, p[1] + p[3] / 2); x.rotate(p[5]);
      x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(-p[2] / 2 + 2, -p[3] / 2 + 2, p[2], p[3]);
      x.fillStyle = p[4]; x.fillRect(-p[2] / 2, -p[3] / 2, p[2], p[3]);
      x.fillStyle = 'rgba(40,38,34,0.6)'; x.fillRect(-p[2] / 2 + 3, -p[3] / 2 + 7, p[2] - 7, 1.6); x.fillRect(-p[2] / 2 + 3, -p[3] / 2 + 11, p[2] - 10, 1.2);
      for (var k = 0; k < 3; k++) x.fillRect(-p[2] / 2 + 3, -p[3] / 2 + 16 + k * 4, p[2] - 8 - (k % 2) * 5, 1);
      if (i === 2) { x.fillStyle = '#9a2c26'; ell(x, p[2] / 2 - 5, -p[3] / 2 + 7, 3, 3, 0); x.fill(); }
      x.fillStyle = '#b03a2c'; ell(x, 0, -p[3] / 2 + 2, 2, 2, 0); x.fill(); x.restore();
    }
    x.fillStyle = 'rgba(255,255,255,0.16)'; x.fillRect(10, 69, 108, 2);
  };

  S.clock = function (x) {
    sh(x, 64, 28, 0.42);
    x.fillStyle = wood(x, 44, 246);
    poly(x, [[36, 246], [36, 84], [44, 58], [64, 44], [84, 58], [92, 84], [92, 246]]); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(80, 80, 10, 164);
    x.fillStyle = 'rgba(255,232,194,0.22)'; x.fillRect(39, 86, 3, 152);
    x.fillStyle = 'rgba(0,0,0,0.35)'; rr(x, 44, 76, 40, 76, 6); x.fill();
    x.fillStyle = '#d8d2ba'; ell(x, 64, 100, 15, 15, 0); x.fill(); x.fillStyle = '#e8e2ca'; ell(x, 64, 100, 12, 12, 0); x.fill();
    x.strokeStyle = '#2a241c'; x.lineWidth = 1.2;
    for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; x.beginPath(); x.moveTo(64 + Math.cos(a) * 8.5, 100 + Math.sin(a) * 8.5); x.lineTo(64 + Math.cos(a) * 10.5, 100 + Math.sin(a) * 10.5); x.stroke(); }
    x.lineWidth = 2; x.beginPath(); x.moveTo(64, 100); x.lineTo(64, 91); x.moveTo(64, 100); x.lineTo(71, 104); x.stroke();
    x.fillStyle = '#8a6a34'; ell(x, 64, 208, 9, 9, 0); x.fill(); x.fillStyle = '#e0c070'; ell(x, 64, 208, 6, 6, 0); x.fill();
    x.strokeStyle = '#b08a44'; x.lineWidth = 2; x.beginPath(); x.moveTo(64, 208); x.lineTo(70, 132); x.stroke();
    x.fillStyle = 'rgba(160,200,180,0.13)'; x.fillRect(46, 156, 36, 80);
    x.fillStyle = 'rgba(255,255,255,0.16)'; x.fillRect(48, 156, 2, 80);
    x.fillStyle = wood(x, 228, 246); rr(x, 32, 232, 64, 14, 3); x.fill(); x.fillStyle = 'rgba(255,232,194,0.25)'; x.fillRect(36, 233, 56, 2);
  };
})();
