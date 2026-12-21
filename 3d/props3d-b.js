/* ASHWOOD 3D - prop builders, part 2: chapel, wall pieces, people, misc */
(function () {
  var T = window.THREE, W3 = window.W3;
  var bx = W3.bx, cl = W3.cl, sp = W3.sp, co = W3.co, tor = W3.tor, M = W3.M, rnd = W3.rnd;
  var P = W3.P, flame = W3.flame, flameMat = W3.flameMat;
  function G() { return new T.Group(); }

  /* ---------- wall pieces (front faces +Z, mounted at floor y=0) ---------- */
  P.window = function () {
    var p = G(), y = 1.7, w = 0.8, h = 1.15, m = W3.mat('#3a2c20', { roughness: 0.85 });
    bx(p, w, 0.09, 0.1, m, 0, y + h / 2, 0.02); bx(p, w, 0.09, 0.1, m, 0, y - h / 2, 0.02);
    bx(p, 0.09, h, 0.1, m, -w / 2, y, 0.02); bx(p, 0.09, h, 0.1, m, w / 2, y, 0.02);
    bx(p, w - 0.14, h - 0.14, 0.02, M.glassWin, 0, y, 0);
    bx(p, 0.045, h - 0.14, 0.05, m, 0, y, 0.02);
    bx(p, w - 0.14, 0.045, 0.05, m, 0, y + 0.05, 0.02);
    bx(p, w + 0.14, 0.07, 0.16, W3.mat('#5a5348', { roughness: 0.9 }), 0, y - h / 2 - 0.06, 0.04);
    return p;
  };
  P.window_b = function () {
    var p = P.window();
    bx(p, 0.74, 1.0, 0.015, W3.mat('#0c1416', { roughness: 0.2, metalness: 0.4, emissive: '#0a161a', emissiveIntensity: 0.4 }), 0, 1.7, 0.025);
    bx(p, 0.9, 0.09, 0.03, M.woodD, 0, 1.9, 0.05).rotation.z = 0.42;
    bx(p, 0.9, 0.09, 0.03, M.woodD, 0, 1.52, 0.05).rotation.z = -0.32;
    return p;
  };
  function painting(pr, cols) {
    var p = G(), r = rnd((pr.x * 71 + pr.y * 33) | 0), y = 1.65, w = 0.66, h = 0.82;
    var fm = W3.mat('#2c2219', { roughness: 0.7 });
    bx(p, w + 0.12, 0.07, 0.08, fm, 0, y + h / 2, 0.02); bx(p, w + 0.12, 0.07, 0.08, fm, 0, y - h / 2, 0.02);
    bx(p, 0.07, h, 0.08, fm, -(w + 0.12) / 2, y, 0.02); bx(p, 0.07, h, 0.08, fm, (w + 0.12) / 2, y, 0.02);
    bx(p, w, h, 0.02, W3.mat(cols[0], { roughness: 0.9 }), 0, y, 0.01);
    for (var i = 0; i < 5; i++) {
      bx(p, 0.14 + r() * 0.3, 0.1 + r() * 0.26, 0.012, W3.mat(cols[1 + Math.floor(r() * (cols.length - 1))], { roughness: 0.9 }),
        -0.24 + (i % 2) * 0.34 + (r() - 0.5) * 0.1, y - 0.26 + i * 0.12, 0.025);
    }
    sp(p, 0.07, W3.mat(cols[cols.length - 1], { roughness: 0.8 }), (r() - 0.5) * 0.2, y + 0.2, 0.03, 1, 1.3, 0.2);
    return p;
  }
  P.painting = function (pr) { return painting(pr, ['#4a4634', '#6a5a3a', '#2e3e34', '#7a6a4a', '#3a2c20', '#8a7a58']); };
  P.painting2 = function (pr) { return painting(pr, ['#243238', '#4a6a6a', '#6a4a3a', '#8a8a70', '#2e4448', '#b0a888']); };
  P.stainedglass = function () {
    var p = G(), y = 2.1, w = 0.74, h = 1.9, fm = W3.mat('#2a2a2c', { roughness: 0.9 });
    bx(p, w + 0.14, 0.1, 0.1, fm, 0, y - h / 2, 0.02); bx(p, 0.1, h, 0.1, fm, -(w + 0.14) / 2, y, 0.02); bx(p, 0.1, h, 0.1, fm, (w + 0.14) / 2, y, 0.02);
    bx(p, w, h, 0.03, M.stained, 0, y, 0);
    bx(p, w * 0.62, 0.4, 0.08, fm, 0, y + h / 2 + 0.16, 0.02).rotation.z = Math.PI / 4;
    return p;
  };
  P.noticeboard = function (pr) {
    var p = G(), r = rnd((pr.x * 19 + pr.y * 47) | 0), y = 1.55;
    bx(p, 1.06, 0.82, 0.07, M.woodD, 0, y, 0.02);
    bx(p, 0.94, 0.7, 0.02, W3.mat('#4c3d2a', { roughness: 1 }), 0, y, 0.06);
    for (var i = 0; i < 5; i++) {
      var w = 0.2 + r() * 0.14, h = 0.22 + r() * 0.14;
      var n = bx(p, w, h, 0.008, W3.mat('#d0c8ae', { roughness: 0.95, emissive: '#2a2518', emissiveIntensity: 0.3 }), -0.32 + (i % 3) * 0.3 + (r() - 0.5) * 0.06, y - 0.16 + Math.floor(i / 3) * 0.32 + (r() - 0.5) * 0.06, 0.075);
      n.rotation.z = (r() - 0.5) * 0.25;
    }
    bx(p, 0.62, 0.02, 0.02, W3.mat('#1a1a1a', { roughness: 0.6, metalness: 0.4 }), 0, y + 0.3, 0.075);
    return p;
  };
  P.clock = function () {
    var p = G(), y = 2.2;
    var rim = cl(p, 0.25, 0.25, 0.06, M.woodD, 0, y, 0.02, 20); rim.rotation.x = Math.PI / 2;
    var face = cl(p, 0.21, 0.21, 0.02, W3.mat('#d8d2bc', { roughness: 0.8, emissive: '#4a453a', emissiveIntensity: 0.3 }), 0, y, 0.055, 20); face.rotation.x = Math.PI / 2;
    bx(p, 0.015, 0.15, 0.012, M.dark, 0.03, y + 0.05, 0.07).rotation.z = -0.5;
    bx(p, 0.1, 0.015, 0.012, M.dark, 0.04, y - 0.02, 0.07).rotation.z = 0.15;
    return p;
  };
  P.sconce = function () {
    var p = G(), y = 2.02;
    bx(p, 0.14, 0.26, 0.03, M.brass, 0, y - 0.05, 0.02);
    bx(p, 0.05, 0.05, 0.16, M.brass, 0, y - 0.02, 0.1);
    cl(p, 0.03, 0.06, 0.08, M.brass, 0, y + 0.03, 0.19, 8);
    sp(p, 0.055, M.bulb, 0, y + 0.12, 0.19);
    return p;
  };
  P.pipes = function () {
    var p = G(), m = W3.mat('#6a5a48', { roughness: 0.6, metalness: 0.45 }), i;
    var ys = [2.28, 2.4, 2.5];
    for (i = 0; i < 3; i++) { var c = cl(p, 0.045 - i * 0.006, 0.045 - i * 0.006, 1.25, i === 1 ? M.brass : m, 0, ys[i], 0.09, 8); c.rotation.z = Math.PI / 2; }
    bx(p, 0.08, 0.36, 0.12, M.metalD, -0.45, 2.38, 0.06);
    bx(p, 0.08, 0.36, 0.12, M.metalD, 0.45, 2.38, 0.06);
    var v = tor(p, 0.09, 0.02, M.rust, 0.2, 2.4, 0.16, 0, 0);
    return p;
  };
  P.hose = function () {
    var p = G();
    for (var i = 0; i < 3; i++) tor(p, 0.24 - i * 0.03, 0.04, W3.mat('#2e4a3a', { roughness: 0.8 }), 0, 1.25, 0.07 + i * 0.05, 0, 0);
    bx(p, 0.07, 0.2, 0.1, M.metalD, 0, 1.55, 0.03);
    cl(p, 0.03, 0.03, 0.3, M.brass, 0.24, 1.1, 0.1, 6);
    return p;
  };
  P.pillar = function (pr, c) {
    var p = G(), h = (c && c.ceilH) || 3.2;
    bx(p, 0.72, 0.22, 0.72, M.stoneD, 0, 0.11, 0);
    cl(p, 0.27, 0.3, h - 0.4, M.stone, 0, h / 2, 0, 14);
    bx(p, 0.66, 0.2, 0.66, M.stoneD, 0, h - 0.1, 0);
    return p;
  };

  /* ---------- chapel ---------- */
  P.altar = function () {
    var p = G();
    bx(p, 1.5, 1.0, 0.72, M.stone, 0, 0.5, 0);
    bx(p, 1.62, 0.09, 0.86, W3.mat('#ccc6b2', { roughness: 0.9 }), 0, 1.05, 0);
    bx(p, 0.56, 0.78, 0.02, W3.mat('#b8b09a', { roughness: 0.95 }), 0, 0.62, 0.37);
    bx(p, 0.16, 0.02, 0.03, M.brass, 0, 0.86, 0.385);
    bx(p, 0.03, 0.18, 0.03, M.brass, 0, 0.82, 0.385);
    [-0.5, 0.5].forEach(function (x) {
      cl(p, 0.035, 0.05, 0.3, M.brass, x, 1.24, 0.05, 8);
      cl(p, 0.022, 0.022, 0.2, W3.mat('#e2d9bc', { roughness: 0.8 }), x, 1.48, 0.05, 8);
      flame(p, x, 1.58, 0.05, 0.9);
    });
    return p;
  };
  P.lectern = function () {
    var p = G();
    bx(p, 0.42, 0.1, 0.42, M.woodD, 0, 0.05, 0);
    bx(p, 0.14, 1.05, 0.14, M.woodD, 0, 0.57, 0);
    var top = bx(p, 0.62, 0.06, 0.46, M.wood, 0, 1.16, 0.02); top.rotation.x = -0.45;
    bx(p, 0.4, 0.05, 0.3, W3.mat('#e2d9bc', { roughness: 0.9 }), 0, 1.21, 0.04).rotation.x = -0.45;
    return p;
  };
  P.statue = function () {
    var p = G();
    bx(p, 0.62, 0.72, 0.62, M.stoneD, 0, 0.36, 0);
    bx(p, 0.7, 0.08, 0.7, M.stone, 0, 0.74, 0);
    cl(p, 0.14, 0.32, 1.25, M.stone, 0, 1.4, 0, 12);
    sp(p, 0.15, M.stone, 0, 2.12, 0);
    sp(p, 0.12, M.stone, 0, 2.0, -0.06, 1, 1.1, 0.8);
    cl(p, 0.06, 0.07, 0.55, M.stone, -0.28, 1.75, 0.16, 8).rotation.x = 0.7;
    cl(p, 0.06, 0.07, 0.55, M.stone, 0.28, 1.75, 0.16, 8).rotation.x = 0.7;
    return p;
  };
  P.organ = function () {
    var p = G(), i;
    bx(p, 1.7, 1.45, 0.6, M.woodD, 0, 0.72, 0);
    bx(p, 1.8, 0.1, 0.7, M.wood, 0, 1.48, 0);
    var hs = [1.2, 1.5, 0.95, 1.7, 1.05, 1.6, 1.0, 1.45, 1.15];
    for (i = 0; i < 9; i++) cl(p, 0.055, 0.055, hs[i], M.metal, -0.68 + i * 0.17, 1.52 + hs[i] / 2, -0.05, 10);
    var k = bx(p, 1.35, 0.07, 0.26, M.white, 0, 1.05, 0.36); k.rotation.x = 0.35;
    for (i = 0; i < 12; i++) { var b = bx(p, 0.05, 0.03, 0.14, M.dark, -0.56 + i * 0.1, 1.09, 0.33); b.rotation.x = 0.35; }
    return p;
  };
  function candelabraBase(p, h) {
    cl(p, 0.2, 0.26, 0.06, M.brass, 0, 0.03, 0, 14);
    cl(p, 0.03, 0.045, h, M.brass, 0, 0.06 + h / 2, 0, 8);
    bx(p, 0.72, 0.035, 0.035, M.brass, 0, 0.06 + h, 0);
    return 0.06 + h;
  }
  P.candelabra = function () {
    var p = G(), top = candelabraBase(p, 1.5);
    var f = G(); f.userData.flame = true; p.add(f);
    [-0.34, 0, 0.34].forEach(function (x) {
      var yy = x === 0 ? top + 0.12 : top;
      cl(p, 0.03, 0.03, 0.1, M.brass, x, yy + 0.05, 0, 8);
      cl(p, 0.022, 0.022, 0.22, W3.mat('#e2d9bc', { roughness: 0.8 }), x, yy + 0.2, 0, 8);
      flame(f, x, yy + 0.31, 0, 0.95);
    });
    return p;
  };
  P.candle = function () {
    var p = G();
    cl(p, 0.2, 0.26, 0.06, M.brass, 0, 0.03, 0, 14);
    cl(p, 0.025, 0.04, 1.3, M.brass, 0, 0.7, 0, 8);
    cl(p, 0.11, 0.05, 0.1, M.brass, 0, 1.36, 0, 10);
    cl(p, 0.06, 0.065, 0.32, W3.mat('#e6ddc0', { roughness: 0.8 }), 0, 1.58, 0, 10);
    flame(p, 0, 1.78, 0, 1.3);
    return p;
  };
  P.pew = function () {
    var p = G();
    bx(p, 1.65, 0.08, 0.44, M.woodD, 0, 0.46, 0);
    bx(p, 1.65, 0.62, 0.07, M.woodD, 0, 0.82, -0.21);
    bx(p, 1.65, 0.07, 0.3, M.wood, 0, 0.12, 0.02);
    bx(p, 0.07, 0.92, 0.48, M.wood, -0.79, 0.46, -0.02);
    bx(p, 0.07, 0.92, 0.48, M.wood, 0.79, 0.46, -0.02);
    bx(p, 1.5, 0.05, 0.07, M.wood, 0, 1.13, -0.22);
    return p;
  };
  P.font = function () {
    var p = G();
    cl(p, 0.18, 0.28, 0.78, M.stoneD, 0, 0.39, 0, 12);
    cl(p, 0.44, 0.3, 0.24, M.stone, 0, 0.9, 0, 16);
    cl(p, 0.38, 0.38, 0.02, M.water, 0, 1.01, 0, 16);
    return p;
  };

  /* ---------- people and the last room ---------- */
  function seated(pr, gown, skin, hair, sc) {
    var p = G();
    var g = W3.mat(gown, { roughness: 0.95 }), s = W3.mat(skin, { roughness: 0.9 }), h = W3.mat(hair, { roughness: 0.95 });
    cl(p, 0.24, 0.42, 0.95, g, 0, 0.48, 0, 12);
    bx(p, 0.46, 0.6, 0.3, g, 0, 1.0, 0);
    bx(p, 0.16, 0.26, 0.6, g, -0.13, 0.62, 0.42);
    bx(p, 0.16, 0.26, 0.6, g, 0.13, 0.62, 0.42);
    bx(p, 0.14, 0.5, 0.14, g, -0.31, 1.0, 0.06);
    bx(p, 0.14, 0.5, 0.14, g, 0.31, 1.0, 0.06);
    sp(p, 0.13, s, 0, 1.46, 0.02);
    sp(p, 0.145, h, 0, 1.5, -0.04, 1, 1, 0.95);
    sp(p, 0.15, h, 0, 1.34, -0.1, 1, 1.3, 0.7);
    bx(p, 0.16, 0.05, 0.02, s, 0, 1.42, 0.145);
    p.scale.setScalar(sc || 1);
    return p;
  }
  P.nora = function (pr) { return seated(pr, '#6a6578', '#b8b2a8', '#2e2620', 1); };
  P.wren = function (pr) { return seated(pr, '#9a8a9c', '#c4beb2', '#6a4a30', 0.84); };
  P.evidence = function () {
    var p = G();
    bx(p, 1.1, 0.07, 0.75, M.wood, 0, 0.72, 0);
    [[-0.46, -0.3], [0.46, -0.3], [-0.46, 0.3], [0.46, 0.3]].forEach(function (c) { bx(p, 0.07, 0.72, 0.07, M.woodD, c[0], 0.36, c[1]); });
    bx(p, 0.46, 0.1, 0.34, M.folder, -0.2, 0.81, 0.05);
    bx(p, 0.44, 0.08, 0.32, M.folderB, -0.16, 0.9, 0.02);
    bx(p, 0.5, 0.3, 0.38, W3.mat('#7a6a4a', { roughness: 0.95 }), 0.3, 0.91, -0.05);
    bx(p, 0.3, 0.02, 0.22, M.paper, 0.28, 1.07, -0.04).rotation.y = 0.3;
    return p;
  };

  P._default = function () {
    var p = G();
    bx(p, 0.6, 0.6, 0.6, W3.mat('#6a6a66', { roughness: 0.9 }), 0, 0.3, 0);
    return p;
  };
})();
