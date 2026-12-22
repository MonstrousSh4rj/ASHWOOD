/* ASHWOOD 3D - prop builders, part 1: furniture, garden, hydrotherapy */
(function () {
  var T = window.THREE, W3 = window.W3;
  var bx = W3.bx, cl = W3.cl, sp = W3.sp, co = W3.co, tor = W3.tor, M = W3.M, rnd = W3.rnd;
  var P = W3.P = {};
  function G() { return new T.Group(); }
  var flameMat = W3.mat('#ffb050', { emissive: '#ff7a1e', emissiveIntensity: 2.4, roughness: 1 });
  var fireMat = W3.mat('#ff8a3a', { emissive: '#ff5a12', emissiveIntensity: 2.6, roughness: 1 });
  var emberMat = W3.mat('#3a2a22', { emissive: '#ff5a12', emissiveIntensity: 1.2, roughness: 1 });
  W3.flameMat = flameMat;

  function flame(p, x, y, z, sc) {
    sc = sc || 1;
    var f = G(); f.userData.flame = true;
    co(f, 0.032 * sc, 0.14 * sc, flameMat, 0, 0.07 * sc, 0);
    sp(f, 0.022 * sc, flameMat, 0, 0.01, 0);
    f.position.set(x, y, z); p.add(f); return f;
  }
  W3.flame = flame;

  function legs4(p, w, d, h, m, x, z) {
    [[-w, -d], [w, -d], [-w, d], [w, d]].forEach(function (c) { bx(p, 0.06, h, 0.06, m, c[0], h / 2, c[1]); });
  }
  function potPlant(p, base, top, m) {
    cl(p, 0.24, 0.17, 0.36, M.clay, 0, 0.18 + base, 0, 12);
    cl(p, 0.25, 0.25, 0.05, M.clay, 0, 0.37 + base, 0, 12);
    sp(p, 0.2, M.soil, 0, 0.38 + base, 0, 1, 0.25, 1);
    var h = top - base - 0.4;
    cl(p, 0.022, 0.035, h, M.leafD, 0, base + 0.4 + h / 2, 0, 6);
    for (var i = 0; i < 7; i++) {
      var a = i * 0.9, r = 0.16 + (i % 2) * 0.06, y = base + 0.55 + (i / 7) * (h - 0.1);
      sp(p, 0.15, i % 2 ? M.leaf : M.leafD, Math.cos(a) * r, y, Math.sin(a) * r, 1, 0.5, 1);
      co(p, 0.07, 0.2, M.leaf, Math.cos(a) * r * 1.2, y + 0.1, Math.sin(a) * r * 1.2);
    }
  }

  P.reception = function () {
    var p = G();
    bx(p, 2.3, 0.92, 0.72, M.wood, 0, 0.46, 0);
    bx(p, 2.44, 0.07, 0.86, M.woodD, 0, 0.965, 0);
    bx(p, 0.5, 0.66, 0.06, M.woodD, -0.62, 0.42, 0.38);
    bx(p, 0.5, 0.66, 0.06, M.woodD, 0.0, 0.42, 0.38);
    bx(p, 0.5, 0.66, 0.06, M.woodD, 0.62, 0.42, 0.38);
    bx(p, 2.3, 0.1, 0.74, M.brass, 0, 0.06, 0);
    bx(p, 0.34, 0.22, 0.03, M.paper, 0.7, 0.78, 0.38);
    sp(p, 0.045, M.brass, -0.86, 1.0, 0.3);
    return p;
  };
  P.desk = function () {
    var p = G();
    bx(p, 1.3, 0.06, 0.72, M.wood, 0, 0.76, 0);
    bx(p, 0.44, 0.56, 0.64, M.woodD, 0.38, 0.44, 0);
    bx(p, 0.36, 0.1, 0.03, M.wood, 0.38, 0.62, 0.33);
    bx(p, 0.36, 0.1, 0.03, M.wood, 0.38, 0.46, 0.33);
    bx(p, 0.1, 0.022, 0.03, M.brass, 0.38, 0.62, 0.35);
    bx(p, 0.1, 0.022, 0.03, M.brass, 0.38, 0.46, 0.35);
    bx(p, 0.06, 0.74, 0.06, M.woodD, -0.6, 0.37, 0.3);
    bx(p, 0.06, 0.74, 0.06, M.woodD, -0.6, 0.37, -0.3);
    bx(p, 0.6, 0.42, 0.04, M.woodD, -0.3, 0.43, -0.3);
    bx(p, 0.34, 0.02, 0.26, M.paper, -0.1, 0.8, 0.05).rotation.y = 0.2;
    return p;
  };
  P.table = function () {
    var p = G();
    bx(p, 1.4, 0.07, 0.82, M.wood, 0, 0.76, 0);
    legs4(p, 0.6, 0.32, 0.73, M.woodD, 0, 0);
    return p;
  };
  P.chair = function () {
    var p = G();
    bx(p, 0.46, 0.06, 0.46, M.wood, 0, 0.46, 0);
    bx(p, 0.46, 0.5, 0.06, M.wood, 0, 0.75, -0.2);
    bx(p, 0.36, 0.3, 0.03, M.woodD, 0, 0.76, -0.16);
    legs4(p, 0.19, 0.19, 0.46, M.metalD, 0, 0);
    return p;
  };
  P.bench = function () {
    var p = G();
    bx(p, 1.5, 0.08, 0.42, M.wood, 0, 0.44, 0);
    bx(p, 1.5, 0.42, 0.06, M.wood, 0, 0.72, -0.19);
    bx(p, 1.5, 0.06, 0.05, M.woodD, 0, 0.9, -0.2);
    bx(p, 0.06, 0.42, 0.38, M.metalD, -0.68, 0.21, 0);
    bx(p, 0.06, 0.42, 0.38, M.metalD, 0.68, 0.21, 0);
    return p;
  };
  function bedBase(p, w, l, frameH, matH, frameMat) {
    bx(p, w, 0.2, l, frameMat, 0, 0.25, 0);
    bx(p, w - 0.08, matH, l - 0.1, M.cloth, 0, 0.36 + matH / 2, 0);
    bx(p, w - 0.3, 0.11, 0.3, M.white, 0, 0.37 + matH + 0.05, -l / 2 + 0.24);
    bx(p, w - 0.06, 0.06, l * 0.56, M.clothG, 0, 0.38 + matH + 0.02, l * 0.16);
    bx(p, w + 0.02, 0.72, 0.06, frameMat, 0, 0.56, -l / 2 + 0.03);
    bx(p, w + 0.02, 0.46, 0.06, frameMat, 0, 0.43, l / 2 - 0.03);
    legs4(p, w / 2 - 0.08, l / 2 - 0.08, 0.2, frameMat, 0, 0);
  }
  P.bed = function () { var p = G(); bedBase(p, 0.95, 1.95, 0.2, 0.16, M.metalD); return p; };
  P.gurney = function () {
    var p = G(); bedBase(p, 0.72, 1.9, 0.2, 0.1, M.metal);
    bx(p, 0.04, 0.3, 1.7, M.metal, -0.38, 0.9, 0); bx(p, 0.04, 0.3, 1.7, M.metal, 0.38, 0.9, 0);
    cl(p, 0.09, 0.09, 0.06, M.dark, -0.3, 0.09, -0.75).rotation.z = Math.PI / 2;
    cl(p, 0.09, 0.09, 0.06, M.dark, -0.3, 0.09, 0.75).rotation.z = Math.PI / 2;
    cl(p, 0.09, 0.09, 0.06, M.dark, 0.3, 0.09, -0.75).rotation.z = Math.PI / 2;
    cl(p, 0.09, 0.09, 0.06, M.dark, 0.3, 0.09, 0.75).rotation.z = Math.PI / 2;
    return p;
  };
  P.cot = function () {
    var p = G();
    bx(p, 0.85, 0.05, 1.85, M.metalD, 0, 0.42, 0);
    bx(p, 0.78, 0.05, 1.76, M.cloth, 0, 0.47, 0);
    bx(p, 0.85, 0.5, 0.04, M.metalD, 0, 0.62, -0.92);
    bx(p, 0.85, 0.35, 0.04, M.metalD, 0, 0.55, 0.92);
    legs4(p, 0.38, 0.86, 0.42, M.metalD, 0, 0);
    bx(p, 0.5, 0.08, 0.26, M.white, 0, 0.53, -0.7);
    return p;
  };
  P.cabinet = function () {
    var p = G(), m = W3.mat('#59635d', { roughness: 0.6, metalness: 0.3 });
    bx(p, 0.7, 1.5, 0.44, m, 0, 0.78, 0);
    bx(p, 0.3, 1.3, 0.03, W3.mat('#67726b', { roughness: 0.6, metalness: 0.3 }), -0.17, 0.82, 0.23);
    bx(p, 0.3, 1.3, 0.03, W3.mat('#67726b', { roughness: 0.6, metalness: 0.3 }), 0.17, 0.82, 0.23);
    bx(p, 0.03, 0.14, 0.03, M.brass, -0.05, 0.85, 0.26);
    bx(p, 0.03, 0.14, 0.03, M.brass, 0.05, 0.85, 0.26);
    bx(p, 0.74, 0.06, 0.48, M.metalD, 0, 1.53, 0);
    return p;
  };
  P.filing = function () {
    var p = G(), m = W3.mat('#48534e', { roughness: 0.6, metalness: 0.35 });
    bx(p, 0.5, 1.35, 0.55, m, 0, 0.68, 0);
    for (var i = 0; i < 4; i++) {
      bx(p, 0.42, 0.26, 0.03, W3.mat('#58655f', { roughness: 0.6, metalness: 0.35 }), 0, 0.25 + i * 0.31, 0.285);
      bx(p, 0.16, 0.03, 0.03, M.brass, 0, 0.3 + i * 0.31, 0.31);
      bx(p, 0.12, 0.05, 0.01, M.paper, 0, 0.22 + i * 0.31, 0.305);
    }
    return p;
  };
  P.shelf = function (pr) {
    var p = G(), r = rnd((pr.x * 37 + pr.y * 91) | 0), i;
    var cols = ['#7a3a30', '#38506a', '#6a6038', '#3c5e48', '#6a4a6a', '#8a7a5a'];
    bx(p, 0.05, 1.9, 0.36, M.woodD, -0.6, 0.95, 0);
    bx(p, 0.05, 1.9, 0.36, M.woodD, 0.6, 0.95, 0);
    bx(p, 1.2, 1.9, 0.03, M.woodD, 0, 0.95, -0.17);
    for (i = 0; i < 5; i++) {
      var y = 0.16 + i * 0.42;
      bx(p, 1.2, 0.04, 0.36, M.wood, 0, y, 0);
      for (var k = 0; k < 4; k++) {
        if (r() < 0.32) continue;
        var bw = 0.12 + r() * 0.16, bh = 0.18 + r() * 0.14, x = -0.5 + k * 0.31 + r() * 0.05;
        bx(p, bw, bh, 0.22 + r() * 0.06, W3.mat(cols[Math.floor(r() * cols.length)], { roughness: 0.9 }), x, y + 0.02 + bh / 2, 0.02);
      }
    }
    return p;
  };
  P.crate = function () {
    var p = G(), s = 0.72;
    bx(p, s, s, s, M.wood, 0, s / 2, 0);
    bx(p, s + 0.04, 0.07, s + 0.04, M.woodD, 0, 0.04, 0);
    bx(p, s + 0.04, 0.07, s + 0.04, M.woodD, 0, s - 0.04, 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { bx(p, 0.08, s, 0.08, M.woodD, c[0] * (s / 2 - 0.02), s / 2, c[1] * (s / 2 - 0.02)); });
    bx(p, s * 0.9, 0.03, 0.1, M.woodD, 0, s + 0.02, 0);
    return p;
  };
  P.box = function () {
    var p = G(), m = W3.mat('#8a7350', { roughness: 0.95 });
    bx(p, 0.6, 0.44, 0.5, m, 0, 0.22, 0);
    bx(p, 0.1, 0.012, 0.51, W3.mat('#b8ad8a', { roughness: 0.8 }), 0, 0.445, 0);
    return p;
  };
  P.barrel = function () {
    var p = G();
    cl(p, 0.34, 0.3, 0.9, M.rust, 0, 0.45, 0, 14);
    tor(p, 0.33, 0.025, M.metalD, 0, 0.22, 0, Math.PI / 2);
    tor(p, 0.35, 0.025, M.metalD, 0, 0.62, 0, Math.PI / 2);
    tor(p, 0.33, 0.025, M.metalD, 0, 0.84, 0, Math.PI / 2);
    cl(p, 0.3, 0.3, 0.04, M.metalD, 0, 0.9, 0, 14);
    return p;
  };
  P.planter = function (pr) {
    var p = G(), r = rnd((pr.x * 53 + pr.y * 17) | 0), i;
    bx(p, 0.98, 0.3, 0.62, M.woodD, 0, 0.15, 0);
    bx(p, 0.9, 0.06, 0.54, M.soil, 0, 0.31, 0);
    for (i = 0; i < 6; i++) {
      var x = -0.36 + i * 0.145, h = 0.26 + r() * 0.22;
      cl(p, 0.012, 0.02, h, M.leafD, x, 0.32 + h / 2, (r() - 0.5) * 0.24, 5);
      sp(p, 0.13, i % 2 ? M.leaf : M.leafD, x, 0.36 + h, (r() - 0.5) * 0.2, 1.1, 0.45, 0.9);
      sp(p, 0.045, M.purple, x + 0.04, 0.42 + h * 0.7, 0.12, 1, 1, 1);
    }
    return p;
  };
  P.pot = function () { var p = G(); potPlant(p, 0, 0.85, M.leaf); return p; };
  P.plant = function () { var p = G(); potPlant(p, 0, 1.55, M.leaf); return p; };
  P.plant_small = function () {
    var p = G();
    cl(p, 0.16, 0.12, 0.24, M.clay, 0, 0.12, 0, 10);
    sp(p, 0.14, M.soil, 0, 0.25, 0, 1, 0.25, 1);
    for (var i = 0; i < 5; i++) {
      var a = i * 1.26;
      co(p, 0.05, 0.28, i % 2 ? M.leaf : M.leafD, Math.cos(a) * 0.08, 0.4, Math.sin(a) * 0.08).rotation.z = Math.cos(a) * 0.35;
    }
    return p;
  };
  P.growtable = function (pr) {
    var p = G(), r = rnd((pr.x * 29 + pr.y * 71) | 0);
    bx(p, 1.5, 0.07, 0.8, M.wood, 0, 0.74, 0);
    legs4(p, 0.66, 0.32, 0.7, M.woodD, 0, 0);
    bx(p, 1.36, 0.06, 0.66, M.soil, 0, 0.8, 0);
    for (var i = 0; i < 8; i++) {
      var x = -0.58 + i * 0.165, h = 0.2 + r() * 0.18;
      sp(p, 0.11, i % 2 ? M.leaf : M.leafD, x, 0.88 + h * 0.5, (i % 3 - 1) * 0.16, 1, 0.5, 1);
      sp(p, 0.04, M.purple, x + 0.04, 1.0 + h * 0.5, (i % 3 - 1) * 0.16 + 0.06);
    }
    return p;
  };
  P.wheelbarrow = function () {
    var p = G();
    bx(p, 0.72, 0.3, 0.5, M.rustL, 0, 0.5, 0);
    bx(p, 0.64, 0.04, 0.42, M.soil, 0, 0.66, 0);
    tor(p, 0.19, 0.045, M.dark, 0, 0.22, 0.42, 0, Math.PI / 2);
    bx(p, 0.05, 0.05, 0.85, M.wood, -0.26, 0.52, -0.2).rotation.x = 0.32;
    bx(p, 0.05, 0.05, 0.85, M.wood, 0.26, 0.52, -0.2).rotation.x = 0.32;
    bx(p, 0.05, 0.32, 0.05, M.metalD, -0.24, 0.16, -0.28);
    bx(p, 0.05, 0.32, 0.05, M.metalD, 0.24, 0.16, -0.28);
    return p;
  };
  P.sacks = function (pr) {
    var p = G(), r = rnd((pr.x * 43 + pr.y * 67) | 0);
    sp(p, 0.3, M.sack, 0, 0.24, 0, 1.15, 0.8, 1);
    sp(p, 0.26, M.sack, 0.34, 0.2, 0.12, 1, 0.8, 1.1);
    sp(p, 0.24, M.sack, -0.12, 0.56, 0.02, 1.05, 0.8, 1);
    sp(p, 0.05, M.sack, -0.12, 0.78, 0.02);
    return p;
  };
  P.bucket = function () {
    var p = G();
    cl(p, 0.2, 0.15, 0.36, M.rustL, 0, 0.18, 0, 12);
    tor(p, 0.2, 0.012, M.metalD, 0, 0.36, 0, Math.PI / 2);
    tor(p, 0.2, 0.012, M.metalD, 0, 0.36, 0, Math.PI / 2).rotation.z = Math.PI / 2;
    return p;
  };
  P.lamp = function () {
    var p = G();
    cl(p, 0.16, 0.2, 0.05, M.metalD, 0, 0.03, 0);
    cl(p, 0.022, 0.022, 1.35, M.brass, 0, 0.7, 0, 8);
    cl(p, 0.24, 0.34, 0.34, W3.mat('#c9b98a', { roughness: 0.9, emissive: '#8a6a30', emissiveIntensity: 0.35, side: T.DoubleSide }), 0, 1.52, 0, 14);
    sp(p, 0.07, M.bulb, 0, 1.42, 0);
    p.userData.lampGlow = true;
    return p;
  };
  P.radiator = function () {
    var p = G(), i;
    bx(p, 0.9, 0.5, 0.06, M.metalD, 0, 0.45, 0);
    for (i = 0; i < 8; i++) bx(p, 0.06, 0.54, 0.12, W3.mat('#8f9186', { roughness: 0.6, metalness: 0.4 }), -0.38 + i * 0.108, 0.45, 0.03);
    cl(p, 0.025, 0.025, 0.2, M.metalD, 0.36, 0.14, 0.04, 6);
    cl(p, 0.025, 0.025, 0.2, M.metalD, -0.36, 0.14, 0.04, 6);
    return p;
  };
  P.keypad = function () {
    var p = G();
    bx(p, 0.3, 0.42, 0.1, M.metalD, 0, 1.35, 0);
    bx(p, 0.2, 0.08, 0.02, W3.mat('#0c2a18', { emissive: '#2aff7a', emissiveIntensity: 0.8 }), 0, 1.48, 0.055);
    for (var i = 0; i < 9; i++) sp(p, 0.022, M.steel, -0.07 + (i % 3) * 0.07, 1.38 - Math.floor(i / 3) * 0.07, 0.055, 1, 1, 0.5);
    return p;
  };

  /* ---------- hydrotherapy ---------- */
  P.tub = function () {
    var p = G(), m = W3.mat('#8a948e', { roughness: 0.55 });
    bx(p, 1.3, 0.22, 0.84, m, 0, 0.2, 0);
    bx(p, 1.34, 0.56, 0.1, m, 0, 0.58, 0.38);
    bx(p, 1.34, 0.56, 0.1, m, 0, 0.58, -0.38);
    bx(p, 0.1, 0.56, 0.66, m, 0.62, 0.58, 0);
    bx(p, 0.1, 0.56, 0.66, m, -0.62, 0.58, 0);
    bx(p, 1.44, 0.07, 0.96, W3.mat('#b0b8b0', { roughness: 0.5 }), 0, 0.88, 0);
    bx(p, 1.1, 0.02, 0.66, M.water, 0, 0.84, 0);
    bx(p, 0.06, 0.3, 0.06, M.metalD, -0.56, 0.1, 0.32);
    bx(p, 0.06, 0.3, 0.06, M.metalD, 0.56, 0.1, 0.32);
    bx(p, 0.06, 0.3, 0.06, M.metalD, -0.56, 0.1, -0.32);
    bx(p, 0.06, 0.3, 0.06, M.metalD, 0.56, 0.1, -0.32);
    cl(p, 0.035, 0.035, 0.4, M.brass, -0.7, 0.95, -0.3, 8).rotation.z = 0.5;
    return p;
  };
  P.boiler = function () {
    var p = G();
    cl(p, 0.44, 0.46, 1.7, M.rust, 0, 0.85, 0, 16);
    sp(p, 0.44, M.rust, 0, 1.7, 0, 1, 0.3, 1);
    tor(p, 0.45, 0.03, M.metalD, 0, 0.4, 0, Math.PI / 2);
    tor(p, 0.45, 0.03, M.metalD, 0, 1.3, 0, Math.PI / 2);
    var door = cl(p, 0.19, 0.19, 0.08, M.metalD, 0, 0.75, 0.45, 14); door.rotation.x = Math.PI / 2;
    sp(p, 0.06, M.emberMat || M.brass, 0, 0.75, 0.5);
    cl(p, 0.09, 0.09, 1.2, M.rustL, 0.2, 2.0, -0.1, 8);
    sp(p, 0.08, M.white, -0.18, 1.35, 0.42);
    return p;
  };
  P.tank = function () {
    var p = G();
    cl(p, 0.42, 0.42, 1.9, W3.mat('#5c6668', { roughness: 0.5, metalness: 0.5 }), 0, 0.95, 0, 16);
    tor(p, 0.44, 0.03, M.metalD, 0, 0.45, 0, Math.PI / 2);
    tor(p, 0.44, 0.03, M.metalD, 0, 1.45, 0, Math.PI / 2);
    cl(p, 0.2, 0.16, 0.14, M.metalD, 0, 1.95, 0, 10);
    cl(p, 0.04, 0.04, 0.5, M.brass, 0.1, 1.9, 0.1, 6);
    return p;
  };
  P.breaker = function (pr, c) {
    var p = G();
    bx(p, 0.56, 0.76, 0.16, W3.mat('#4e5857', { roughness: 0.55, metalness: 0.4 }), 0, 1.5, 0);
    bx(p, 0.44, 0.16, 0.02, M.dark, 0, 1.72, 0.085);
    var on = !!(c && c.powered);
    for (var i = 0; i < 3; i++) {
      bx(p, 0.08, 0.2, 0.05, on ? M.steel : M.dark, -0.13 + i * 0.13, 1.52, 0.1);
      sp(p, 0.028, W3.mat(on ? '#3aff8a' : '#ff4a3a', { emissive: on ? '#3aff8a' : '#ff4a3a', emissiveIntensity: 1.4 }), -0.13 + i * 0.13, 1.33, 0.09);
    }
    bx(p, 0.06, 0.1, 0.1, M.brass, 0.3, 1.5, 0.06);
    cl(p, 0.035, 0.035, 0.5, M.metalD, 0.0, 2.05, 0.0, 8);
    return p;
  };
  P.furnace = function () {
    var p = G();
    bx(p, 1.3, 1.6, 0.9, W3.mat('#383432', { roughness: 0.9, metalness: 0.25 }), 0, 0.8, 0);
    bx(p, 1.4, 0.12, 1.0, M.metalD, 0, 1.66, 0);
    var f = bx(p, 0.62, 0.44, 0.03, fireMat, 0, 0.72, 0.46); f.userData.fire = true;
    bx(p, 0.78, 0.6, 0.06, M.metalD, 0, 0.72, 0.44);
    bx(p, 0.62, 0.44, 0.04, fireMat, 0, 0.72, 0.465);
    cl(p, 0.17, 0.17, 2.0, M.metalD, 0, 2.3, -0.25, 10);
    bx(p, 0.3, 0.08, 0.08, M.rust, 0.75, 0.9, 0.3);
    return p;
  };
  P.burner = function () {
    var p = G();
    cl(p, 0.28, 0.32, 0.75, W3.mat('#3b3a38', { roughness: 0.9, metalness: 0.3 }), 0, 0.375, 0, 14);
    tor(p, 0.3, 0.03, M.metalD, 0, 0.6, 0, Math.PI / 2);
    var f = G(); f.userData.flame = true;
    co(f, 0.16, 0.42, flameMat, 0, 0.22, 0);
    co(f, 0.09, 0.3, M.bulb, 0, 0.16, 0.02);
    f.position.set(0, 0.74, 0); p.add(f);
    return p;
  };
  P.restraint = function () {
    var p = G();
    bx(p, 0.6, 0.08, 0.6, M.wood, 0, 0.5, 0);
    bx(p, 0.6, 0.62, 0.08, M.wood, 0, 0.85, -0.26);
    legs4(p, 0.25, 0.25, 0.5, M.metalD, 0, 0);
    bx(p, 0.62, 0.07, 0.09, W3.mat('#5a4a32', { roughness: 1 }), 0, 0.56, 0.12);
    bx(p, 0.62, 0.07, 0.09, W3.mat('#5a4a32', { roughness: 1 }), 0, 0.56, -0.12);
    bx(p, 0.64, 0.09, 0.57, W3.mat('#5a4a32', { roughness: 1 }), 0, 1.02, -0.02);
    return p;
  };
  P.stool = function () {
    var p = G();
    cl(p, 0.2, 0.2, 0.06, M.metalD, 0, 0.52, 0, 14);
    cl(p, 0.03, 0.03, 0.5, M.metal, 0, 0.26, 0, 8);
    tor(p, 0.15, 0.02, M.metalD, 0, 0.16, 0, Math.PI / 2);
    cl(p, 0.17, 0.2, 0.04, M.metalD, 0, 0.02, 0, 12);
    return p;
  };
  P.medcart = function () {
    var p = G(), m = W3.mat('#6d7570', { roughness: 0.55, metalness: 0.35 });
    bx(p, 0.62, 0.82, 0.46, m, 0, 0.5, 0);
    for (var i = 0; i < 3; i++) {
      bx(p, 0.54, 0.2, 0.03, W3.mat('#7c8680', { roughness: 0.55, metalness: 0.35 }), 0, 0.28 + i * 0.25, 0.24);
      bx(p, 0.16, 0.025, 0.03, M.brass, 0, 0.31 + i * 0.25, 0.265);
    }
    bx(p, 0.66, 0.05, 0.5, M.metal, 0, 0.93, 0);
    bx(p, 0.16, 0.08, 0.1, M.white, -0.16, 1.0, 0.05);
    cl(p, 0.02, 0.02, 0.14, M.rustL, 0.15, 1.02, -0.05, 6).rotation.z = 0.9;
    cl(p, 0.05, 0.05, 0.04, M.dark, -0.24, 0.05, 0.16).rotation.z = Math.PI / 2;
    cl(p, 0.05, 0.05, 0.04, M.dark, 0.24, 0.05, 0.16).rotation.z = Math.PI / 2;
    cl(p, 0.05, 0.05, 0.04, M.dark, -0.24, 0.05, -0.16).rotation.z = Math.PI / 2;
    cl(p, 0.05, 0.05, 0.04, M.dark, 0.24, 0.05, -0.16).rotation.z = Math.PI / 2;
    return p;
  };
  P.ivstand = function () {
    var p = G();
    cl(p, 0.17, 0.2, 0.04, M.metalD, 0, 0.03, 0, 12);
    cl(p, 0.016, 0.016, 1.72, M.steel, 0, 0.9, 0, 8);
    bx(p, 0.34, 0.025, 0.025, M.steel, 0, 1.74, 0);
    bx(p, 0.1, 0.18, 0.035, W3.mat('#9fb7a8', { roughness: 0.4 }), 0.13, 1.6, 0);
    cl(p, 0.008, 0.008, 0.3, M.steel, 0.13, 1.38, 0, 5);
    return p;
  };
  P.curtain = function () {
    var p = G();
    bx(p, 1.5, 0.04, 0.04, M.metal, 0, 2.02, 0);
    bx(p, 1.3, 1.55, 0.025, M.curtain, 0, 1.22, 0.01);
    for (var i = 0; i < 6; i++) bx(p, 0.025, 1.55, 0.045, W3.mat('#7c8c7e', { roughness: 1 }), -0.55 + i * 0.22, 1.22, 0.02);
    return p;
  };
  P.wheelchair = function () {
    var p = G();
    bx(p, 0.46, 0.06, 0.46, M.dark, 0, 0.52, 0);
    bx(p, 0.46, 0.52, 0.06, M.dark, 0, 0.8, -0.2);
    tor(p, 0.3, 0.035, M.dark, -0.28, 0.32, 0, 0, Math.PI / 2);
    tor(p, 0.3, 0.035, M.dark, 0.28, 0.32, 0, 0, Math.PI / 2);
    tor(p, 0.1, 0.025, M.metalD, -0.2, 0.1, 0.24, 0, Math.PI / 2);
    tor(p, 0.1, 0.025, M.metalD, 0.2, 0.1, 0.24, 0, Math.PI / 2);
    bx(p, 0.05, 0.05, 0.42, M.metal, -0.26, 0.7, 0);
    bx(p, 0.05, 0.05, 0.42, M.metal, 0.26, 0.7, 0);
    bx(p, 0.05, 0.3, 0.05, M.metal, -0.26, 0.36, 0.22);
    bx(p, 0.05, 0.3, 0.05, M.metal, 0.26, 0.36, 0.22);
    return p;
  };
})();
