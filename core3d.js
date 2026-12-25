/* ASHWOOD 3D - core: helpers, materials, procedural textures */
(function () {
  var T = window.THREE, A = window.ASH;
  var W3 = window.W3 = {};
  var UBOX = new T.BoxGeometry(1, 1, 1);
  var USPH = new T.SphereGeometry(1, 12, 9);
  var UCONE = new T.ConeGeometry(1, 1, 10);
  var UCYL = new T.CylinderGeometry(0.5, 0.5, 1, 12);
  var geoCache = {};

  function cylGeo(rt, rb, h, seg) {
    var k = rt + '|' + rb + '|' + h + '|' + (seg || 12);
    if (!geoCache[k]) geoCache[k] = new T.CylinderGeometry(rt, rb, h, seg || 12);
    return geoCache[k];
  }
  function torGeo(R, r) {
    var k = 't|' + R + '|' + r;
    if (!geoCache[k]) geoCache[k] = new T.TorusGeometry(R, r, 8, 18);
    return geoCache[k];
  }

  /* group helpers: first arg is the parent group. box y is the CENTER. */
  function bx(p, w, h, d, m, x, y, z) {
    var o = new T.Mesh(UBOX, m); o.scale.set(w, h, d);
    o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; o.receiveShadow = true;
    if (p) p.add(o); return o;
  }
  function cl(p, rt, rb, h, m, x, y, z, seg) {
    var o = new T.Mesh(cylGeo(rt, rb, h, seg), m);
    o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; o.receiveShadow = true;
    if (p) p.add(o); return o;
  }
  function sp(p, r, m, x, y, z, sx, sy, sz) {
    var o = new T.Mesh(USPH, m); o.scale.set(r * (sx || 1), r * (sy || 1), r * (sz || 1));
    o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; o.receiveShadow = true;
    if (p) p.add(o); return o;
  }
  function co(p, r, h, m, x, y, z) {
    var o = new T.Mesh(UCONE, m); o.scale.set(r, h, r);
    o.position.set(x || 0, y || 0, z || 0); o.castShadow = true;
    if (p) p.add(o); return o;
  }
  function tor(p, R, r, m, x, y, z, rx, ry) {
    var o = new T.Mesh(torGeo(R, r), m);
    o.position.set(x || 0, y || 0, z || 0);
    if (rx) o.rotation.x = rx; if (ry) o.rotation.y = ry;
    o.castShadow = true;
    if (p) p.add(o); return o;
  }
  function grp(x, y, z) { var g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); return g; }

  W3.bx = bx; W3.cl = cl; W3.sp = sp; W3.co = co; W3.tor = tor; W3.grp = grp;

  /* seeded random: keeps clutter the same on every load */
  W3.rnd = function (seed) {
    var s = (seed | 0) >>> 0 || 1;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  };

  /* ---------------- materials ---------------- */
  var matCache = {};
  W3.mat = function (color, o) {
    o = o || {};
    var oo = {}, key = color + '|';
    for (var k in o) { oo[k] = o[k]; key += k + '=' + (o[k] && o[k].isTexture ? o[k].uuid : o[k]) + ';'; }
    if (matCache[key]) return matCache[key];
    var p = { color: color, roughness: 0.82, metalness: 0.04 };
    for (var j in oo) p[j] = oo[j];
    var m = new T.MeshStandardMaterial(p);
    matCache[key] = m; return m;
  };
  W3.basic = function (color, o) {
    o = o || {}; return new T.MeshBasicMaterial(Object.assign({ color: color }, o));
  };

  /* ---------------- procedural textures ---------------- */
  var canv = {};
  function mk(name, fn) {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var x = c.getContext('2d'); fn(x, 256); canv[name] = c;
  }
  function speck(x, S, n, r, dark, aMin, aMax) {
    for (var i = 0; i < n; i++) {
      var a = aMin + r() * (aMax - aMin), g = dark ? 0 : 255;
      x.fillStyle = 'rgba(' + g + ',' + g + ',' + g + ',' + a + ')';
      x.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 2);
    }
  }

  mk('tile', function (x, S) {
    var n = 4, s = S / n, r = W3.rnd(11), i, j, k, v;
    x.fillStyle = '#1f2825'; x.fillRect(0, 0, S, S);
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      v = Math.floor(r() * 24) - 10;
      x.fillStyle = 'rgb(' + (148 + v) + ',' + (164 + v) + ',' + (152 + v) + ')';
      x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
      x.fillStyle = 'rgba(255,255,255,0.08)'; x.fillRect(i * s + 3, j * s + 3, s - 6, 4);
      x.fillStyle = 'rgba(0,0,0,0.10)'; x.fillRect(i * s + 3, j * s + s - 7, s - 6, 4);
    }
    for (k = 0; k < 80; k++) {
      x.fillStyle = 'rgba(28,42,34,' + (0.04 + r() * 0.13) + ')';
      x.beginPath(); x.arc(r() * S, r() * S, 2 + r() * 12, 0, 6.3); x.fill();
    }
    for (k = 0; k < 12; k++) { x.fillStyle = 'rgba(14,20,16,0.12)'; x.fillRect(r() * S, r() * S * 0.7, 1 + r() * 2, 30 + r() * 80); }
    speck(x, S, 900, r, true, 0.04, 0.14); speck(x, S, 500, r, false, 0.03, 0.1);
  });

  mk('plaster', function (x, S) {
    var r = W3.rnd(23), k;
    x.fillStyle = '#6f7a69'; x.fillRect(0, 0, S, S);
    for (k = 0; k < 220; k++) {
      var c = r();
      x.fillStyle = c < 0.45 ? 'rgba(40,52,42,' + (0.05 + r() * 0.14) + ')' : (c < 0.8 ? 'rgba(150,160,140,' + (0.04 + r() * 0.1) + ')' : 'rgba(92,74,54,' + (0.05 + r() * 0.1) + ')');
      x.beginPath(); x.arc(r() * S, r() * S, 4 + r() * 34, 0, 6.3); x.fill();
    }
    x.strokeStyle = 'rgba(20,26,20,0.35)'; x.lineWidth = 1;
    for (k = 0; k < 7; k++) {
      x.beginPath(); var px = r() * S, py = r() * S; x.moveTo(px, py);
      for (var t = 0; t < 7; t++) { px += (r() - 0.5) * 30; py += r() * 22; x.lineTo(px, py); }
      x.stroke();
    }
    speck(x, S, 1500, r, true, 0.04, 0.14); speck(x, S, 700, r, false, 0.03, 0.09);
  });

  mk('stone', function (x, S) {
    var r = W3.rnd(37), rows = 4, rh = S / rows, k, i;
    x.fillStyle = '#1b1c1e'; x.fillRect(0, 0, S, S);
    for (k = 0; k < rows; k++) {
      var off = (k % 2) * (S / 4);
      for (i = -1; i < 2; i++) {
        var w = S / 2 - 6, v = 74 + Math.floor(r() * 26);
        x.fillStyle = 'rgb(' + v + ',' + (v - 2) + ',' + (v - 5) + ')';
        x.fillRect(off + i * (S / 2) + 3, k * rh + 3, w, rh - 6);
        x.fillStyle = 'rgba(255,255,255,0.05)'; x.fillRect(off + i * (S / 2) + 3, k * rh + 3, w, 4);
        x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(off + i * (S / 2) + 3, k * rh + rh - 8, w, 5);
      }
    }
    for (k = 0; k < 40; k++) {
      x.fillStyle = 'rgba(24,28,24,' + (0.06 + r() * 0.14) + ')';
      x.beginPath(); x.arc(r() * S, r() * S, 3 + r() * 18, 0, 6.3); x.fill();
    }
    speck(x, S, 1600, r, true, 0.05, 0.2); speck(x, S, 600, r, false, 0.03, 0.1);
  });

  mk('glass', function (x, S) {
    var r = W3.rnd(41), k;
    x.fillStyle = '#101e21'; x.fillRect(0, 0, S, S);
    var n = 2, s = S / n, i, j;
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      var g = x.createLinearGradient(i * s, j * s, i * s + s, j * s + s);
      g.addColorStop(0, 'rgba(46,84,88,0.95)'); g.addColorStop(0.5, 'rgba(22,44,48,0.95)'); g.addColorStop(1, 'rgba(40,70,72,0.95)');
      x.fillStyle = g; x.fillRect(i * s + 7, j * s + 7, s - 14, s - 14);
      x.save(); x.beginPath(); x.rect(i * s + 7, j * s + 7, s - 14, s - 14); x.clip();
      x.strokeStyle = 'rgba(160,200,196,0.10)'; x.lineWidth = 10;
      x.beginPath(); x.moveTo(i * s, j * s + 30); x.lineTo(i * s + s, j * s - 30); x.stroke();
      x.beginPath(); x.moveTo(i * s + 30, j * s + s); x.lineTo(i * s + s, j * s + 60); x.stroke();
      x.restore();
    }
    x.strokeStyle = '#26332f'; x.lineWidth = 8;
    for (i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, S); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(S, i * s); x.stroke(); }
    for (k = 0; k < 30; k++) { x.fillStyle = 'rgba(16,30,22,' + (0.08 + r() * 0.16) + ')'; x.beginPath(); x.arc(r() * S, r() * S, 4 + r() * 20, 0, 6.3); x.fill(); }
  });

  mk('wood', function (x, S) {
    var r = W3.rnd(53), rows = 4, rh = S / rows, k, i;
    for (k = 0; k < rows; k++) {
      var v = Math.floor(r() * 20) - 10;
      x.fillStyle = 'rgb(' + (112 + v) + ',' + (80 + v) + ',' + (52 + v) + ')';
      x.fillRect(0, k * rh, S, rh);
      for (i = 0; i < 26; i++) {
        x.strokeStyle = 'rgba(40,24,12,' + (0.08 + r() * 0.2) + ')'; x.lineWidth = 1;
        var yy = k * rh + r() * rh;
        x.beginPath(); x.moveTo(0, yy); x.bezierCurveTo(S * 0.3, yy + (r() - 0.5) * 8, S * 0.7, yy + (r() - 0.5) * 8, S, yy + (r() - 0.5) * 4); x.stroke();
      }
      x.fillStyle = 'rgba(20,12,6,0.75)'; x.fillRect(0, k * rh, S, 3);
      var jx = ((k * 97 + 40) % S);
      x.fillRect(jx, k * rh, 3, rh);
      x.fillStyle = 'rgba(255,220,170,0.05)'; x.fillRect(0, k * rh + 4, S, 2);
    }
    for (k = 0; k < 50; k++) { x.fillStyle = 'rgba(20,14,8,' + (0.05 + r() * 0.14) + ')'; x.beginPath(); x.arc(r() * S, r() * S, 4 + r() * 22, 0, 6.3); x.fill(); }
    speck(x, S, 800, r, true, 0.04, 0.16);
  });

  mk('tilefloor', function (x, S) {
    var r = W3.rnd(61), n = 4, s = S / n, i, j;
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      var light = (i + j) % 2 === 0, v = Math.floor(r() * 16) - 8;
      x.fillStyle = light ? 'rgb(' + (116 + v) + ',' + (126 + v) + ',' + (118 + v) + ')' : 'rgb(' + (58 + v) + ',' + (66 + v) + ',' + (64 + v) + ')';
      x.fillRect(i * s, j * s, s, s);
      x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(i * s, j * s, s, 2); x.fillRect(i * s, j * s, 2, s);
      x.fillStyle = 'rgba(150,190,180,0.07)'; x.fillRect(i * s + 6, j * s + 6, s - 12, s - 12);
    }
    for (var k = 0; k < 70; k++) { x.fillStyle = 'rgba(14,24,24,' + (0.05 + r() * 0.15) + ')'; x.beginPath(); x.arc(r() * S, r() * S, 4 + r() * 26, 0, 6.3); x.fill(); }
    speck(x, S, 1100, r, true, 0.04, 0.15); speck(x, S, 500, r, false, 0.03, 0.08);
  });

  mk('dirt', function (x, S) {
    var r = W3.rnd(71), k;
    x.fillStyle = '#332b1f'; x.fillRect(0, 0, S, S);
    for (k = 0; k < 260; k++) {
      var c = r();
      x.fillStyle = c < 0.4 ? 'rgba(20,16,10,' + (0.08 + r() * 0.18) + ')' : (c < 0.75 ? 'rgba(92,76,50,' + (0.06 + r() * 0.14) + ')' : 'rgba(40,62,36,' + (0.06 + r() * 0.16) + ')');
      x.beginPath(); x.arc(r() * S, r() * S, 3 + r() * 26, 0, 6.3); x.fill();
    }
    speck(x, S, 2400, r, true, 0.06, 0.22); speck(x, S, 900, r, false, 0.04, 0.14);
  });

  mk('stonefloor', function (x, S) {
    var r = W3.rnd(83), n = 2, s = S / n, i, j, k;
    x.fillStyle = '#191a1b'; x.fillRect(0, 0, S, S);
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      var v = 70 + Math.floor(r() * 20);
      x.fillStyle = 'rgb(' + v + ',' + (v - 3) + ',' + (v - 6) + ')';
      x.fillRect(i * s + 4, j * s + 4, s - 8, s - 8);
      x.fillStyle = 'rgba(255,255,255,0.05)'; x.fillRect(i * s + 4, j * s + 4, s - 8, 5);
    }
    x.strokeStyle = 'rgba(16,16,18,0.6)'; x.lineWidth = 1.4;
    for (k = 0; k < 8; k++) {
      x.beginPath(); var px = r() * S, py = r() * S; x.moveTo(px, py);
      for (var t = 0; t < 5; t++) { px += (r() - 0.5) * 50; py += (r() - 0.5) * 40; x.lineTo(px, py); }
      x.stroke();
    }
    for (k = 0; k < 60; k++) { x.fillStyle = 'rgba(18,16,14,' + (0.06 + r() * 0.15) + ')'; x.beginPath(); x.arc(r() * S, r() * S, 4 + r() * 24, 0, 6.3); x.fill(); }
    speck(x, S, 1700, r, true, 0.05, 0.18); speck(x, S, 700, r, false, 0.03, 0.09);
  });

  mk('ceil', function (x, S) {
    var r = W3.rnd(97), n = 2, s = S / n, i, j, k;
    x.fillStyle = '#20241f'; x.fillRect(0, 0, S, S);
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      var v = 46 + Math.floor(r() * 14);
      x.fillStyle = 'rgb(' + v + ',' + (v + 4) + ',' + (v + 1) + ')';
      x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    }
    for (k = 0; k < 40; k++) {
      x.fillStyle = k % 3 ? 'rgba(12,16,12,' + (0.07 + r() * 0.16) + ')' : 'rgba(84,70,40,' + (0.05 + r() * 0.1) + ')';
      x.beginPath(); x.arc(r() * S, r() * S, 6 + r() * 34, 0, 6.3); x.fill();
    }
    speck(x, S, 800, r, true, 0.04, 0.12);
  });

  mk('stained', function (x, S) {
    var cols = ['#7a2a2a', '#2a4a7a', '#8a6a2a', '#4a2a6a', '#2a6a5a', '#9a8a5a', '#5a1f2a', '#274b62'];
    var r = W3.rnd(131), cw = S / 6, ch = S / 10, i, j;
    x.fillStyle = '#0c0c0e'; x.fillRect(0, 0, S, S);
    for (i = 0; i < 6; i++) for (j = 0; j < 10; j++) {
      x.fillStyle = cols[Math.floor(r() * cols.length)];
      x.globalAlpha = 0.7 + r() * 0.3;
      x.fillRect(i * cw + 3, j * ch + 3, cw - 6, ch - 6);
      x.globalAlpha = 1;
      x.fillStyle = 'rgba(255,240,200,' + (r() * 0.16) + ')';
      x.fillRect(i * cw + 4, j * ch + 4, (cw - 8) * r(), ch - 8);
    }
    x.strokeStyle = '#08080a'; x.lineWidth = 5;
    for (i = 0; i <= 6; i++) { x.beginPath(); x.moveTo(i * cw, 0); x.lineTo(i * cw, S); x.stroke(); }
    for (j = 0; j <= 10; j++) { x.beginPath(); x.moveTo(0, j * ch); x.lineTo(S, j * ch); x.stroke(); }
  });

  mk('paper', function (x, S) {
    var r = W3.rnd(151);
    x.fillStyle = '#cfc7ad'; x.fillRect(0, 0, S, S);
    x.fillStyle = 'rgba(60,52,36,0.55)';
    for (var i = 0; i < 16; i++) {
      var y = 22 + i * 13, w = 110 + r() * 110;
      x.fillRect(18, y, Math.min(w, S - 36), 2 + (i % 4 === 0 ? 2 : 0));
    }
    x.fillStyle = 'rgba(110,80,40,0.25)';
    for (i = 0; i < 30; i++) { x.beginPath(); x.arc(r() * S, r() * S, 3 + r() * 16, 0, 6.3); x.fill(); }
  });

  W3.tex = function (name, rx, ry) {
    var t = new T.CanvasTexture(canv[name] || canv.plaster);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(rx || 1, ry || 1);
    t.encoding = T.sRGBEncoding;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  };

  /* normal maps made from the light and dark parts of each texture */
  var nrmCanv = {};
  function makeNormal(name, strength) {
    var src = canv[name]; if (!src) return null;
    var S = src.width, sd = src.getContext('2d').getImageData(0, 0, S, S).data;
    var c = document.createElement('canvas'); c.width = c.height = S;
    var nx = c.getContext('2d'), img = nx.createImageData(S, S), d = img.data;
    function L(i, j) {
      i = (i + S) % S; j = (j + S) % S;
      var k = (j * S + i) * 4;
      return (sd[k] * 0.3 + sd[k + 1] * 0.59 + sd[k + 2] * 0.11) / 255;
    }
    for (var j = 0; j < S; j++) for (var i = 0; i < S; i++) {
      var dx = (L(i - 1, j) - L(i + 1, j)) * strength;
      var dy = (L(i, j + 1) - L(i, j - 1)) * strength;
      var len = Math.sqrt(dx * dx + dy * dy + 1), k = (j * S + i) * 4;
      d[k] = (dx / len * 0.5 + 0.5) * 255;
      d[k + 1] = (dy / len * 0.5 + 0.5) * 255;
      d[k + 2] = (1 / len * 0.5 + 0.5) * 255;
      d[k + 3] = 255;
    }
    nx.putImageData(img, 0, 0);
    return c;
  }
  W3.nrm = function (name, rx, ry) {
    if (!nrmCanv[name]) nrmCanv[name] = makeNormal(name, 3.2);
    if (!nrmCanv[name]) return null;
    var t = new T.CanvasTexture(nrmCanv[name]);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(rx || 1, ry || 1);
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  };
  W3.nsc = function (v) { return new T.Vector2(v === undefined ? 0.9 : v, v === undefined ? 0.9 : v); };
  W3.canv = canv;

  /* ---------------- shared materials ---------------- */
  var M = {};
  W3.M = M;
  M.wood = W3.mat('#5b3f2a', { roughness: 0.72 });
  M.woodD = W3.mat('#3a281b', { roughness: 0.8 });
  M.metal = W3.mat('#8a9094', { roughness: 0.42, metalness: 0.72 });
  M.metalD = W3.mat('#40474a', { roughness: 0.55, metalness: 0.6 });
  M.steel = W3.mat('#a9b0b4', { roughness: 0.3, metalness: 0.85 });
  M.brass = W3.mat('#b08d4a', { roughness: 0.4, metalness: 0.7 });
  M.rust = W3.mat('#6a4430', { roughness: 0.9 });
  M.white = W3.mat('#d2d4c8', { roughness: 0.85 });
  M.cloth = W3.mat('#a9a898', { roughness: 0.95 });
  M.clothG = W3.mat('#5a6c5c', { roughness: 0.95 });
  M.dark = W3.mat('#15181a', { roughness: 0.9 });
  M.stone = W3.mat('#6c6b66', { roughness: 0.92 });
  M.stoneD = W3.mat('#4c4b48', { roughness: 0.92 });
  M.clay = W3.mat('#8a5a3a', { roughness: 0.9 });
  M.soil = W3.mat('#2a1f16', { roughness: 1 });
  M.leaf = W3.mat('#3f6a3a', { roughness: 0.9 });
  M.leafD = W3.mat('#2c4d30', { roughness: 0.9 });
  M.purple = W3.mat('#3a2a4a', { roughness: 0.7 });
  M.paper = W3.mat('#d8d1b8', { roughness: 0.9, emissive: '#3a3324', emissiveIntensity: 0.35 });
  M.water = W3.mat('#1a3d42', { roughness: 0.08, metalness: 0.5, emissive: '#0c2a30', emissiveIntensity: 0.5 });
  M.flame = W3.mat('#ffb050', { emissive: '#ff7a1e', emissiveIntensity: 2.2, roughness: 1 });
  M.bulb = W3.mat('#fff0c8', { emissive: '#ffd9a0', emissiveIntensity: 1.8, roughness: 1 });
  M.glassWin = W3.mat('#4a6a72', { roughness: 0.15, metalness: 0.3, emissive: '#2a3f4a', emissiveIntensity: 0.6 });
  M.curtain = W3.mat('#8a9a8c', { roughness: 1, transparent: true, opacity: 0.72, side: T.DoubleSide });
  M.coat = W3.mat('#23262b', { roughness: 0.9 });
  M.sack = W3.mat('#7a6a4e', { roughness: 1 });
  M.rustL = W3.mat('#59635f', { roughness: 0.6, metalness: 0.4 });
  M.tray = W3.mat('#c9c2a0', { roughness: 0.6 });
  M.folder = W3.mat('#b8ad8a', { roughness: 0.9 });
  M.folderB = W3.mat('#4a5a72', { roughness: 0.9 });
  M.stained = W3.mat('#ffffff', { map: W3.tex('stained', 1, 1), emissive: '#ffffff', emissiveMap: W3.tex('stained', 1, 1), emissiveIntensity: 0.55, roughness: 0.6 });

  /* ---------------- glTF models (files from Mixamo, Sketchfab or Blender) ---------------- */
  var models = {}, loader = null;
  W3.loadModel = function (url) {
    return new Promise(function (res, rej) {
      if (models[url]) { res(models[url]); return; }
      if (!T.GLTFLoader) { rej(new Error('no GLTFLoader: add vendor/GLTFLoader.js to index.html')); return; }
      if (!loader) loader = new T.GLTFLoader();
      loader.load(url, function (g) {
        var root = g.scene;
        root.traverse(function (n) { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
        var rec = { url: url, root: root, clips: g.animations || [] };
        models[url] = rec;
        res(rec);
      }, undefined, function () { rej(new Error('model load failed: ' + url)); });
    });
  };
  W3.models = models;
})();
