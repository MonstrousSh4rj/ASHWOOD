/* ASHWOOD 3D - zone builder, items, exits, actors, view models */
(function () {
  var T = window.THREE, A = window.ASH, W3 = window.W3;
  var bx = W3.bx, cl = W3.cl, sp = W3.sp, tor = W3.tor, M = W3.M, P = W3.P;

  W3.WALL = { window: 1, window_b: 1, painting: 1, painting2: 1, stainedglass: 1, noticeboard: 1, sconce: 1, pipes: 1, hose: 1, keypad: 1, clock: 1, radiator: 1 };
  W3.PROP_R = {
    desk: 0.5, chair: 0.26, bed: 0.55, cabinet: 0.32, planter: 0.45, tub: 0.62, altar: 0.55, candle: 0.2, pew: 0.62,
    nora: 0.32, wren: 0.3, evidence: 0.5, burner: 0.36, shelf: 0.45, crate: 0.4, gurney: 0.55, wheelchair: 0.3, barrel: 0.34,
    lamp: 0.16, pillar: 0.32, reception: 0.85, table: 0.58, bench: 0.62, box: 0.35, filing: 0.33, stool: 0.2, medcart: 0.36,
    ivstand: 0.22, growtable: 0.6, wheelbarrow: 0.5, sacks: 0.42, boiler: 0.56, tank: 0.44, furnace: 0.62, restraint: 0.36,
    cot: 0.5, organ: 0.78, statue: 0.4, font: 0.36, lectern: 0.3, candelabra: 0.22
  };
  var WALL = W3.WALL, PROP_R = W3.PROP_R;
  var KEYSTONE = {
    nora: 'Carry Nora out', wren: 'Carry Wren out', evidence: 'Carry the files out', burner: 'Burn it all'
  };
  W3.finalLabel = function (t) { return KEYSTONE[t] || ''; };

  function wallCell(grid, gx, gy) {
    if (gy < 0 || gy >= A.MAP_H || gx < 0 || gx >= A.MAP_W) return true;
    var c = grid[gy][gx]; return c === '#' || c === 'K' || c === 'C' || c === 'D';
  }
  /* nearest wall piece: returns snapped point on the wall face + facing away from it */
  function snapWall(grid, x, y) {
    var d = [0.12, 0.82], i, fx, fy;
    for (i = 0; i < d.length; i++) {
      fx = Math.floor(x); fy = Math.floor(y);
      if (wallCell(grid, fx, Math.floor(y - d[i]))) return { x: x, y: Math.floor(y - d[i]) + 1, face: Math.PI / 2 };
      if (wallCell(grid, fx, Math.floor(y + d[i]))) return { x: x, y: Math.floor(y + d[i]), face: -Math.PI / 2 };
      if (wallCell(grid, Math.floor(x - d[i]), fy)) return { x: Math.floor(x - d[i]) + 1, y: y, face: 0 };
      if (wallCell(grid, Math.floor(x + d[i]), fy)) return { x: Math.floor(x + d[i]), y: y, face: Math.PI };
    }
    return null;
  }
  function faceAway(grid, x, y) {
    var s = snapWall(grid, x, y); return s ? s.face : null;
  }
  W3.faceAway = function (x, y, grid) { return faceAway(grid, x, y); };

  var WALL_FILES = { plaster: 1, tile: 1, glass: 1, stone: 1 };
  var FLOOR_FILES = { wood: 1, tile: 1, dirt: 1, stone: 1 };
  var WALL_TEX = { plaster: 'plaster', tile: 'tile', glass: 'glass', stone: 'stone', keypad: 'keypad' };
  var FLOOR_TEX = { wood: 'wood', tile: 'tilefloor', dirt: 'dirt', stone: 'stonefloor' };
  var LCOL = { lobby: 0xffd7a0, eastwing: 0xcfe6da, greenhouse: 0xc4e8b4, hydro: 0xa8e0e8, chapel: 0xffb668, sublevel: 0xff8a5a };

  function glowRing(color, r, op) {
    var g = new T.RingGeometry(r * 0.62, r, 24);
    var m = new T.MeshBasicMaterial({ color: color, transparent: true, opacity: op || 0.5, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    var mesh = new T.Mesh(g, m); mesh.rotation.x = -Math.PI / 2; return mesh;
  }

  /* ---------------- items ---------------- */
  var ICOL = { calm: 0x78e6a0, ammo: 0xf0cd78, tape: 0xc8d6e4, keycard: 0xfae478, revolver: 0xd2c8b4, fuse: 0xedede0, flashlight: 0xfaf0be, pipe: 0xc8d0d6 };
  W3.ICOL = ICOL;
  function makeItem(id) {
    var p = new T.Group();
    var glow = W3.mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 0.7 });
    if (id === 'flashlight') {
      var b = cl(p, 0.04, 0.045, 0.24, W3.mat('#c9a23a', { metalness: 0.6, roughness: 0.4 }), 0, 0, 0, 10); b.rotation.x = Math.PI / 2;
      var r = cl(p, 0.055, 0.045, 0.04, M.steel, 0, 0, 0.13, 10); r.rotation.x = Math.PI / 2;
      sp(p, 0.04, W3.mat('#fff2c0', { emissive: '#ffe08a', emissiveIntensity: 1.8 }), 0, 0, 0.152, 1, 1, 0.3);
    } else if (id === 'calm') {
      bx(p, 0.11, 0.24, 0.055, W3.mat('#3e8a5c', { roughness: 0.4, emissive: '#1e5a38', emissiveIntensity: 0.5 }), 0, 0, 0);
      bx(p, 0.07, 0.08, 0.06, M.paper, 0, 0.03, 0.002);
      var n = cl(p, 0.008, 0.008, 0.2, M.steel, 0, 0.2, 0, 5);
    } else if (id === 'tape') {
      bx(p, 0.24, 0.15, 0.045, M.dark, 0, 0, 0);
      bx(p, 0.2, 0.05, 0.05, M.paper, 0, 0.035, 0);
      var c1 = cl(p, 0.035, 0.035, 0.052, M.white, -0.05, 0, 0, 10); c1.rotation.x = Math.PI / 2;
      var c2 = cl(p, 0.035, 0.035, 0.052, M.white, 0.05, 0, 0, 10); c2.rotation.x = Math.PI / 2;
    } else if (id === 'keycard') {
      bx(p, 0.17, 0.012, 0.11, W3.mat('#f0d868', { roughness: 0.5 }), 0, 0, 0);
      bx(p, 0.17, 0.014, 0.035, W3.mat('#2a2a2c', { roughness: 0.6 }), 0, 0, 0.03);
      bx(p, 0.05, 0.016, 0.05, M.white, 0.05, 0, -0.02);
    } else if (id === 'ammo') {
      bx(p, 0.2, 0.11, 0.13, W3.mat('#6a5636', { roughness: 0.8 }), 0, 0, 0);
      for (var i = 0; i < 4; i++) { sp(p, 0.014, M.brass, -0.06 + i * 0.04, 0.07, 0.02, 1, 1.6, 1); }
      bx(p, 0.12, 0.03, 0.135, M.paper, 0, 0.02, 0.001);
    } else if (id === 'revolver') {
      var br = cl(p, 0.026, 0.026, 0.24, M.steel, 0, 0.02, -0.1, 8); br.rotation.x = Math.PI / 2;
      bx(p, 0.05, 0.09, 0.14, M.metalD, 0, 0, 0.02);
      var cy = cl(p, 0.052, 0.052, 0.08, M.steel, 0, 0.02, 0, 10); cy.rotation.x = Math.PI / 2;
      bx(p, 0.055, 0.15, 0.08, M.wood, 0, -0.09, 0.09).rotation.x = 0.4;
    } else if (id === 'fuse') {
      cl(p, 0.05, 0.05, 0.17, W3.mat('#e6e2d2', { roughness: 0.5 }), 0, 0, 0, 12);
      cl(p, 0.055, 0.055, 0.03, M.brass, 0, 0.07, 0, 12);
      cl(p, 0.055, 0.055, 0.03, M.brass, 0, -0.07, 0, 12);
    } else {
      var pp = cl(p, 0.03, 0.03, 0.75, M.steel, 0, 0, 0, 10); pp.rotation.z = Math.PI / 2;
      cl(p, 0.036, 0.036, 0.08, M.rust, 0, 0, 0, 10).rotation.z = Math.PI / 2;
    }
    return p;
  }

  function makeNote() {
    var p = new T.Group();
    var m = bx(p, 0.34, 0.012, 0.46, W3.mat('#c8bfa2', { roughness: 0.95, emissive: '#5a5038', emissiveIntensity: 0.55 }), 0, 0.03, 0);
    m.rotation.y = 0.25;
    var m2 = bx(p, 0.32, 0.01, 0.44, W3.mat('#d6cdb0', { roughness: 0.95, emissive: '#5a5038', emissiveIntensity: 0.5 }), 0.02, 0.045, 0.01);
    m2.rotation.y = -0.18;
    return p;
  }

  /* ---------------- actors ---------------- */
  W3.makeEnemy = function (type) {
    var p = new T.Group();
    var def = type === 'warden' ? { gown: '#1e2228', skin: '#d6d0c2', sc: 1.2 } :
      type === 'choir' ? { gown: '#bcbcb0', skin: '#b0b0a4', sc: 0.97 } : { gown: '#868d80', skin: '#9f9f90', sc: 1.02 };
    var gown = W3.mat(def.gown, { roughness: 0.95 }), skin = W3.mat(def.skin, { roughness: 0.9 });
    var legL = new T.Group(); legL.position.set(-0.13, 0.86, 0); bx(legL, 0.16, 0.84, 0.18, gown, 0, -0.42, 0); p.add(legL);
    var legR = new T.Group(); legR.position.set(0.13, 0.86, 0); bx(legR, 0.16, 0.84, 0.18, gown, 0, -0.42, 0); p.add(legR);
    bx(p, 0.5, 0.66, 0.3, gown, 0, 1.18, 0);
    cl(p, 0.25, 0.36, 0.72, gown, 0, 0.6, 0, 10);
    var armL = new T.Group(); armL.position.set(-0.32, 1.44, 0); bx(armL, 0.12, 0.62, 0.13, gown, 0, -0.31, 0); sp(armL, 0.06, skin, 0, -0.64, 0); p.add(armL);
    var armR = new T.Group(); armR.position.set(0.32, 1.44, 0); bx(armR, 0.12, 0.62, 0.13, gown, 0, -0.31, 0); sp(armR, 0.06, skin, 0, -0.64, 0); p.add(armR);
    var head = new T.Group(); head.position.set(0, 1.66, 0);
    sp(head, 0.15, skin, 0, 0, 0);
    if (type === 'warden') {
      bx(head, 0.21, 0.25, 0.06, W3.mat('#ded9cc', { roughness: 0.5 }), 0, -0.01, 0.12);
      sp(head, 0.024, W3.mat('#0a0a0a', { roughness: 0.2 }), -0.05, 0.03, 0.152);
      sp(head, 0.024, W3.mat('#0a0a0a', { roughness: 0.2 }), 0.05, 0.03, 0.152);
      bx(head, 0.07, 0.018, 0.02, W3.mat('#111111', { roughness: 0.5 }), 0, -0.08, 0.152);
      var em = W3.mat('#ffd08a', { emissive: '#ff9a3a', emissiveIntensity: 1.8 });
      bx(armR, 0.1, 0.14, 0.1, em, 0, -0.82, 0.06);
      bx(armR, 0.12, 0.03, 0.12, M.metalD, 0, -0.74, 0.06);
      var L = new T.PointLight(0xff9a4a, 0.8, 5, 2); L.position.set(0.34, 0.85, 0.3); p.add(L);
    } else {
      var eye = type === 'choir' ? W3.mat('#e8e4d2', { emissive: '#c8c2a8', emissiveIntensity: 0.5, roughness: 0.4 }) : W3.mat('#101010', { roughness: 0.3 });
      sp(head, 0.026, eye, -0.055, 0.03, 0.132);
      sp(head, 0.026, eye, 0.055, 0.03, 0.132);
      bx(head, 0.06, 0.03, 0.02, W3.mat('#141010', { roughness: 0.6 }), 0, -0.065, 0.14);
      if (type === 'husk') {
        sp(head, 0.04, skin, -0.06, 0.13, 0.02, 1, 0.6, 1);
        sp(head, 0.03, skin, 0.08, 0.12, 0.0, 1, 0.6, 1);
      }
    }
    p.add(head);
    if (type === 'choir') { armL.rotation.x = -1.25; armR.rotation.x = -1.25; }
    p.userData = { legL: legL, legR: legR, armL: armL, armR: armR, head: head, type: type, sc: def.sc, armBase: type === 'choir' ? -1.25 : 0 };
    p.scale.setScalar(def.sc);
    return p;
  };

  W3.makeWeapon = function (id) {
    var p = new T.Group();
    if (id === 2) {
      var c = cl(p, 0.026, 0.026, 0.9, M.steel, 0, 0, -0.18, 10); c.rotation.x = Math.PI / 2;
      var g = cl(p, 0.032, 0.032, 0.22, W3.mat('#2a2622', { roughness: 1 }), 0, 0, 0.1, 10); g.rotation.x = Math.PI / 2;
      cl(p, 0.036, 0.036, 0.03, M.rust, 0, 0, -0.5, 10).rotation.x = Math.PI / 2;
    } else if (id === 3) {
      bx(p, 0.05, 0.1, 0.16, M.metalD, 0, 0, 0);
      var b = cl(p, 0.024, 0.024, 0.3, M.steel, 0, 0.035, -0.2, 8); b.rotation.x = Math.PI / 2;
      var cy = cl(p, 0.05, 0.05, 0.08, M.steel, 0, 0.035, -0.02, 10); cy.rotation.x = Math.PI / 2;
      var gr = bx(p, 0.055, 0.16, 0.08, M.wood, 0, -0.1, 0.07); gr.rotation.x = 0.35;
      bx(p, 0.012, 0.03, 0.02, M.brass, 0, 0.1, -0.3);
    } else {
      var bl = bx(p, 0.03, 0.014, 0.3, M.steel, 0, 0.015, -0.24); bl.rotation.x = 0.06;
      bx(p, 0.1, 0.028, 0.03, M.brass, 0, 0, -0.07);
      bx(p, 0.042, 0.05, 0.13, M.woodD, 0, 0, 0.04);
    }
    return p;
  };

  /* taller ceilings for the 3D version (2D keeps maps.js values) */
  var CEIL_H = { lobby: 3.6, eastwing: 3.2, greenhouse: 5.0, hydro: 3.4, chapel: 5.6, sublevel: 2.6 };

  /* ---------------- zone ---------------- */
  W3.buildZone = function (zoneId, opts) {
    opts = opts || {};
    var z = A.ZONES[zoneId], W = A.MAP_W, H = A.MAP_H;
    var grid = opts.grid || z.map.map(function (r) { return r.split(''); });
    var taken = opts.taken || {}, flags = opts.flags || {}, ceilH = CEIL_H[zoneId] || z.ceilH;
    var group = new T.Group();
    var handle = { id: zoneId, group: group, grid: grid, ceilH: ceilH, W: W, H: H, doors: {}, items: [], notes: [], props: [], exits: [], lamps: [], fires: [] };
    var x, y, i;

    /* floor */
    var fTex = W3.tex(FLOOR_TEX[z.floorTex] || 'wood', W, H);
    var ft = FLOOR_TEX[z.floorTex] || 'wood';
    var fMat = W3.mat('#ffffff', { map: W3.tex(ft, W, H), normalMap: W3.nrm(ft, W, H), normalScale: W3.nsc(0.75), roughness: 0.84, metalness: 0.05 });
    var floor = new T.Mesh(new T.PlaneGeometry(W, H), fMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(W / 2, 0, H / 2); floor.receiveShadow = true; group.add(floor);
    /* ceiling */
    var cTex = W3.tex('ceil', W * 0.5, H * 0.5);
    var cMat = W3.mat('#ffffff', { map: cTex, normalMap: W3.nrm('ceil', W * 0.5, H * 0.5), normalScale: W3.nsc(0.5), roughness: 0.95, color: '#c4ccc6' });
    var ceil = new T.Mesh(new T.PlaneGeometry(W, H), cMat);
    ceil.rotation.x = Math.PI / 2; ceil.position.set(W / 2, ceilH, H / 2); group.add(ceil);

    /* walls as one instanced mesh */
    var wt = WALL_TEX[z.wall] || 'plaster';
    var wTex = W3.tex(wt, 1, ceilH);
    var wMat = W3.mat('#ffffff', { map: wTex, normalMap: W3.nrm(wt, 1, ceilH), normalScale: W3.nsc(1.0), roughness: 0.88, metalness: 0.04 });
    var cells = [];
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (grid[y][x] === '#') cells.push([x, y]);
    var walls = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), wMat, cells.length);
    var m4 = new T.Matrix4(), q0 = new T.Quaternion(), v3 = new T.Vector3(), s3 = new T.Vector3(1, ceilH, 1);
    for (i = 0; i < cells.length; i++) {
      v3.set(cells[i][0] + 0.5, ceilH / 2, cells[i][1] + 0.5);
      m4.compose(v3, q0, s3); walls.setMatrixAt(i, m4);
    }
    walls.receiveShadow = true; walls.instanceMatrix.needsUpdate = true; group.add(walls);

    /* doors */
    function solid(xx, yy) {
      if (yy < 0 || yy >= H || xx < 0 || xx >= W) return true;
      return grid[yy][xx] === '#';
    }
    function addDoor(tx, ty, ch, alreadyOpen) {
      var cx = tx + 0.5, cz = ty + 0.5;
      var acrossX = solid(tx, ty - 1) && solid(tx, ty + 1);
      var dg = new T.Group(); dg.position.set(cx, 0, cz); if (acrossX) dg.rotation.y = Math.PI / 2;
      var fm = W3.mat('#2f2822', { roughness: 0.8 });
      bx(dg, 0.1, 2.28, 0.26, fm, -0.5, 1.14, 0); bx(dg, 0.1, 2.28, 0.26, fm, 0.5, 1.14, 0);
      bx(dg, 1.12, 0.14, 0.28, fm, 0, 2.3, 0);
      if (ceilH > 2.4) bx(dg, 1.12, ceilH - 2.3, 0.18, wMat, 0, 2.3 + (ceilH - 2.3) / 2, 0);
      var rec = null, key = tx + ',' + ty;
      if (!alreadyOpen) {
        var dm = ch === 'D' ? W3.mat('#4a3122', { roughness: 0.7 }) : ch === 'K' ? W3.mat('#3e4a52', { roughness: 0.45, metalness: 0.55 }) : W3.mat('#353c40', { roughness: 0.5, metalness: 0.6 });
        var trim = ch === 'D' ? W3.mat('#33221a', { roughness: 0.75 }) : W3.mat('#59656c', { roughness: 0.4, metalness: 0.6 });
        var slab = new T.Group();
        bx(slab, 0.9, 2.12, 0.09, dm, 0, 1.06, 0);
        bx(slab, 0.3, 0.62, 0.11, trim, -0.22, 1.5, 0); bx(slab, 0.3, 0.62, 0.11, trim, 0.22, 1.5, 0);
        bx(slab, 0.3, 0.6, 0.11, trim, -0.22, 0.62, 0); bx(slab, 0.3, 0.6, 0.11, trim, 0.22, 0.62, 0);
        sp(slab, 0.045, M.brass, 0.36, 1.02, 0.08);
        if (ch === 'K') {
          bx(slab, 0.6, 0.1, 0.11, M.brass, 0, 1.2, 0);
          bx(dg, 0.09, 0.16, 0.07, M.dark, 0.56, 1.25, 0.1);
          rec = W3.mat('#ff4a3a', { emissive: '#ff4a3a', emissiveIntensity: 1.6 });
          sp(dg, 0.024, rec, 0.56, 1.29, 0.14, 1, 1, 0.5);
        } else if (ch === 'C') {
          bx(dg, 0.17, 0.26, 0.07, M.metalD, 0.56, 1.3, 0.1);
          sp(dg, 0.035, W3.mat('#2aff7a', { emissive: '#2aff7a', emissiveIntensity: 1.2 }), 0.56, 1.37, 0.14, 1.6, 1, 0.4);
        }
        dg.add(slab);
        handle.doors[key] = { ch: ch, slab: slab, group: dg, tx: tx, ty: ty };
      } else if (ch === 'K') {
        rec = W3.mat('#3aff8a', { emissive: '#3aff8a', emissiveIntensity: 1.6 });
        sp(dg, 0.024, rec, 0.56, 1.29, 0.14, 1, 1, 0.5);
      }
      if (rec) { var dmk = { key: key }; handle.doors[key] = handle.doors[key] || { ch: ch, tx: tx, ty: ty, group: dg }; handle.doors[key].readerMat = rec; }
      group.add(dg);
    }
    var rows = z.map;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var ch = rows[y][x];
      if (ch === 'D' || ch === 'K' || ch === 'C') addDoor(x, y, ch, grid[y][x] !== ch);
    }

    /* zone lamps */
    var lcol = LCOL[zoneId] || 0xffd7a0;
    (z.lights || []).forEach(function (L, idx) {
      var ly = Math.max(1.3, ceilH - 0.55);
      /* fixture */
      var fxt = new T.Group(); fxt.position.set(L.x, ceilH, L.y);
      cl(fxt, 0.02, 0.02, 0.3, M.metalD, 0, -0.15, 0, 6);
      cl(fxt, 0.34, 0.14, 0.2, W3.mat('#2a2c2b', { roughness: 0.6, metalness: 0.4, side: T.DoubleSide }), 0, -0.36, 0, 14);
      sp(fxt, 0.09, M.bulb, 0, -0.42, 0, 1, 0.6, 1);
      group.add(fxt);
      var pl = new T.PointLight(lcol, 2.1, 16, 2);
      pl.position.set(L.x, ly - 0.1, L.y); pl.userData.base = 2.1; pl.userData.ph = idx * 1.7;
      group.add(pl); handle.lamps.push(pl);
    });

    /* props */
    (z.props || []).forEach(function (pr, idx) {
      var build = P[pr.type] || P._default;
      if (WALL[pr.type]) {
        var snap = snapWall(grid, pr.x, pr.y);
        if (!snap) return;
        var g = build(pr, { ceilH: ceilH, zoneId: zoneId, powered: !!flags.power });
        g.position.set(snap.x, 0, snap.y); g.rotation.y = Math.PI / 2 - snap.face;
        group.add(g);
        handle.props[idx] = { pr: pr, mesh: g };
        return;
      }
      var face = pr.face !== undefined ? pr.face : faceAway(grid, pr.x, pr.y);
      if (face === null) face = -Math.PI / 2;
      var pg = build(pr, { ceilH: ceilH, zoneId: zoneId, powered: !!flags.power });
      pg.position.set(pr.x, 0, pr.y); pg.rotation.y = Math.PI / 2 - face;
      if (pr.type === 'candle' && taken[zoneId + ':p' + idx]) {
        pg.traverse(function (o) { if (o.userData && o.userData.flame) o.visible = false; });
      }
      group.add(pg);
      handle.props[idx] = { pr: pr, mesh: pg };
    });

    /* items */
    (z.items || []).forEach(function (it, idx) {
      if (taken[zoneId + ':i' + idx]) return;
      var im = makeItem(it.id); im.position.set(it.x, 0.42, it.y);
      var ring = glowRing(ICOL[it.id] || 0xffffff, 0.36, 0.5); ring.position.set(it.x, 0.03, it.y);
      var holder = new T.Group(); holder.add(im); holder.add(ring); group.add(holder);
      handle.items.push({ it: it, i: idx, mesh: im, ring: ring, holder: holder });
    });

    /* notes */
    (z.notes || []).forEach(function (n, idx) {
      var nm = makeNote(); nm.position.set(n.x, 0, n.y); nm.rotation.y = (idx * 1.3 + n.x) % 1.2 - 0.6;
      var ring = glowRing(0xffe0a0, 0.4, 0.28); ring.position.set(n.x, 0.025, n.y);
      group.add(nm); group.add(ring);
      handle.notes.push({ n: n, i: idx, mesh: nm });
    });

    /* exits */
    (z.exits || []).forEach(function (ex) {
      var tx = Math.floor(ex.x), ty = Math.floor(ex.y), dir = null;
      [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(function (d) {
        if (dir) return;
        var nx = tx + d[0], ny = ty + d[1];
        if (nx >= 0 && ny >= 0 && nx < W && ny < H && !wallCell(grid, nx, ny) && grid[ny][nx] !== '#' && grid[ny][nx] !== ')' && (grid[ny][nx] === '.' || grid[ny][nx] === 'X')) dir = d;
      });
      var gm = new T.Mesh(new T.PlaneGeometry(0.9, 1.9), new T.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.2, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
      gm.position.set(ex.x, 0.95, ex.y);
      gm.rotation.y = dir ? Math.atan2(dir[0], dir[1]) : 0;
      group.add(gm);
      var gring = glowRing(0x9fd8ff, 0.55, 0.35); gring.position.set(ex.x, 0.03, ex.y); group.add(gring);
      handle.exits.push({ ex: ex, mesh: gm });
    });

    return handle;
  };

  W3.openDoorVisual = function (handle, tx, ty) {
    var d = handle.doors[tx + ',' + ty];
    if (d && d.slab) d.slab.visible = false;
    if (d && d.readerMat) { d.readerMat.color.set('#3aff8a'); d.readerMat.emissive.set('#3aff8a'); }
  };
})();
