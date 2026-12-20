/* ASHWOOD - people, enemies, items and pickups (128 x 256) */
(function () {
  var A = window.ASH, G = A.GFX, S = G.sprite;
  var lg = G.lg, hg = G.hg, rg = G.rg, rr = G.rr, ell = G.ell, poly = G.poly, sh = G.sh, glow = G.glow, lcg = G.lcg;

  /* ---------- living people (gowned patients) ---------- */
  S.person = function (x, col) {
    var robe = col || '#8e8888', dark = '#3a3638';
    sh(x, 64, 32, 0.4);
    // gown
    var g = hg(x, 38, 90, [[0, 'rgba(255,255,255,0.16)'], [0.25, robe], [0.65, robe], [0.85, dark], [1, 'rgba(0,0,0,0.75)']]);
    x.fillStyle = g; x.beginPath(); x.moveTo(48, 88); x.lineTo(80, 88); x.quadraticCurveTo(88, 150, 96, 242); x.lineTo(32, 242); x.quadraticCurveTo(40, 150, 48, 88); x.closePath(); x.fill();
    // fold shadows and highlights
    x.strokeStyle = 'rgba(20,18,22,0.35)'; x.lineWidth = 2.5;
    for (var i = 0; i < 4; i++) { x.beginPath(); x.moveTo(54 + i * 6, 108 + i * 4); x.quadraticCurveTo(50 + i * 8, 170, 44 + i * 10, 240); x.stroke(); }
    x.strokeStyle = 'rgba(255,255,255,0.14)'; x.lineWidth = 2; x.beginPath(); x.moveTo(52, 100); x.quadraticCurveTo(45, 170, 38, 238); x.stroke();
    // arms folded at her front
    x.fillStyle = 'rgba(30,28,34,0.45)'; x.beginPath(); x.moveTo(46, 92); x.quadraticCurveTo(26, 130, 48, 164); x.lineTo(62, 156); x.quadraticCurveTo(44, 134, 58, 102); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(82, 92); x.quadraticCurveTo(102, 130, 82, 164); x.lineTo(66, 156); x.quadraticCurveTo(86, 134, 72, 102); x.closePath(); x.fill();
    x.fillStyle = 'rgba(214,196,176,0.95)'; ell(x, 60, 156, 8, 5, 0.2); x.fill(); ell(x, 70, 153, 8, 5, -0.2); x.fill();
    // neck, head, hair
    x.fillStyle = '#c8b096'; x.fillRect(58, 78, 12, 12);
    x.fillStyle = lg(x, 38, 78, [[0, '#e6d0b4'], [0.6, '#c2a88c'], [1, '#8a725c']]); ell(x, 64, 58, 15, 19, 0); x.fill();
    x.fillStyle = 'rgba(90,70,58,0.3)'; ell(x, 70, 62, 8, 14, 0); x.fill();
    x.fillStyle = '#221e1e'; x.beginPath(); x.ellipse(64, 50, 17, 15, 0, Math.PI, Math.PI * 2); x.fill();
    x.fillRect(47, 50, 6, 26); x.fillRect(75, 50, 6, 26); ell(x, 64, 34, 10, 7, 0); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.12)'; ell(x, 58, 42, 8, 4, -0.4); x.fill();
    // closed eyes, brow, nose, mouth
    x.strokeStyle = 'rgba(46,34,30,0.85)'; x.lineWidth = 2; x.beginPath(); x.moveTo(54, 58); x.quadraticCurveTo(58, 61, 62, 58); x.moveTo(67, 58); x.quadraticCurveTo(71, 61, 75, 58); x.stroke();
    x.strokeStyle = 'rgba(90,66,54,0.5)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(64, 60); x.lineTo(63, 67); x.stroke();
    x.strokeStyle = 'rgba(110,60,56,0.8)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(59, 72); x.quadraticCurveTo(64, 74, 69, 72); x.stroke();
    x.fillStyle = 'rgba(180,160,140,0.35)'; ell(x, 58, 48, 3, 6, 0.2); x.fill();
  };

  /* ---------- husk: gaunt patient ---------- */
  S.husk = function (x) {
    sh(x, 64, 34, 0.45);
    // legs and ragged gown
    x.fillStyle = lg(x, 140, 244, [[0, '#3c4440'], [0.5, '#2a3230'], [1, '#161c1a']]);
    x.beginPath(); x.moveTo(46, 150); x.lineTo(84, 146); x.lineTo(88, 232); x.lineTo(74, 244); x.lineTo(64, 228); x.lineTo(56, 246); x.lineTo(42, 234); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(10,14,12,0.6)'; x.lineWidth = 2; for (var i = 0; i < 4; i++) { x.beginPath(); x.moveTo(50 + i * 9, 160); x.lineTo(48 + i * 10, 232 - (i % 2) * 10); x.stroke(); }
    // torso leaning forward, ribs showing
    x.fillStyle = lg(x, 92, 162, [[0, '#6a746c'], [0.45, '#47524c'], [1, '#262e2c']]);
    x.beginPath(); x.moveTo(46, 98); x.quadraticCurveTo(64, 86, 82, 98); x.lineTo(84, 152); x.quadraticCurveTo(64, 164, 44, 150); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(18,24,22,0.65)'; x.lineWidth = 2;
    for (i = 0; i < 4; i++) { x.beginPath(); x.moveTo(50, 116 + i * 9); x.quadraticCurveTo(64, 121 + i * 9, 78, 115 + i * 9); x.stroke(); }
    x.strokeStyle = 'rgba(190,200,180,0.25)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(64, 100); x.lineTo(64, 152); x.stroke();
    x.fillStyle = 'rgba(76,30,24,0.55)'; ell(x, 70, 140, 9, 12, 0.2); x.fill();
    // long arms hanging
    x.fillStyle = lg(x, 94, 196, [[0, '#5c665e'], [1, '#2a322e']]);
    x.beginPath(); x.moveTo(46, 96); x.quadraticCurveTo(26, 130, 30, 188); x.lineTo(40, 190); x.quadraticCurveTo(36, 138, 54, 112); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(82, 96); x.quadraticCurveTo(102, 130, 98, 188); x.lineTo(88, 190); x.quadraticCurveTo(92, 138, 74, 112); x.closePath(); x.fill();
    x.fillStyle = '#8a8a7c'; ell(x, 34, 196, 6, 10, 0.1); x.fill(); ell(x, 94, 196, 6, 10, -0.1); x.fill();
    x.strokeStyle = 'rgba(30,30,26,0.7)'; x.lineWidth = 1.5; for (i = 0; i < 3; i++) { x.beginPath(); x.moveTo(31 + i * 2.5, 200); x.lineTo(30 + i * 3, 208); x.moveTo(91 + i * 2.5, 200); x.lineTo(92 + i * 3, 208); x.stroke(); }
    // neck and bald head
    x.fillStyle = '#58625c'; x.fillRect(56, 84, 16, 14);
    x.fillStyle = lg(x, 30, 86, [[0, '#a8b0a2'], [0.5, '#76807a'], [1, '#444e4a']]); ell(x, 64, 58, 19, 24, -0.08); x.fill();
    x.fillStyle = 'rgba(30,36,34,0.35)'; ell(x, 72, 60, 10, 20, -0.08); x.fill();
    x.fillStyle = 'rgba(200,210,196,0.3)'; ell(x, 54, 44, 5, 8, -0.4); x.fill();
    // hollow eyes with faint glints
    x.fillStyle = 'rgba(14,16,16,0.92)'; ell(x, 55, 56, 6, 7, 0); x.fill(); ell(x, 73, 55, 6, 7, 0); x.fill();
    x.fillStyle = 'rgba(236,220,130,0.9)'; ell(x, 56, 57, 1.6, 1.6, 0); x.fill(); ell(x, 72, 56, 1.6, 1.6, 0); x.fill(); glow(x, 56, 57, 7, '240,220,130', 0.4); glow(x, 72, 56, 7, '240,220,130', 0.4);
    x.fillStyle = 'rgba(10,12,12,0.85)'; ell(x, 64, 72, 6, 8, 0); x.fill();
    x.strokeStyle = 'rgba(50,30,26,0.6)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(58, 70); x.lineTo(54, 80); x.moveTo(70, 70); x.lineTo(73, 78); x.stroke();
  };

  /* ---------- warden: tall masked orderly ---------- */
  S.warden = function (x) {
    sh(x, 64, 44, 0.5);
    // long coat
    var cg = hg(x, 26, 102, [[0, '#12161a'], [0.25, '#2e363c'], [0.5, '#3e484e'], [0.8, '#242c30'], [1, '#0e1214']]);
    x.fillStyle = cg; x.beginPath(); x.moveTo(40, 88); x.lineTo(88, 88); x.lineTo(102, 244); x.lineTo(26, 244); x.closePath(); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.4)'; poly(x, [[64, 92], [88, 90], [102, 244], [66, 244]]); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.08)'; poly(x, [[42, 90], [48, 90], [38, 242], [30, 242]]); x.fill();
    // white apron, stained
    x.fillStyle = lg(x, 108, 220, [[0, '#d8d4c4'], [0.5, '#b0ac9c'], [1, '#6e6c60']]); poly(x, [[46, 112], [82, 112], [90, 214], [40, 214]]); x.fill();
    x.fillStyle = 'rgba(150,40,30,0.35)'; ell(x, 60, 160, 11, 16, 0.3); x.fill(); ell(x, 74, 190, 8, 10, 0); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(62, 114, 3, 100);
    // belt and buckle
    x.fillStyle = '#141414'; x.fillRect(34, 122, 62, 8); x.fillStyle = '#b8a25a'; rr(x, 58, 121, 14, 10, 2); x.fill(); x.fillStyle = '#3a3220'; x.fillRect(61, 124, 8, 4);
    // coat lapels
    x.fillStyle = '#1c2226'; poly(x, [[48, 88], [64, 116], [54, 118], [44, 96]]); x.fill(); poly(x, [[80, 88], [64, 116], [74, 118], [84, 96]]); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.1)'; poly(x, [[48, 88], [64, 116], [62, 116], [46, 94]]); x.fill();
    // arms
    x.fillStyle = hg(x, 14, 40, [[0, '#0e1214'], [0.4, '#323c42'], [1, '#161c20']]); x.beginPath(); x.moveTo(44, 92); x.quadraticCurveTo(22, 120, 22, 180); x.lineTo(34, 184); x.quadraticCurveTo(34, 130, 52, 106); x.closePath(); x.fill();
    x.fillStyle = hg(x, 88, 114, [[0, '#161c20'], [0.5, '#323c42'], [1, '#0e1214']]); x.beginPath(); x.moveTo(84, 92); x.quadraticCurveTo(106, 120, 108, 176); x.lineTo(96, 180); x.quadraticCurveTo(94, 130, 76, 106); x.closePath(); x.fill();
    // hands
    x.fillStyle = '#b8b4a4'; ell(x, 27, 190, 8, 11, 0.1); x.fill(); ell(x, 102, 186, 8, 11, -0.1); x.fill();
    x.strokeStyle = 'rgba(60,56,48,0.6)'; x.lineWidth = 1.5; for (var i = 0; i < 3; i++) { x.beginPath(); x.moveTo(24 + i * 3, 194); x.lineTo(23 + i * 3, 203); x.moveTo(99 + i * 3, 190); x.lineTo(100 + i * 3, 199); x.stroke(); }
    // leather strap
    x.strokeStyle = '#4a3220'; x.lineWidth = 5; x.beginPath(); x.moveTo(27, 196); x.quadraticCurveTo(60, 224, 102, 190); x.stroke();
    x.strokeStyle = 'rgba(190,160,110,0.3)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(27, 195); x.quadraticCurveTo(60, 222, 102, 189); x.stroke();
    // head: pale, masked, capped
    x.fillStyle = '#b8b6aa'; x.fillRect(56, 70, 16, 20);
    x.fillStyle = lg(x, 34, 80, [[0, '#d6d2c2'], [0.5, '#a8a496'], [1, '#66645c']]); ell(x, 64, 54, 18, 22, 0); x.fill();
    x.fillStyle = 'rgba(60,58,52,0.4)'; ell(x, 72, 56, 9, 19, 0); x.fill();
    x.fillStyle = 'rgba(200,200,190,0.85)'; rr(x, 47, 58, 34, 18, 5); x.fill();
    x.fillStyle = 'rgba(120,120,110,0.5)'; for (i = 0; i < 3; i++) { x.fillRect(50 + i * 11, 62, 2, 11); x.fillRect(52 + i * 11, 64, 4, 1.5); }
    x.strokeStyle = 'rgba(60,60,54,0.6)'; x.lineWidth = 1; x.beginPath(); x.moveTo(48, 67); x.lineTo(34, 64); x.moveTo(80, 67); x.lineTo(94, 64); x.stroke();
    x.fillStyle = 'rgba(16,16,16,0.9)'; ell(x, 55, 52, 5, 4, 0); x.fill(); ell(x, 73, 52, 5, 4, 0); x.fill();
    x.fillStyle = 'rgba(255,240,200,0.75)'; ell(x, 55, 52, 1.2, 1.2, 0); x.fill(); ell(x, 73, 52, 1.2, 1.2, 0); x.fill();
    // cap
    x.fillStyle = '#d8d6c8'; x.beginPath(); x.ellipse(64, 38, 20, 13, 0, Math.PI, Math.PI * 2); x.fill(); x.fillRect(44, 36, 40, 8);
    x.fillStyle = '#8a887c'; x.beginPath(); x.ellipse(64, 45, 20, 6, 0, 0, Math.PI); x.fill();
    x.fillStyle = '#3a3a34'; x.fillRect(58, 42, 12, 5);
  };

  /* ---------- choir: hooded singer ---------- */
  S.choir = function (x) {
    sh(x, 64, 36, 0.45);
    var rgown = hg(x, 30, 98, [[0, '#16181e'], [0.3, '#3a3e48'], [0.55, '#2a2e36'], [1, '#101216']]);
    x.fillStyle = rgown; x.beginPath(); x.moveTo(44, 84); x.lineTo(84, 84); x.quadraticCurveTo(98, 160, 100, 244); x.lineTo(28, 244); x.quadraticCurveTo(30, 160, 44, 84); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(0,0,0,0.5)'; x.lineWidth = 3; for (var i = 0; i < 5; i++) { x.beginPath(); x.moveTo(50 + i * 7, 110); x.quadraticCurveTo(44 + i * 9, 170, 38 + i * 11, 242); x.stroke(); }
    x.strokeStyle = 'rgba(160,170,190,0.14)'; x.lineWidth = 2; x.beginPath(); x.moveTo(48, 100); x.quadraticCurveTo(40, 170, 34, 240); x.stroke();
    // rope belt
    x.strokeStyle = '#9a8a6a'; x.lineWidth = 4; x.beginPath(); x.moveTo(38, 146); x.quadraticCurveTo(64, 154, 90, 146); x.stroke();
    x.strokeStyle = '#c2b48e'; x.lineWidth = 2; x.beginPath(); x.moveTo(38, 145); x.quadraticCurveTo(64, 153, 90, 145); x.stroke();
    x.beginPath(); x.moveTo(66, 152); x.lineTo(64, 188); x.stroke();
    // wide sleeves and clasped pale hands
    x.fillStyle = '#262a32'; poly(x, [[42, 96], [24, 140], [56, 168], [64, 152], [44, 134], [54, 106]]); x.fill();
    poly(x, [[86, 96], [104, 140], [72, 168], [64, 152], [84, 134], [74, 106]]); x.fill();
    x.fillStyle = 'rgba(200,190,170,0.92)'; ell(x, 58, 160, 9, 6, 0.4); x.fill(); ell(x, 70, 160, 9, 6, -0.4); x.fill();
    x.strokeStyle = 'rgba(80,70,60,0.5)'; x.lineWidth = 1; x.beginPath(); x.moveTo(60, 156); x.lineTo(66, 162); x.moveTo(68, 156); x.lineTo(62, 162); x.stroke();
    // hood
    x.fillStyle = '#22262e'; x.beginPath(); x.moveTo(40, 100); x.quadraticCurveTo(30, 46, 64, 26); x.quadraticCurveTo(98, 46, 88, 100); x.quadraticCurveTo(64, 116, 40, 100); x.closePath(); x.fill();
    x.fillStyle = 'rgba(120,130,150,0.18)'; x.beginPath(); x.moveTo(44, 92); x.quadraticCurveTo(36, 50, 62, 32); x.quadraticCurveTo(46, 56, 52, 92); x.closePath(); x.fill();
    // red inner cowl and black void face
    x.fillStyle = '#5a1c1c'; ell(x, 64, 68, 20, 26, 0); x.fill();
    x.fillStyle = '#090a0c'; ell(x, 64, 70, 15, 20, 0); x.fill();
    // pale eyes and open singing mouth
    x.fillStyle = 'rgba(230,224,200,0.9)'; ell(x, 57, 64, 3, 2, 0); x.fill(); ell(x, 71, 64, 3, 2, 0); x.fill();
    x.fillStyle = '#060608'; ell(x, 57, 64, 1.2, 1.2, 0); x.fill(); ell(x, 71, 64, 1.2, 1.2, 0); x.fill();
    x.fillStyle = 'rgba(20,8,8,0.95)'; ell(x, 64, 78, 5.5, 8, 0); x.fill();
    x.strokeStyle = 'rgba(170,150,130,0.5)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(60, 76); x.lineTo(68, 76); x.stroke();
    x.fillStyle = 'rgba(200,190,170,0.8)'; ell(x, 64, 60, 2, 3, 0); x.fill();
  };

  /* ---------- back views (seen when a figure faces away) ---------- */
  S.person_back = function (x, col) {
    var robe = col || '#8e8888', dark = '#3a3638';
    sh(x, 64, 32, 0.4);
    var g = lg(x, 84, 244, [[0, 'rgba(255,255,255,0.10)'], [0.22, robe], [0.65, robe], [0.86, dark], [1, 'rgba(0,0,0,0.78)']]);
    x.fillStyle = g; x.beginPath(); x.moveTo(48, 88); x.lineTo(80, 88); x.quadraticCurveTo(88, 150, 96, 242); x.lineTo(32, 242); x.quadraticCurveTo(40, 150, 48, 88); x.closePath(); x.fill();
    // shaded side, centre seam and folds
    x.fillStyle = 'rgba(0,0,0,0.2)'; x.beginPath(); x.moveTo(48, 88); x.quadraticCurveTo(40, 150, 32, 242); x.lineTo(46, 242); x.quadraticCurveTo(50, 150, 56, 88); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(20,18,22,0.4)'; x.lineWidth = 2.5;
    x.beginPath(); x.moveTo(64, 96); x.lineTo(64, 240); x.stroke();
    for (var i = 0; i < 3; i++) { x.beginPath(); x.moveTo(52 + i * 11, 104 + i * 4); x.quadraticCurveTo(50 + i * 12, 170, 46 + i * 13, 240); x.stroke(); }
    x.strokeStyle = 'rgba(255,255,255,0.1)'; x.lineWidth = 2; x.beginPath(); x.moveTo(64, 98); x.lineTo(64, 238); x.stroke();
    // gown strings tied at the nape
    x.strokeStyle = 'rgba(210,200,180,0.6)'; x.lineWidth = 2; x.beginPath(); x.moveTo(58, 92); x.lineTo(64, 104); x.lineTo(70, 92); x.stroke();
    x.beginPath(); x.moveTo(64, 104); x.lineTo(60, 120); x.moveTo(64, 104); x.lineTo(69, 118); x.stroke();
    // neck and the back of the head: hair only
    x.fillStyle = '#b09880'; x.fillRect(58, 78, 12, 12);
    x.fillStyle = '#221e1e';
    x.beginPath(); x.ellipse(64, 54, 16, 20, 0, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.moveTo(48, 54); x.quadraticCurveTo(43, 92, 50, 122); x.lineTo(78, 122); x.quadraticCurveTo(85, 92, 80, 54); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(70,60,58,0.7)'; x.lineWidth = 1.6;
    for (i = 0; i < 6; i++) { x.beginPath(); x.moveTo(52 + i * 4.6, 58); x.quadraticCurveTo(50 + i * 5.2, 90, 54 + i * 4.6, 120); x.stroke(); }
    x.fillStyle = 'rgba(255,255,255,0.12)'; ell(x, 58, 48, 6, 9, -0.3); x.fill();
  };

  S.husk_back = function (x) {
    sh(x, 64, 34, 0.45);
    x.fillStyle = lg(x, 140, 244, [[0, '#3c4440'], [0.5, '#2a3230'], [1, '#161c1a']]);
    x.beginPath(); x.moveTo(46, 150); x.lineTo(84, 146); x.lineTo(88, 232); x.lineTo(74, 244); x.lineTo(64, 228); x.lineTo(56, 246); x.lineTo(42, 234); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(10,14,12,0.6)'; x.lineWidth = 2; for (var i = 0; i < 4; i++) { x.beginPath(); x.moveTo(50 + i * 9, 160); x.lineTo(48 + i * 10, 232 - (i % 2) * 10); x.stroke(); }
    // hunched back
    x.fillStyle = lg(x, 92, 162, [[0, '#5a655e'], [0.45, '#3c4844'], [1, '#20282a']]);
    x.beginPath(); x.moveTo(46, 98); x.quadraticCurveTo(64, 86, 82, 98); x.lineTo(84, 152); x.quadraticCurveTo(64, 164, 44, 150); x.closePath(); x.fill();
    // knobby spine and shoulder blades
    x.strokeStyle = 'rgba(14,20,18,0.7)'; x.lineWidth = 3; x.beginPath(); x.moveTo(64, 96); x.lineTo(64, 156); x.stroke();
    for (i = 0; i < 6; i++) { x.fillStyle = 'rgba(150,164,150,0.35)'; ell(x, 64, 102 + i * 9, 4, 3, 0); x.fill(); }
    x.fillStyle = 'rgba(160,172,156,0.22)'; x.beginPath(); x.moveTo(48, 102); x.quadraticCurveTo(54, 120, 52, 142); x.lineTo(58, 140); x.quadraticCurveTo(58, 118, 54, 100); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(80, 102); x.quadraticCurveTo(74, 120, 76, 142); x.lineTo(70, 140); x.quadraticCurveTo(70, 118, 74, 100); x.closePath(); x.fill();
    // long arms hanging
    x.fillStyle = lg(x, 94, 196, [[0, '#5c665e'], [1, '#2a322e']]);
    x.beginPath(); x.moveTo(46, 96); x.quadraticCurveTo(26, 130, 30, 188); x.lineTo(40, 190); x.quadraticCurveTo(36, 138, 54, 112); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(82, 96); x.quadraticCurveTo(102, 130, 98, 188); x.lineTo(88, 190); x.quadraticCurveTo(92, 138, 74, 112); x.closePath(); x.fill();
    x.fillStyle = '#8a8a7c'; ell(x, 34, 196, 6, 10, 0.1); x.fill(); ell(x, 94, 196, 6, 10, -0.1); x.fill();
    // neck and the back of the bald head
    x.fillStyle = '#58625c'; x.fillRect(56, 84, 16, 14);
    x.fillStyle = lg(x, 30, 86, [[0, '#9aa496'], [0.5, '#6a7670'], [1, '#3e4844']]); ell(x, 64, 58, 19, 24, 0); x.fill();
    x.fillStyle = 'rgba(30,36,34,0.4)'; ell(x, 70, 62, 9, 19, 0); x.fill();
    x.fillStyle = 'rgba(200,210,196,0.25)'; ell(x, 55, 46, 4, 7, -0.3); x.fill();
    x.strokeStyle = 'rgba(30,34,32,0.5)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(58, 40); x.quadraticCurveTo(60, 56, 57, 72); x.stroke();
  };

  S.warden_back = function (x) {
    sh(x, 64, 44, 0.5);
    var cg = hg(x, 26, 102, [[0, '#0e1214'], [0.25, '#283036'], [0.5, '#37424a'], [0.8, '#222a2e'], [1, '#0e1214']]);
    x.fillStyle = cg; x.beginPath(); x.moveTo(40, 88); x.lineTo(88, 88); x.lineTo(102, 244); x.lineTo(26, 244); x.closePath(); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.4)'; poly(x, [[64, 92], [88, 90], [102, 244], [66, 244]]); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.07)'; poly(x, [[42, 90], [48, 90], [38, 242], [30, 242]]); x.fill();
    // apron crossed straps, bow and back panel
    x.strokeStyle = '#c8c4b4'; x.lineWidth = 5; x.beginPath(); x.moveTo(52, 112); x.lineTo(78, 126); x.moveTo(78, 112); x.lineTo(50, 126); x.stroke();
    x.fillStyle = 'rgba(200,196,180,0.85)'; poly(x, [[52, 127], [76, 127], [80, 214], [48, 214]]); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.28)'; x.fillRect(62, 128, 3, 86);
    x.fillStyle = 'rgba(120,36,28,0.35)'; ell(x, 60, 176, 9, 13, 0.3); x.fill();
    x.fillStyle = '#d0ccbc'; ell(x, 56, 128, 6, 4, 0.5); x.fill(); ell(x, 72, 128, 6, 4, -0.5); x.fill();
    x.strokeStyle = '#c8c4b4'; x.lineWidth = 3; x.beginPath(); x.moveTo(64, 131); x.lineTo(60, 152); x.moveTo(64, 131); x.lineTo(69, 150); x.stroke();
    // arms
    x.fillStyle = hg(x, 14, 40, [[0, '#0e1214'], [0.4, '#323c42'], [1, '#161c20']]); x.beginPath(); x.moveTo(44, 92); x.quadraticCurveTo(22, 120, 22, 180); x.lineTo(34, 184); x.quadraticCurveTo(34, 130, 52, 106); x.closePath(); x.fill();
    x.fillStyle = hg(x, 88, 114, [[0, '#161c20'], [0.5, '#323c42'], [1, '#0e1214']]); x.beginPath(); x.moveTo(84, 92); x.quadraticCurveTo(106, 120, 108, 176); x.lineTo(96, 180); x.quadraticCurveTo(94, 130, 76, 106); x.closePath(); x.fill();
    x.fillStyle = '#b8b4a4'; ell(x, 27, 190, 8, 11, 0.1); x.fill(); ell(x, 102, 186, 8, 11, -0.1); x.fill();
    // neck, skull and cap from behind: no mask, no eyes
    x.fillStyle = '#b8b6aa'; x.fillRect(56, 70, 16, 20);
    x.fillStyle = lg(x, 34, 80, [[0, '#d0ccbc'], [0.5, '#a09c8e'], [1, '#5e5c54']]); ell(x, 64, 54, 18, 22, 0); x.fill();
    x.fillStyle = 'rgba(60,58,52,0.45)'; ell(x, 72, 56, 9, 19, 0); x.fill();
    x.fillStyle = 'rgba(90,88,80,0.5)'; ell(x, 64, 70, 10, 6, 0); x.fill();
    x.fillStyle = '#d8d6c8'; x.beginPath(); x.ellipse(64, 38, 20, 13, 0, Math.PI, Math.PI * 2); x.fill(); x.fillRect(44, 36, 40, 8);
    x.fillStyle = '#8a887c'; x.beginPath(); x.ellipse(64, 45, 20, 6, 0, 0, Math.PI); x.fill();
    // leather strap across the back
    x.strokeStyle = '#4a3220'; x.lineWidth = 5; x.beginPath(); x.moveTo(48, 116); x.lineTo(80, 240); x.stroke();
    x.strokeStyle = 'rgba(190,160,110,0.25)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(49, 116); x.lineTo(81, 239); x.stroke();
  };

  S.choir_back = function (x) {
    sh(x, 64, 36, 0.45);
    var rgown = hg(x, 30, 98, [[0, '#14161c'], [0.3, '#333844'], [0.55, '#262a34'], [1, '#0e1014']]);
    x.fillStyle = rgown; x.beginPath(); x.moveTo(44, 84); x.lineTo(84, 84); x.quadraticCurveTo(98, 160, 100, 244); x.lineTo(28, 244); x.quadraticCurveTo(30, 160, 44, 84); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(0,0,0,0.5)'; x.lineWidth = 3; for (var i = 0; i < 5; i++) { x.beginPath(); x.moveTo(50 + i * 7, 110); x.quadraticCurveTo(44 + i * 9, 170, 38 + i * 11, 242); x.stroke(); }
    x.strokeStyle = 'rgba(160,170,190,0.14)'; x.lineWidth = 2; x.beginPath(); x.moveTo(48, 100); x.quadraticCurveTo(40, 170, 34, 240); x.stroke();
    // rope belt
    x.strokeStyle = '#9a8a6a'; x.lineWidth = 4; x.beginPath(); x.moveTo(38, 146); x.quadraticCurveTo(64, 154, 90, 146); x.stroke();
    x.strokeStyle = '#c2b48e'; x.lineWidth = 2; x.beginPath(); x.moveTo(38, 145); x.quadraticCurveTo(64, 153, 90, 145); x.stroke();
    // sleeves hanging at the sides
    x.fillStyle = '#22262e'; poly(x, [[42, 96], [24, 140], [44, 170], [56, 158], [42, 136], [52, 106]]); x.fill();
    poly(x, [[86, 96], [104, 140], [84, 170], [72, 158], [86, 136], [76, 106]]); x.fill();
    // hood from behind: dark cowl with a centre seam, no face
    x.fillStyle = '#22262e'; x.beginPath(); x.moveTo(40, 102); x.quadraticCurveTo(30, 46, 64, 26); x.quadraticCurveTo(98, 46, 88, 102); x.quadraticCurveTo(64, 116, 40, 102); x.closePath(); x.fill();
    x.fillStyle = 'rgba(120,130,150,0.16)'; x.beginPath(); x.moveTo(44, 94); x.quadraticCurveTo(36, 50, 62, 32); x.quadraticCurveTo(46, 56, 52, 94); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(0,0,0,0.55)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(64, 28); x.lineTo(64, 108); x.stroke();
    x.fillStyle = 'rgba(90,28,28,0.5)'; x.beginPath(); x.moveTo(40, 102); x.quadraticCurveTo(64, 118, 88, 102); x.quadraticCurveTo(64, 110, 40, 102); x.closePath(); x.fill();
  };

  /* ---------- small world objects ---------- */
  S.typewriter = function (x) {
    sh(x, 64, 50, 0.4);
    x.fillStyle = '#2a1c12'; x.fillRect(20, 186, 9, 60); x.fillRect(99, 186, 9, 60);
    x.fillStyle = lg(x, 168, 184, [[0, '#a17c54'], [0.4, '#6e5236'], [1, '#3e2c1c']]); rr(x, 10, 166, 108, 18, 4); x.fill();
    x.fillStyle = 'rgba(255,232,196,0.3)'; x.fillRect(14, 167, 100, 2); x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(12, 180, 104, 4);
    x.fillStyle = '#23262a'; rr(x, 66, 152, 38, 9, 3); x.fill(); x.fillStyle = '#3a3f44'; rr(x, 64, 148, 42, 8, 3); x.fill();
    x.fillStyle = '#e4ddc6'; x.fillRect(78, 120, 16, 32); x.fillStyle = 'rgba(40,38,34,0.5)'; for (var i = 0; i < 5; i++) x.fillRect(80, 126 + i * 5, 12 - (i % 2) * 4, 1);
    x.fillStyle = '#191b1e'; rr(x, 44, 146, 44, 20, 4); x.fill(); x.fillStyle = 'rgba(255,255,255,0.13)'; x.fillRect(47, 147, 38, 2);
    x.fillStyle = '#c8c0a8'; for (i = 0; i < 3; i++) for (var k = 0; k < 7; k++) { ell(x, 48 + k * 5.6, 151 + i * 5, 1.8, 1.8, 0); x.fill(); }
    x.fillStyle = '#6a5a3a'; ell(x, 53, 145, 4, 3, 0); x.fill(); ell(x, 79, 145, 4, 3, 0); x.fill();
    // brass desk lamp
    x.fillStyle = '#b08c46'; x.fillRect(22, 146, 3, 22); ell(x, 23, 168, 9, 3, 0); x.fill();
    x.fillStyle = lg(x, 130, 148, [[0, '#2f6a4c'], [0.5, '#1f4a36'], [1, '#12301f']]); poly(x, [[8, 146], [14, 130], [34, 130], [40, 146]]); x.fill();
    glow(x, 24, 148, 24, '255,220,140', 0.38);
  };

  S.note = function (x) {
    glow(x, 64, 208, 44, '255,236,170', 0.26);
    x.fillStyle = 'rgba(0,0,0,0.3)'; ell(x, 64, 226, 28, 8, 0); x.fill();
    var ps = [[40, 200, -0.16], [56, 196, 0.08], [72, 202, -0.04]];
    for (var i = 0; i < 3; i++) {
      x.save(); x.translate(ps[i][0] + 12, ps[i][1] + 14); x.rotate(ps[i][2]);
      x.fillStyle = i === 1 ? '#e8e2cc' : '#d2ccb6'; x.fillRect(-15, -19, 30, 38);
      x.fillStyle = 'rgba(40,38,32,0.6)'; x.fillRect(-10, -12, 20, 2); for (var k = 0; k < 5; k++) x.fillRect(-10, -6 + k * 4, 20 - (k % 2) * 6, 1.2);
      x.restore();
    }
  };

  /* ---------- pickups ---------- */
  S.item = function (x, col) {
    col = col || 'rgba(150,220,170,0.95)';
    glow(x, 64, 208, 48, '180,230,200', 0.4);
    x.fillStyle = col; rr(x, 50, 194, 28, 28, 5); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.6)'; rr(x, 54, 198, 10, 7, 3); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(52, 218, 24, 3);
  };
  S.item_flashlight = function (x) {
    glow(x, 64, 212, 52, '255,232,160', 0.45);
    sh(x, 64, 30, 0.3);
    x.save(); x.translate(64, 210); x.rotate(-0.38);
    x.fillStyle = lg(x, -8, 8, [[0, '#2a2e2a'], [0.4, '#7a8078'], [1, '#1e221e']]); rr(x, -34, -8, 58, 16, 5); x.fill();
    x.fillStyle = lg(x, -14, 14, [[0, '#3a3e38'], [0.4, '#a8aca0'], [1, '#252924']]); poly(x, [[18, -8], [36, -15], [36, 15], [18, 8]]); x.fill();
    x.fillStyle = '#fff0b8'; ell(x, 36, 0, 4, 13, 0); x.fill();
    x.fillStyle = '#b08c46'; rr(x, -8, -9, 8, 18, 3); x.fill();
    x.restore();
    glow(x, 96, 196, 26, '255,240,190', 0.5);
  };
  S.item_calm = function (x) {
    glow(x, 64, 208, 48, '120,240,170', 0.42);
    sh(x, 64, 28, 0.3);
    x.save(); x.translate(64, 208); x.rotate(-0.72);
    x.fillStyle = 'rgba(200,230,220,0.9)'; rr(x, -30, -9, 44, 18, 5); x.fill();
    x.fillStyle = 'rgba(100,220,150,0.9)'; rr(x, -26, -6, 30, 12, 4); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.45)'; x.fillRect(-24, -6, 26, 2.5);
    x.fillStyle = '#aab4ae'; for (var i = 0; i < 5; i++) x.fillRect(-24 + i * 6, -10, 2, 20);
    x.fillStyle = '#d8dcd4'; rr(x, 14, -6, 10, 12, 3); x.fill();
    x.fillStyle = '#c8d0c8'; rr(x, 24, -2.5, 22, 5, 2); x.fill();
    x.fillStyle = '#e8ece4'; rr(x, -42, -5, 12, 10, 3); x.fill(); rr(x, -48, -11, 6, 22, 2); x.fill();
    x.restore();
    glow(x, 88, 186, 16, '180,255,210', 0.6);
  };
  S.item_tape = function (x) {
    glow(x, 64, 208, 48, '190,214,232', 0.4);
    sh(x, 64, 28, 0.3);
    x.save(); x.translate(64, 208); x.rotate(-0.1);
    x.fillStyle = '#1a1c1e'; rr(x, -34, -22, 68, 44, 5); x.fill();
    x.fillStyle = '#2c3034'; rr(x, -32, -20, 64, 40, 4); x.fill();
    x.fillStyle = '#d8d2bc'; rr(x, -30, -18, 60, 20, 3); x.fill();
    x.fillStyle = '#5a4a36'; x.fillRect(-28, -3, 56, 2); x.fillStyle = 'rgba(40,36,30,0.65)'; x.fillRect(-24, -13, 34, 2.5); x.fillRect(-24, -8, 24, 1.8);
    x.fillStyle = '#101214'; rr(x, -22, 6, 44, 11, 5); x.fill();
    for (var i = 0; i < 2; i++) { var cx = i ? 11 : -11; x.fillStyle = '#c8c2aa'; ell(x, cx, 11.5, 6.5, 6.5, 0); x.fill(); x.fillStyle = '#1a1c1e'; ell(x, cx, 11.5, 3.4, 3.4, 0); x.fill(); x.fillStyle = '#8a846e'; ell(x, cx, 11.5, 1.2, 1.2, 0); x.fill(); }
    x.fillStyle = '#8a948e'; ell(x, -27, -16, 1.6, 1.6, 0); x.fill(); ell(x, 27, -16, 1.6, 1.6, 0); x.fill(); ell(x, 27, 17, 1.6, 1.6, 0); x.fill(); ell(x, -27, 17, 1.6, 1.6, 0); x.fill();
    x.restore();
  };
  S.item_keycard = function (x) {
    glow(x, 64, 208, 44, '255,224,120', 0.42);
    sh(x, 64, 26, 0.28);
    x.save(); x.translate(64, 208); x.rotate(-0.16);
    x.fillStyle = '#d8c46a'; rr(x, -30, -20, 60, 40, 5); x.fill();
    x.fillStyle = 'rgba(255,250,210,0.5)'; rr(x, -28, -18, 56, 8, 4); x.fill();
    x.fillStyle = '#2a2a26'; x.fillRect(-30, -6, 60, 9); x.fillStyle = '#3a5a8a'; x.fillRect(-26, 8, 36, 6);
    x.fillStyle = 'rgba(60,50,30,0.65)'; x.fillRect(-26, 16, 22, 2.5);
    x.fillStyle = 'rgba(255,255,255,0.4)'; x.fillRect(-26, -16, 10, 4);
    x.restore();
  };
  S.item_ammo = function (x) {
    glow(x, 64, 210, 44, '255,206,120', 0.4);
    sh(x, 64, 30, 0.3);
    // cartridges
    for (var i = 0; i < 5; i++) {
      var bx = 42 + i * 9;
      x.fillStyle = lg(x, 176, 206, [[0, '#f0d488'], [0.5, '#c8a050'], [1, '#7a5c28']]); rr(x, bx, 184, 7, 24, 2); x.fill();
      x.fillStyle = '#b8743a'; x.beginPath(); x.moveTo(bx, 184); x.quadraticCurveTo(bx + 3.5, 168, bx + 7, 184); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.4)'; x.fillRect(bx + 1.5, 186, 1.5, 18);
    }
    x.fillStyle = lg(x, 204, 232, [[0, '#5a7a5a'], [0.5, '#3a543c'], [1, '#1e2c20']]); rr(x, 34, 204, 62, 28, 3); x.fill();
    x.fillStyle = '#d8ccb0'; rr(x, 44, 208, 42, 12, 2); x.fill();
    x.fillStyle = '#2a2a24'; x.font = 'bold 8px Arial'; x.fillText('.38 SPECIAL', 46, 217);
    x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(36, 205, 58, 2);
  };
  S.item_revolver = function (x) {
    glow(x, 64, 208, 48, '240,220,170', 0.4);
    sh(x, 64, 32, 0.3);
    x.save(); x.translate(60, 208); x.rotate(-0.08);
    x.fillStyle = lg(x, -14, 12, [[0, '#d8d8cc'], [0.3, '#8a8e86'], [0.65, '#4a4e48'], [1, '#24262a']]);
    rr(x, -4, -18, 58, 12, 3); x.fill(); x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(0, -17, 48, 2);
    x.fillStyle = '#5c6064'; rr(x, 52, -24, 6, 6, 2); x.fill();
    x.fillStyle = '#3a3e3a'; rr(x, -28, -14, 28, 26, 6); x.fill(); x.fillStyle = 'rgba(255,255,255,0.16)'; rr(x, -25, -11, 8, 20, 4); x.fill();
    x.fillStyle = '#2a2c2a'; rr(x, -12, -18, 16, 32, 3); x.fill();
    for (var i = 0; i < 4; i++) { x.fillStyle = '#4a4e48'; x.fillRect(-10 + i * 3.2, -15, 2, 26); }
    x.fillStyle = '#7a5a3c'; x.beginPath(); x.moveTo(-26, 6); x.quadraticCurveTo(-42, 16, -44, 34); x.lineTo(-24, 34); x.quadraticCurveTo(-20, 20, -12, 12); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.16)'; x.beginPath(); x.moveTo(-26, 8); x.quadraticCurveTo(-38, 18, -40, 32); x.lineTo(-35, 32); x.quadraticCurveTo(-32, 20, -20, 10); x.closePath(); x.fill();
    x.strokeStyle = '#3a3e3a'; x.lineWidth = 3; x.beginPath(); x.arc(-4, 8, 8, 0, Math.PI); x.stroke();
    x.restore();
  };
  S.item_fuse = function (x) {
    glow(x, 64, 208, 44, '240,240,220', 0.42);
    sh(x, 64, 26, 0.28);
    x.save(); x.translate(64, 208); x.rotate(-0.3);
    x.fillStyle = lg(x, -15, 15, [[0, '#8a908c'], [0.35, '#e6e8e0'], [0.7, '#b8beb8'], [1, '#6a706c']]);
    rr(x, -28, -15, 56, 30, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.5)'; rr(x, -22, -11, 44, 7, 4); x.fill();
    x.fillStyle = '#9a9a8e'; for (var i = 0; i < 5; i++) { rr(x, -18 + i * 8, -15, 3, 30, 1.5); x.fill(); }
    x.fillStyle = lg(x, -15, 15, [[0, '#e8c880'], [0.5, '#b08a44'], [1, '#5c441e']]); rr(x, -34, -12, 12, 24, 3); x.fill(); rr(x, 22, -12, 12, 24, 3); x.fill();
    x.fillStyle = '#f0e0a0'; x.fillRect(28, -25, 4, 13);
    x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(-32, -9, 2, 18); x.fillRect(24, -9, 2, 18);
    x.restore();
  };
  S.item_pipe = function (x) {
    glow(x, 64, 208, 46, '200,214,224', 0.36);
    sh(x, 64, 30, 0.3);
    x.save(); x.translate(64, 208); x.rotate(-0.62);
    x.fillStyle = hg(x, -40, 40, [[0, '#3a403e'], [0.3, '#aab2ac'], [0.55, '#e2e8e2'], [0.8, '#7a827e'], [1, '#2e3432']]);
    rr(x, -44, -9, 88, 18, 4); x.fill();
    x.fillStyle = '#6a726e'; rr(x, -46, -12, 12, 24, 3); x.fill(); x.fillStyle = '#8a928e'; rr(x, 34, -12, 12, 24, 3); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.45)'; x.fillRect(-34, -7, 66, 3);
    x.fillStyle = '#1c201e'; ell(x, 46, 0, 4, 8, 0); x.fill();
    x.fillStyle = 'rgba(140,80,40,0.4)'; ell(x, -10, 4, 10, 4, 0); x.fill();
    x.restore();
  };

  /* ---------- exit light ---------- */
  S.exitGlow = function (x) {
    glow(x, 64, 128, 60, '120,240,180', 0.45);
    var g = x.createLinearGradient(0, 16, 0, 248); g.addColorStop(0, 'rgba(130,240,180,0.25)'); g.addColorStop(0.5, 'rgba(90,200,150,0.5)'); g.addColorStop(1, 'rgba(40,120,90,0.65)');
    x.fillStyle = g; x.beginPath(); x.moveTo(14, 248); x.lineTo(14, 104); x.quadraticCurveTo(64, 30, 114, 104); x.lineTo(114, 248); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(160,250,200,0.7)'; x.lineWidth = 4; x.beginPath(); x.moveTo(14, 248); x.lineTo(14, 104); x.quadraticCurveTo(64, 30, 114, 104); x.lineTo(114, 248); x.stroke();
    x.strokeStyle = 'rgba(220,255,235,0.3)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(18, 248); x.lineTo(18, 106); x.quadraticCurveTo(64, 36, 110, 106); x.lineTo(110, 248); x.stroke();
    x.fillStyle = 'rgba(190,255,220,0.92)'; x.beginPath(); x.moveTo(64, 90); x.lineTo(84, 134); x.lineTo(70, 134); x.lineTo(70, 176); x.lineTo(58, 176); x.lineTo(58, 134); x.lineTo(44, 134); x.closePath(); x.fill();
    glow(x, 64, 134, 30, '190,255,220', 0.35);
    var rnd = lcg(77);
    for (var i = 0; i < 14; i++) { x.fillStyle = 'rgba(190,255,220,' + (0.2 + rnd() * 0.5) + ')'; ell(x, 20 + rnd() * 88, 80 + rnd() * 150, 1.4, 1.4, 0); x.fill(); }
  };
})();
