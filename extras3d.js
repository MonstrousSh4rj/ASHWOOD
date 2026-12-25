/* ASHWOOD 3D - story, extra puzzles, physics (cannon.js), journal */
(function () {
  var T = window.THREE, C = window.CANNON, W3 = window.W3, A = window.ASH, A3 = window.A3;
  if (!T || !W3 || !A3 || !C) return;
  var bx = W3.bx, cl = W3.cl, sp = W3.sp, tor = W3.tor, grp = W3.grp, M = W3.M, P = W3.P;
  var $ = function (id) { return document.getElementById(id); };
  var X = window.X3 = {};

  /* ================= story documents (rewards of the new puzzles) ================= */
  var DOCS = {
    plate: {
      title: 'Marsh: Field Notebook', text: "Dr. H. Marsh - private notes\n\nNovember 1994.\n\nThe nightshade crop failed twice before the tunnel was drained. The old scale in the glasshouse still works. Put a crate on the plate and the cache under the floor opens.\n\nIt holds this book, and a box of rounds.\n\nCalm is not a cure. Calm is a door. I open it in my patients and I walk out through the other side.\n\nGideon still follows me down the stair. He thinks he is helping."
    },
    valve: {
      title: 'Marsh: Letter to the Board', text: "To the Board of Ashwood Sanitarium,\n\nYou ask why the baths must stay full.\n\nWater carries what I take out. The ponds behind the mill are full of it. The frogs are quiet. The birds leave.\n\nOrderly Pike hid this letter behind the pipes in the drain room. Turn the valves as he wrote: yellow, then red, then blue. If the order is wrong the lines lock again.\n\nOne Calm injector was left in the pipe box. I have no more use for it.\n\n- H. Marsh"
    },
    bell: {
      title: 'Nora\'s Recorder', text: "You press PLAY. Nora's voice is thin but steady.\n\n'Day forty. They took my name and gave me a number. They took my coat. I still have my song.'\n\n'If you hear this, Ell, you rang the bells the way I taught you. Ash, then Sleep, then Water. The old choir master kept my recorder inside the yellow bell frame.'\n\n'Three things make a witness: the tapes, the files, and a living voice. Wren is the living voice. I am only the song.'\n\n'Do not take the Calm. Do not become quiet like me.'\n\nThe tape clicks off."
    }
  };

  /* ================= zones, puzzle positions, loose physics props ================= */
  var CFG = {
    greenhouse: {
      puzzle: 'plate', plate: [11, 8],
      crates: [[9, 5], [13, 7], [7, 11]],
      loose: [['can', 10, 7], ['bottle', 12, 9], ['can', 4, 10], ['book', 13, 11]],
      clue: { x: 14.5, y: 11.55, title: 'Grower\'s Slip', text: "The old iron plate by the grow tables is a scale.\n\nPut a crate on it and the cache under the floor opens. Dr. Marsh hid his field notebook there.\n\nOne crate is enough. It must sit still on the plate." }
    },
    hydro: {
      puzzle: 'valve',
      valves: [
        { x: 12.5, y: 17.5, name: 'red', col: '#b23a2e' },
        { x: 14.5, y: 17.5, name: 'blue', col: '#2e5fa8' },
        { x: 16.5, y: 17.5, name: 'yellow', col: '#c9a227' }
      ],
      order: [2, 0, 1], /* yellow, red, blue */
      crates: [[5, 11], [13, 13]],
      loose: [['can', 11, 12], ['bottle', 14, 14], ['book', 21, 13]],
      clue: { x: 9.5, y: 18.55, title: 'Plumber\'s Tag', text: "Three valves by the drain room.\n\nTurn them in this order or the lines lock again:\n\n  1. yellow\n  2. red\n  3. blue\n\nPike wrote it on a tag so the new boys would not flood the ward." }
    },
    chapel: {
      puzzle: 'bell',
      bells: [
        { x: 17.5, y: 7.5, name: 'red', col: '#b23a2e' },
        { x: 13.5, y: 7.5, name: 'blue', col: '#2e5fa8' },
        { x: 15.5, y: 7.5, name: 'yellow', col: '#c9a227' }
      ],
      order: [0, 2, 1], /* red (Ash), yellow (Sleep), blue (Water) */
      crates: [[10, 16]],
      loose: [['can', 13, 12], ['bottle', 17, 12], ['book', 18, 14]],
      clue: { x: 15.5, y: 9.45, title: 'Choir Master\'s Slip', text: "Ring the three bells, not for service, but for the ones who cannot sleep.\n\nAsh first. Red.\nSleep second. Yellow.\nWater last. Blue.\n\nRing a wrong bell and the song starts again." }
    },
    lobby: { crates: [[12, 5], [16, 5]], loose: [['can', 10, 9], ['book', 17, 9], ['bottle', 12, 11]] },
    eastwing: { crates: [[14, 10], [26, 6]], loose: [['can', 15, 9], ['book', 16, 10], ['bottle', 25, 10]] },
    sublevel: { crates: [[10, 11], [17, 12]], loose: [['can', 14, 11], ['bottle', 18, 11], ['book', 12, 13]] }
  };
  X.CFG = CFG;

  var CENTER = new C.Vec3(0, 0, 0);
  var STORY_LINES = [
    ['start', 'Ell Rowan came to Ashwood to find her sister Nora.'],
    ['power', 'Power is back. The boiler under the chapel starts to count.'],
    ['plate', 'The grower\'s cache is open. Marsh kept a field notebook.'],
    ['valve', 'The baths drain. A letter to the board was hidden in the pipe box.'],
    ['bell', 'The bells rang in the right order. Nora\'s recorder was in the yellow frame.'],
    ['silence', 'Three candles out. The Choir sleeps and the stair to Sublevel 4 is open.'],
    ['sublevel', 'Sublevel 4. Nora, Wren, the files, and the furnace.']
  ];

  /* ================= new prop builders ================= */
  P.weightplate = function () {
    var p = grp();
    bx(p, 1.04, 0.05, 1.04, M.metalD, 0, 0.025, 0);
    for (var i = 0; i < 4; i++) {
      bx(p, 0.1, 0.012, 0.16, W3.mat('#c9a227', { roughness: 0.6, metalness: 0.3 }), -0.42 + i * 0.28, 0.056, 0.45).rotation.y = 0.5;
      bx(p, 0.1, 0.012, 0.16, W3.mat('#c9a227', { roughness: 0.6, metalness: 0.3 }), -0.42 + i * 0.28, 0.056, -0.45).rotation.y = 0.5;
    }
    var top = grp(0, 0.055, 0); p.add(top);
    bx(top, 0.8, 0.07, 0.8, W3.mat('#5d5a52', { roughness: 0.55, metalness: 0.55 }), 0, 0.035, 0);
    var lamp = sp(top, 0.05, W3.mat('#ff4a3a', { emissive: '#ff4a3a', emissiveIntensity: 1.4, roughness: 0.4 }), 0, 0.08, -0.32, 1, 0.6, 1);
    bx(top, 0.52, 0.012, 0.07, M.brass, 0, 0.078, 0);
    p.userData.top = top; p.userData.lamp = lamp;
    return p;
  };
  P.valve = function (pr) {
    var p = grp();
    var col = (pr && pr.col) || '#b23a2e';
    bx(p, 0.46, 0.06, 0.46, M.metalD, 0, 0.03, 0);
    cl(p, 0.12, 0.17, 0.56, M.rustL, 0, 0.31, 0, 10);
    cl(p, 0.06, 0.08, 0.14, M.rust, 0, 0.64, 0, 8);
    cl(p, 0.14, 0.14, 0.04, M.metalD, 0, 0.56, 0, 12);
    var wheel = grp(0, 0.7, 0); p.add(wheel);
    tor(wheel, 0.17, 0.028, W3.mat(col, { roughness: 0.45, metalness: 0.35 }), 0, 0, 0, Math.PI / 2, 0);
    bx(wheel, 0.34, 0.026, 0.026, M.brass, 0, 0, 0);
    bx(wheel, 0.026, 0.026, 0.34, M.brass, 0, 0, 0);
    sp(wheel, 0.045, W3.mat(col, { roughness: 0.4 }), 0, 0.04, 0, 1, 0.6, 1);
    p.userData.wheel = wheel;
    return p;
  };
  P.bell = function (pr) {
    var p = grp();
    var col = (pr && pr.col) || '#b23a2e';
    bx(p, 0.09, 0.07, 0.46, M.woodD, -0.3, 0.035, 0);
    bx(p, 0.09, 0.07, 0.46, M.woodD, 0.3, 0.035, 0);
    bx(p, 0.07, 1.42, 0.07, M.woodD, -0.3, 0.75, 0);
    bx(p, 0.07, 1.42, 0.07, M.woodD, 0.3, 0.75, 0);
    bx(p, 0.76, 0.09, 0.1, M.woodD, 0, 1.47, 0);
    bx(p, 0.76, 0.05, 0.14, M.brass, 0, 1.52, 0);
    sp(p, 0.075, W3.mat(col, { roughness: 0.4, emissive: col, emissiveIntensity: 0.45 }), 0, 1.52, 0.075, 1, 1, 0.35);
    var sw = grp(0, 1.45, 0); p.add(sw);
    cl(sw, 0.03, 0.03, 0.16, M.steel, 0, -0.08, 0, 8);
    cl(sw, 0.09, 0.17, 0.27, M.brass, 0, -0.29, 0, 12);
    cl(sw, 0.18, 0.18, 0.03, M.brass, 0, -0.42, 0, 12);
    sp(sw, 0.05, M.metalD, 0, -0.45, 0);
    p.userData.bell = sw;
    return p;
  };
  P.paper = function () {
    var p = grp();
    bx(p, 0.3, 0.012, 0.4, W3.mat('#d6cdb0', { roughness: 0.95, emissive: '#5a5038', emissiveIntensity: 0.5 }), 0, 0.04, 0).rotation.y = 0.3;
    bx(p, 0.28, 0.01, 0.38, W3.mat('#c8bfa2', { roughness: 0.95, emissive: '#5a5038', emissiveIntensity: 0.45 }), 0.02, 0.05, 0.01).rotation.y = -0.2;
    return p;
  };

  /* ================= physics props (visuals) ================= */
  var crateMat = W3.mat('#8a6a44', { roughness: 0.85 });
  var crateMatD = W3.mat('#5a4228', { roughness: 0.9 });
  function crateMesh() {
    var p = grp();
    bx(p, 0.58, 0.58, 0.58, crateMat, 0, 0, 0);
    [[-0.26, 0.26], [0.26, -0.26]].forEach(function (s) {
      bx(p, 0.04, 0.6, 0.6, crateMatD, s[0], 0, 0);
      bx(p, 0.6, 0.6, 0.04, crateMatD, 0, 0, s[1]);
    });
    bx(p, 0.6, 0.05, 0.6, crateMatD, 0, 0.265, 0);
    bx(p, 0.6, 0.05, 0.6, crateMatD, 0, -0.265, 0);
    return p;
  }
  function looseMesh(type) {
    var p = grp();
    if (type === 'can') {
      cl(p, 0.06, 0.06, 0.16, M.steel, 0, 0, 0, 10);
      cl(p, 0.062, 0.062, 0.03, W3.mat('#9a3a2e', { roughness: 0.6 }), 0, 0.01, 0, 10);
    } else if (type === 'bottle') {
      cl(p, 0.052, 0.058, 0.2, W3.mat('#2e5a3a', { roughness: 0.18, metalness: 0.2, emissive: '#0f2a18', emissiveIntensity: 0.4 }), 0, -0.04, 0, 10);
      cl(p, 0.022, 0.045, 0.08, W3.mat('#2e5a3a', { roughness: 0.18, metalness: 0.2 }), 0, 0.1, 0, 8);
      cl(p, 0.026, 0.026, 0.025, M.brass, 0, 0.15, 0, 8);
      bx(p, 0.1, 0.07, 0.012, M.paper, 0, -0.03, 0.056);
    } else {
      bx(p, 0.3, 0.06, 0.22, W3.mat('#4a5a72', { roughness: 0.9 }), 0, 0, 0);
      bx(p, 0.29, 0.064, 0.04, M.paper, 0, 0.0, 0.06);
    }
    return p;
  }

  /* ================= runtime state ================= */
  var world = null, dyn = [], Z = null;
  function ensurePz(G) {
    if (!G.pz) G.pz = { solved: {}, valveTry: [], bellTry: [], plateT: 0, story: [], storyKeys: {}, docTitles: {}, prev: null, atk: false };
    return G.pz;
  }
  function beat(G, key) {
    if (G.pz.storyKeys[key]) return;
    G.pz.storyKeys[key] = 1;
    for (var i = 0; i < STORY_LINES.length; i++) if (STORY_LINES[i][0] === key) { G.pz.story.push(STORY_LINES[i][1]); break; }
  }
  function msg(t) { A3.msg(t); }

  /* ================= zone build ================= */
  A3.onZoneBuilt = function (id) {
    var G = A3.state(); ensurePz(G);
    var hl = A3.handle, cfg = CFG[id] || {};
    Z = { id: id, hl: hl, cfg: cfg, plate: null, valves: [], bells: [], clues: [] };
    /* puzzle props + clue notes */
    if (cfg.puzzle === 'plate' && cfg.plate) {
      var mesh = P.weightplate();
      mesh.position.set(cfg.plate[0] + 0.5, 0, cfg.plate[1] + 0.5);
      hl.group.add(mesh);
      Z.plate = { mesh: mesh, x: cfg.plate[0] + 0.5, y: cfg.plate[1] + 0.5 };
      if (G.pz.solved.plate) { mesh.userData.top.position.y = 0; mesh.userData.lamp.material.color.set('#3aff8a'); mesh.userData.lamp.material.emissive.set('#3aff8a'); }
    }
    (cfg.valves || []).forEach(function (v, i) {
      var m = P.valve(v); m.position.set(v.x, 0, v.y); hl.group.add(m);
      if (G.pz.solved.valve) m.userData.wheel.rotation.y = 2.2 + i;
      Z.valves.push({ mesh: m, x: v.x, y: v.y, name: v.name, i: i });
    });
    (cfg.bells || []).forEach(function (b, i) {
      var m = P.bell(b); m.position.set(b.x, 0, b.y); hl.group.add(m);
      Z.bells.push({ mesh: m, x: b.x, y: b.y, name: b.name, i: i });
    });
    if (cfg.clue) {
      var cm = P.paper(); cm.position.set(cfg.clue.x, 0, cfg.clue.y); cm.rotation.y = 0.4;
      hl.group.add(cm);
      var cring = new T.Mesh(new T.RingGeometry(0.22, 0.32, 20), new T.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: 0.25, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
      cring.rotation.x = -Math.PI / 2; cring.position.set(cfg.clue.x, 0.03, cfg.clue.y); hl.group.add(cring);
      Z.clues.push({ x: cfg.clue.x, y: cfg.clue.y, title: cfg.clue.title, text: cfg.clue.text, zone: id });
    }
    /* physics world */
    buildPhysics(id, G, hl);
    /* story beats */
    beat(G, 'start');
    if (id === 'sublevel') beat(G, 'sublevel');
  };

  function buildPhysics(id, G, hl) {
    world = new C.World();
    world.gravity.set(0, -9.82, 0);
    world.broadphase = new C.SAPBroadphase(world);
    world.solver.iterations = 10;
    world.defaultContactMaterial.friction = 0.15;
    world.defaultContactMaterial.restitution = 0.05;
    world.allowSleep = true;
    dyn = [];
    var z = A.ZONES[id], grid = G.grid, ceilH = hl.ceilH, x, y;
    /* ground */
    var ground = new C.Body({ mass: 0 });
    ground.addShape(new C.Plane());
    ground.quaternion.setFromAxisAngle(new C.Vec3(1, 0, 0), -Math.PI / 2);
    world.addBody(ground);
    /* walls and closed doors */
    Z.doorBodies = [];
    for (y = 0; y < grid.length; y++) for (x = 0; x < grid[y].length; x++) {
      var ch = grid[y][x];
      if (ch === '.' || ch === 'X') continue;
      var b = new C.Body({ mass: 0 });
      b.addShape(new C.Box(new C.Vec3(0.5, ceilH / 2, 0.5)));
      b.position.set(x + 0.5, ceilH / 2, y + 0.5);
      world.addBody(b);
      if (ch === 'D' || ch === 'K' || ch === 'C') Z.doorBodies.push({ body: b, tx: x, ty: y });
    }
    /* solid props block crates */
    (z.props || []).forEach(function (pr) {
      var r = W3.PROP_R[pr.type];
      if (!r) return;
      var b = new C.Body({ mass: 0 });
      b.addShape(new C.Box(new C.Vec3(r * 0.8, 0.6, r * 0.8)));
      b.position.set(pr.x, 0.6, pr.y);
      world.addBody(b);
    });
    /* crates */
    var cfg = CFG[id] || {};
    (cfg.crates || []).forEach(function (c, i) {
      var px = c[0] + 0.5, py = c[1] + 0.5;
      var body = new C.Body({ mass: 3, linearDamping: 0.35, angularDamping: 0.6 });
      body.addShape(new C.Box(new C.Vec3(0.29, 0.29, 0.29)));
      body.position.set(px, 0.31, py);
      body.allowSleep = true; body.sleepSpeedLimit = 0.12; body.sleepTimeLimit = 0.8;
      world.addBody(body);
      var mesh = crateMesh(); mesh.position.set(px, 0.31, py); hl.group.add(mesh);
      dyn.push({ body: body, mesh: mesh, kind: 'crate', i: i, r: 0.42 });
    });
    /* loose items (cans, bottles, books) */
    (cfg.loose || []).forEach(function (l, i) {
      var type = l[0], px = l[1] + 0.5, py = l[2] + 0.5;
      var he = type === 'book' ? [0.15, 0.035, 0.11] : (type === 'bottle' ? [0.055, 0.14, 0.055] : [0.07, 0.08, 0.07]);
      var mass = type === 'book' ? 0.6 : (type === 'bottle' ? 0.35 : 0.2);
      var body = new C.Body({ mass: mass, linearDamping: 0.25, angularDamping: 0.45 });
      body.addShape(new C.Box(new C.Vec3(he[0], he[1], he[2])));
      body.position.set(px, he[1] + 0.01, py);
      world.addBody(body);
      var mesh = looseMesh(type); mesh.position.set(px, he[1] + 0.01, py); hl.group.add(mesh);
      dyn.push({ body: body, mesh: mesh, kind: type, i: i, r: 0.16 });
    });
  }

  /* ================= targets (valves, bells, clue notes) ================= */
  var baseTargets = A3.targets;
  A3.targets = function () {
    var res = baseTargets();
    var G = A3.state();
    if (!G || G.mode !== 'play' || !Z) return res;
    var p = G.player, dx = Math.cos(p.ang), dz = Math.sin(p.ang), best = res, bd = res ? res.d : 1e9;
    function face(x, y, r) {
      var vx = x - p.x, vz = y - p.y, d = Math.sqrt(vx * vx + vz * vz);
      if (d > r) return false;
      if (d < 0.5) return true;
      return (vx * dx + vz * dz) / d > 0.2;
    }
    function add(x, y, label, act) {
      var d = Math.sqrt((x - p.x) * (x - p.x) + (y - p.y) * (y - p.y));
      if (d < bd) { bd = d; best = { d: d, label: label, act: act }; }
    }
    Z.clues.forEach(function (c) {
      if (face(c.x, c.y, 2.1)) add(c.x, c.y, 'Read note', function () { A3.openNote({ title: c.title, text: c.text }, c.zone + ':clue'); });
    });
    Z.valves.forEach(function (v) {
      if (!face(v.x, v.y, 2.1)) return;
      if (G.pz.solved.valve) { add(v.x, v.y, 'The valve is open', function () { msg('The pipe is empty now.'); }); return; }
      add(v.x, v.y, 'Turn the ' + v.name + ' valve', function () { turnValve(v.i, G); });
    });
    Z.bells.forEach(function (b) {
      if (!face(b.x, b.y, 2.1)) return;
      if (G.pz.solved.bell) { add(b.x, b.y, 'The bell is quiet', function () { msg('The Choir is still.'); }); return; }
      add(b.x, b.y, 'Ring the ' + b.name + ' bell', function () { ringBell(b.i, G); });
    });
    return best;
  };

  function turnValve(i, G) {
    var cfg = Z.cfg, expect = cfg.order[G.pz.valveTry.length];
    var v = Z.valves[i];
    v.mesh.userData.wheel.rotation.y += 1.4;
    if (window.S3) S3.valve(v.name, i === expect);
    if (i === expect) {
      G.pz.valveTry.push(i);
      msg('The ' + v.name + ' valve turns. Water moves in the pipe.');
      if (G.pz.valveTry.length === cfg.order.length) solve('valve', G);
    } else {
      G.pz.valveTry = (i === cfg.order[0]) ? [i] : [];
      msg('The lines lock. The valves reset.');
    }
  }
  function ringBell(i, G) {
    var cfg = Z.cfg, expect = cfg.order[G.pz.bellTry.length];
    var b = Z.bells[i];
    b.mesh.userData.bell.rotation.x = 0.6;
    b.t = 0.6;
    if (window.S3) S3.bell(b.name, i === expect);
    if (i === expect) {
      G.pz.bellTry.push(i);
      msg('The ' + b.name + ' bell rings out.');
      if (G.pz.bellTry.length === cfg.order.length) solve('bell', G);
    } else {
      G.pz.bellTry = (i === cfg.order[0]) ? [i] : [];
      msg('A wrong note. The bells go quiet.');
    }
  }
  function solve(key, G) {
    if (G.pz.solved[key]) return;
    G.pz.solved[key] = 1;
    beat(G, key);
    if (window.S3) S3.solved();
    if (key === 'valve') { G.calm++; msg('The baths drain. Something was hidden in the pipe box.'); }
    else if (key === 'plate') { G.player.reserve = Math.min(24, G.player.reserve + 6); msg('The plate sinks. The cache opens.'); }
    else if (key === 'bell') { G.pz.recorder = true; msg('The bells ring clean. The yellow frame is open.'); }
    A3.openNote(DOCS[key], G.zoneId + ':doc:' + key);
  }

  /* ================= physics step ================= */
  A3.stepExtras = function (dt) {
    var G = A3.state(); if (!G || !world || !Z) return;
    ensurePz(G);
    var p = G.player;
    /* story beats from flags */
    if (G.flags.power) beat(G, 'power');
    if (G.flags.silence) beat(G, 'silence');
    /* player push */
    if (G.mode === 'play') {
      var vx = 0, vz = 0;
      if (G.pz.prev) { vx = (p.x - G.pz.prev.x) / Math.max(0.001, dt); vz = (p.y - G.pz.prev.y) / Math.max(0.001, dt); }
      var spd = Math.min(3.5, Math.sqrt(vx * vx + vz * vz));
      dyn.forEach(function (d) {
        var b = d.body, dx = b.position.x - p.x, dz = b.position.z - p.y, dd = Math.sqrt(dx * dx + dz * dz);
        if (dd > 0.72 || b.position.y > 1.5) return;
        var nx = dd > 0.001 ? dx / dd : Math.cos(p.ang), nz = dd > 0.001 ? dz / dd : Math.sin(p.ang);
        var cur = b.velocity.x * nx + b.velocity.z * nz;
        var want = Math.min(0.9, 0.55 + spd * 0.12);
        if (cur < want) {
          var dv = Math.min(want - cur, 0.5);
          b.wakeUp();
          b.applyImpulse(new C.Vec3(nx * b.mass * dv, 0, nz * b.mass * dv), new C.Vec3(b.position.x, b.position.y, b.position.z));
        }
      });
      /* weapon knock: hit loose things in front when you swing */
      if (G.atkT > 0.7 && !G.pz.atk) {
        G.pz.atk = true;
        var fx = Math.cos(p.ang), fz = Math.sin(p.ang);
        dyn.forEach(function (d) {
          var b = d.body, dx = b.position.x - p.x, dz = b.position.z - p.y, dd = Math.sqrt(dx * dx + dz * dz);
          if (dd > 2.0 || b.position.y > 1.5) return;
          if ((dx * fx + dz * fz) / (dd || 1) < 0.35) return;
          b.wakeUp();
          var imp = b.mass * (d.kind === 'crate' ? 1.6 : 4.2);
          b.applyImpulse(new C.Vec3(fx * imp, imp * 0.35, fz * imp), CENTER);
        });
      }
      if (G.atkT <= 0) G.pz.atk = false;
    }
    /* open doors stop blocking physics */
    if (Z.doorBodies) Z.doorBodies.forEach(function (db) {
      var ch = G.grid[db.ty] && G.grid[db.ty][db.tx];
      var open = ch === '.' || ch === 'X';
      if (open && world.bodies.indexOf(db.body) >= 0) world.removeBody(db.body);
    });
    world.step(1 / 60, Math.min(0.05, dt), 3);
    dyn.forEach(function (d) {
      d.mesh.position.copy(d.body.position);
      d.mesh.quaternion.copy(d.body.quaternion);
    });
    /* weight plate */
    if (Z.plate && !G.pz.solved.plate) {
      var pressed = false;
      dyn.forEach(function (d) {
        if (d.kind !== 'crate') return;
        var b = d.body;
        if (Math.abs(b.position.x - Z.plate.x) < 0.42 && Math.abs(b.position.z - Z.plate.y) < 0.42 && b.position.y < 0.6) pressed = true;
      });
      G.pz.plateT = pressed ? G.pz.plateT + dt : Math.max(0, G.pz.plateT - dt * 2);
      Z.plate.mesh.userData.top.position.y = 0.055 - 0.035 * Math.min(1, G.pz.plateT / 0.5);
      if (G.pz.plateT >= 0.5 && G.mode === 'play') {
        Z.plate.mesh.userData.lamp.material.color.set('#3aff8a');
        Z.plate.mesh.userData.lamp.material.emissive.set('#3aff8a');
        if (window.S3) S3.plate();
        solve('plate', G);
      }
    }
    /* bell swing decay */
    Z.bells.forEach(function (b) {
      if (b.t > 0) { b.t -= dt; b.mesh.userData.bell.rotation.x = Math.sin(b.t * 22) * b.t * 0.9; }
    });
    G.pz.prev = { x: p.x, y: p.y };
  };

  /* crates are solid: the player and enemies cannot walk through them */
  var baseBlocked = A3.blocked;
  A3.blocked = function (x, y, r) {
    if (baseBlocked(x, y, r)) return true;
    var rr = r === undefined ? 0.22 : r;
    for (var i = 0; i < dyn.length; i++) {
      var d = dyn[i]; if (d.kind !== 'crate') continue;
      var b = d.body; if (b.position.y > 1.4) continue;
      if (Math.abs(x - b.position.x) < 0.3 + rr && Math.abs(y - b.position.z) < 0.3 + rr) return true;
    }
    return false;
  };

  /* ================= journal ================= */
  var baseOpenNote = A3.openNote;
  A3.openNote = function (n, key) {
    var G = A3.state(); ensurePz(G);
    if (key) G.pz.docTitles[key] = n.title;
    return baseOpenNote(n, key);
  };
  function docList(G) {
    var out = [], seen = {};
    Object.keys(G.pz.docTitles).forEach(function (k) {
      var t = G.pz.docTitles[k];
      if (seen[t]) return; seen[t] = 1; out.push(t);
    });
    return out;
  }
  A3.openJournal = function () {
    var G = A3.state(); if (!G || G.mode !== 'play') return;
    ensurePz(G);
    G.mode = 'journal';
    var docs = docList(G);
    var html = '';
    html += '<div class="jsec">TASK</div><div class="jbody">' + esc(A3.objectiveText()) + '</div>';
    html += '<div class="jsec">STORY SO FAR</div><div class="jbody">' + (G.pz.story.length ? G.pz.story.map(function (s) { return '&middot; ' + esc(s); }).join('<br>') : '&middot; No story yet.') + '</div>';
    html += '<div class="jsec">DOCUMENTS READ (' + docs.length + ')</div><div class="jbody">' + (docs.length ? docs.map(function (s) { return '&middot; ' + esc(s); }).join('<br>') : '&middot; No documents yet.') + '</div>';
    var clues = [];
    Object.keys(CFG).forEach(function (zid) { if (CFG[zid].clue && G.pz.docTitles[zid + ':clue']) clues.push(CFG[zid].clue.title); });
    html += '<div class="jsec">PUZZLES SOLVED</div><div class="jbody">' +
      ['plate', 'valve', 'bell'].map(function (k) { return (G.pz.solved[k] ? '[x] ' : '[ ] ') + ({ plate: 'Glasshouse scale plate', valve: 'Drain room valves', bell: 'Chapel bells' })[k]; }).join('<br>') + '</div>';
    $('journalText').innerHTML = html;
    A3.showScreen('screen-journal', true);
    if (A3.unlock) A3.unlock();
  };
  A3.closeJournal = function () {
    var G = A3.state(); if (!G || G.mode !== 'journal') return;
    G.mode = 'play'; A3.showScreen('screen-journal', false);
    if (A3.lock) A3.lock();
  };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* ================= objective hints ================= */
  var baseObjective = A3.objectiveText;
  A3.objectiveText = function () {
    var G = A3.state(), s = baseObjective();
    if (!G) return s;
    ensurePz(G);
    if (G.zoneId === 'greenhouse' && !G.pz.solved.plate && G.flags.code) s += ' The old iron scale takes a crate.';
    else if (G.zoneId === 'hydro' && !G.pz.solved.valve && G.flags.power) s += ' Three valves wait by the drain room.';
    else if (G.zoneId === 'chapel' && !G.pz.solved.bell && G.flags.silence) s += ' Three bells stand before the altar.';
    return s;
  };

  /* ================= test helpers ================= */
  A3.pz = {
    cratePos: function (i) { var d = dyn.filter(function (x) { return x.kind === 'crate'; })[i]; return d ? [d.body.position.x, d.body.position.y, d.body.position.z] : null; },
    crateTo: function (i, x, z) {
      var d = dyn.filter(function (x) { return x.kind === 'crate'; })[i]; if (!d) return false;
      d.body.position.set(x, 0.31, z); d.body.velocity.set(0, 0, 0); d.body.angularVelocity.set(0, 0, 0); d.body.quaternion.set(0, 0, 0, 1); d.body.wakeUp();
      d.mesh.position.copy(d.body.position); return true;
    },
    plate: function () { return Z && Z.plate ? [Z.plate.x, Z.plate.y] : null; },
    valves: function () { return Z ? Z.valves.map(function (v) { return [v.x, v.y, v.name]; }) : []; },
    bells: function () { return Z ? Z.bells.map(function (b) { return [b.x, b.y, b.name]; }) : []; },
    looseCount: function () { return dyn.filter(function (x) { return x.kind !== 'crate'; }).length; },
    bodyCount: function () { return dyn.length; },
    solved: function (k) { var G = A3.state(); return !!(G && G.pz && G.pz.solved[k]); }
  };
})();
