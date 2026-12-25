/* ASHWOOD 3D - renderer, input, enemies, HUD, main loop */
(function () {
  var T = window.THREE, A = window.ASH, W3 = window.W3, A3 = window.A3;
  var $ = function (id) { return document.getElementById(id); };
  var clamp = A3.clamp;
  var renderer, scene, camera, hemi, torch, torchTarget, wHolder, cv, hl = null;
  var wpn = {}, keys = {}, lastT = 0, fovCur = 72;
  var WDEF = {
    1: { name: 'KNIFE', kind: 'melee', dmg: 38, range: 1.5 },
    2: { name: 'PIPE', kind: 'melee', dmg: 62, range: 2.1 },
    3: { name: 'REVOLVER', kind: 'gun', dmg: 40, range: 18 }
  };
  function owned() { var p = A3.state().player, a = [1]; if (p.hasPipe) a.push(2); if (p.hasRevolver) a.push(3); return a; }

  /* ---------------- glTF models ---------------- */
  var MODELS = A3.models = { ready: false, error: null, bed: null, chair: null, remy: null, enemies: 0, props: 0 };
  var MB = 'assets/models/';
  var REMY_SCALE = 0.48, REMY_Y = -0.12; /* remy is about 3.7 units tall and feet sit at 0.25 */
  function loadModels() {
    if (MODELS.started) return; MODELS.started = true;
    var L = W3.loadModel;
    function fail(e) { MODELS.error = String(e && e.message || e); }
    L(MB + 'hospital-bed.glb').then(function (r) { MODELS.bed = r; dress(); }, fail);
    L(MB + 'old-rusty-wheelchair.glb').then(function (r) { MODELS.chair = r; dress(); }, fail);
    Promise.all([L(MB + 'remy-idle.glb'), L(MB + 'remy-walk.glb'), L(MB + 'remy-run.glb'), L(MB + 'remy-punch.glb')]).then(function (rs) {
      MODELS.remy = { root: rs[0].root, clips: { idle: rs[0].clips[0], walk: rs[1].clips[0], run: rs[2].clips[0], punch: rs[3].clips[0] } };
      MODELS.ready = true;
      dress();
    }, fail);
  }
  /* copy of a skinned model with its own skeleton (three.js SkeletonUtils, small version) */
  function cloneSkinned(src) {
    var map = new Map();
    src.traverse(function (o) {
      if (o.isSkinnedMesh) {
        var m = new T.SkinnedMesh(o.geometry, o.material);
        m.name = o.name; m.bindMode = o.bindMode; m.bindMatrix.copy(o.bindMatrix); m.bindMatrixInverse.copy(o.bindMatrixInverse);
        m.frustumCulled = false;
        map.set(o, m);
      } else map.set(o, o.clone(false));
    });
    src.traverse(function (o) {
      if (o === src) return;
      var p = map.get(o.parent); if (p) p.add(map.get(o));
      var n = map.get(o); n.position.copy(o.position); n.quaternion.copy(o.quaternion); n.scale.copy(o.scale);
    });
    src.traverse(function (o) {
      if (!o.isSkinnedMesh) return;
      var bones = o.skeleton.bones.map(function (b) { return map.get(b) || b; });
      map.get(o).bind(new T.Skeleton(bones, o.skeleton.boneInverses), o.bindMatrix);
    });
    return map.get(src);
  }
  /* ---------------- patient looks: tinted, dirtied textures per enemy type ---------------- */
  var LOOK = {
    husk:   { skin: '#8c9a84', cloth: '#8a8468', shoe: '#3a3328', hair: '#463624', eye: '#0c100a', eyeGlow: 0, desat: 0.92, dirt: 0.62, blood: 0, stain: 'rot', liftC: 0, liftS: 0, liftH: 0, seed: 11 },
    choir:  { skin: '#deded4', cloth: '#e8e6d6', shoe: '#c4c0b2', hair: '#d6d4c8', eye: '#eef2e0', eyeGlow: 0.6, desat: 0.95, dirt: 0.42, blood: 0.42, stain: 'wet', liftC: 0.44, liftS: 0.28, liftH: 0.3, seed: 23 },
    warden: { skin: '#8e9194', cloth: '#33373f', shoe: '#1c1c20', hair: '#2a2c30', eye: '#221818', eyeGlow: 0, desat: 0.92, dirt: 0.46, blood: 0.95, stain: 'blood', liftC: 0, liftS: 0, liftH: 0, seed: 37 }
  };
  var matCache = {}, texCache = {};
  function patientTex(orig, col, o) {
    var key = orig.uuid + '|' + col + '|' + o.seed + '|' + o.dirt + '|' + o.blood + '|' + (o.lift || 0);
    if (texCache[key]) return texCache[key];
    var w = 512, h = 512, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var x = cv.getContext('2d'); x.drawImage(orig.image, 0, 0, w, h);
    var id = x.getImageData(0, 0, w, h), d = id.data;
    var cr = parseInt(col.slice(1, 3), 16) / 255, cg = parseInt(col.slice(3, 5), 16) / 255, cb = parseInt(col.slice(5, 7), 16) / 255;
    var r = W3.rnd(o.seed), G1 = 14, G2 = 56, i, k;
    var b1 = new Float32Array(G1 * G1), b2 = new Float32Array(G2 * G2);
    for (i = 0; i < b1.length; i++) b1[i] = r();
    for (i = 0; i < b2.length; i++) b2[i] = r();
    function smp(b, g, u, v) {
      var fx = u * g, fy = v * g, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
      var x0 = ((ix % g) + g) % g, x1 = (x0 + 1) % g, y0 = ((iy % g) + g) % g, y1 = (y0 + 1) % g;
      var a = b[y0 * g + x0], bb = b[y0 * g + x1], c2 = b[y1 * g + x0], dd = b[y1 * g + x1];
      return (a * (1 - tx) + bb * tx) * (1 - ty) + (c2 * (1 - tx) + dd * tx) * ty;
    }
    var blobs = [], nb = Math.round(o.blood * 5);
    for (i = 0; i < nb; i++) blobs.push([r(), r(), 0.05 + r() * 0.11, 0.5 + r() * 0.5]);
    var stainCol = o.stain === 'rot' ? [34, 30, 14] : (o.stain === 'blood' ? [78, 12, 10] : [96, 100, 96]);
    for (var p = 0; p < d.length; p += 4) {
      k = p >> 2;
      var u = (k % w) / w, v = ((k / w) | 0) / h;
      var R = d[p], Gc = d[p + 1], B = d[p + 2], lum = 0.3 * R + 0.59 * Gc + 0.11 * B;
      R = R * (1 - o.desat) + lum * o.desat;
      Gc = Gc * (1 - o.desat) + lum * o.desat;
      B = B * (1 - o.desat) + lum * o.desat;
      if (o.lift) { R += (255 - R) * o.lift; Gc += (255 - Gc) * o.lift; B += (255 - B) * o.lift; }
      R *= cr; Gc *= cg; B *= cb;
      /* blotchy grime, darker toward the stain colour */
      var n = smp(b1, G1, u, v) * 0.6 + smp(b2, G2, u, v) * 0.4;
      var dirt = Math.max(0, n - 0.42) * 2.4; if (dirt > 1) dirt = 1;
      dirt *= o.dirt;
      R += (stainCol[0] * 0.55 - R) * dirt; Gc += (stainCol[1] * 0.55 - Gc) * dirt; B += (stainCol[2] * 0.55 - B) * dirt;
      /* fine speckles and dark dirt in the folds */
      var hs = Math.sin(k * 12.9898 + o.seed * 78.233) * 43758.5453; hs -= Math.floor(hs);
      if (hs > 0.86) { var sp = (hs - 0.86) * 5 * o.dirt; R *= 1 - sp * 0.55; Gc *= 1 - sp * 0.55; B *= 1 - sp * 0.55; }
      /* wet blood */
      for (i = 0; i < blobs.length; i++) {
        var dx = u - blobs[i][0], dy = v - blobs[i][1], dd = Math.sqrt(dx * dx + dy * dy) / blobs[i][2];
        if (dd < 1) { var ba = (1 - dd) * blobs[i][3] * o.blood; R += (86 - R) * ba; Gc += (10 - Gc) * ba; B += (10 - B) * ba; }
      }
      d[p] = R < 0 ? 0 : R > 255 ? 255 : R; d[p + 1] = Gc < 0 ? 0 : Gc > 255 ? 255 : Gc; d[p + 2] = B < 0 ? 0 : B > 255 ? 255 : B;
    }
    x.putImageData(id, 0, 0);
    var t = new T.CanvasTexture(cv);
    t.encoding = T.sRGBEncoding; t.flipY = orig.flipY; t.wrapS = orig.wrapS; t.wrapT = orig.wrapT; t.needsUpdate = true;
    texCache[key] = t;
    return t;
  }
  function patientMat(orig, type, part) {
    var o = LOOK[type] || LOOK.husk, key = type + '|' + part;
    if (matCache[key]) return matCache[key];
    if (part === 'Eyelashes') { var e = orig.clone(); e.color = new T.Color(o.hair); matCache[key] = e; return e; }
    var m = orig.clone();
    var col = part === 'Body' ? o.skin : (part === 'Tops' || part === 'Bottoms') ? o.cloth : part === 'Shoes' ? o.shoe : o.hair;
    var blood = (part === 'Tops' || part === 'Bottoms') ? o.blood : o.blood * 0.3;
    if (part === 'Eyes') {
      m.map = patientTex(orig.map, o.eye, { desat: 0.7, dirt: 0.2, blood: 0, stain: 'wet', seed: o.seed + 5 });
      m.emissive = new T.Color(o.eyeGlow ? '#c8d8c0' : '#000000'); m.emissiveIntensity = o.eyeGlow || 0;
    } else {
      var lift = (part === 'Tops' || part === 'Bottoms') ? o.liftC : (part === 'Body' || part === 'Shoes') ? o.liftS : o.liftH;
      m.map = patientTex(orig.map, col, { desat: o.desat, dirt: o.dirt, blood: blood, stain: o.stain, lift: lift, seed: o.seed + part.length * 7 });
    }
    m.color = new T.Color('#ffffff');
    m.roughnessMap = null; m.roughness = 0.94; m.metalness = 0;
    matCache[key] = m;
    return m;
  }
  /* put the glTF models on the enemies and props of the current zone */
  function dress() {
    if (MODELS.remy) {
      A3.E.forEach(function (b) {
        if (b.model || b.rt.dead || !b.mesh.parent) return;
        var root = cloneSkinned(MODELS.remy.root);
        root.scale.setScalar(REMY_SCALE); root.position.y = REMY_Y;
        var type = b.rt.type;
        if (type === 'husk') root.rotation.x = 0.13; /* hunched back */
        if (type === 'warden') { root.scale.setScalar(REMY_SCALE * 1.06); root.position.y = REMY_Y * 1.06; }
        root.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.material = patientMat(o.material, type, o.name); } });
        b.mesh.children.forEach(function (c) { if (!c.isLight) c.visible = false; });
        b.mesh.add(root);
        b.model = root;
        b.mixer = new T.AnimationMixer(root);
        b.acts = {};
        b.cur = null;
        MODELS.enemies++;
      });
    }
    if (hl && hl.props) hl.props.forEach(function (hp) {
      if (!hp || hp.glb) return;
      var rec = hp.pr.type === 'bed' ? MODELS.bed : hp.pr.type === 'wheelchair' ? MODELS.chair : null;
      if (!rec) return;
      hp.glb = 1;
      var root = rec.root.clone(true);
      var s = hp.pr.type === 'bed' ? 0.011 : 0.45;
      root.scale.setScalar(s);
      if (hp.pr.type === 'bed') root.rotation.y = Math.PI / 2;
      root.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      hp.mesh.children.forEach(function (c) { c.visible = false; });
      hp.mesh.add(root);
      MODELS.props++;
    });
  }
  /* each type moves at its own pace: the Choir is slow and stiff, the Warden is heavy */
  var PACE = {
    husk: { idle: 1, walk: 1, punch: 1 },
    choir: { idle: 0.55, walk: 0.7, punch: 0.8 },
    warden: { idle: 0.7, run: 0.85, punch: 1.1 }
  };
  function playAct(b, name) {
    var clip = MODELS.remy && MODELS.remy.clips[name];
    if (!clip) return;
    var a = b.acts[name] || (b.acts[name] = b.mixer.clipAction(clip));
    for (var k in b.acts) if (b.acts[k] !== a) b.acts[k].fadeOut(0.18);
    var pace = (PACE[b.rt.type] || PACE.husk)[name] || 1;
    a.reset(); a.setEffectiveTimeScale(pace);
    if (name === 'punch') { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; }
    a.fadeIn(0.18).play();
  }

  /* ---------------- setup ---------------- */
  function init() {
    cv = $('game');
    renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;

    scene = new T.Scene();
    scene.background = new T.Color(0x05090a);
    scene.fog = new T.FogExp2(0x0a1210, 0.05);
    hemi = new T.HemisphereLight(0x6a8278, 0x1a1512, 0.85);
    scene.add(hemi);
    scene.add(new T.AmbientLight(0x3a4842, 0.32));

    camera = new T.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.05, 90);
    camera.rotation.order = 'YXZ';
    scene.add(camera);

    torch = new T.SpotLight(0xffe8c8, 2.8, 30, 0.6, 0.55, 1.3);
    torch.position.set(0.16, -0.14, 0.05);
    torch.castShadow = true;
    torch.shadow.mapSize.set(1024, 1024);
    torch.shadow.camera.near = 0.2; torch.shadow.camera.far = 28; torch.shadow.bias = -0.0015;
    camera.add(torch);
    torchTarget = new T.Object3D(); torchTarget.position.set(0.08, -0.08, -3); camera.add(torchTarget);
    torch.target = torchTarget; torch.visible = false;

    wHolder = new T.Group(); wHolder.position.set(0.36, -0.34, -0.52); wHolder.scale.setScalar(0.85); camera.add(wHolder);
    [1, 2, 3].forEach(function (id) {
      var m = W3.makeWeapon(id); m.visible = id === 1; wpn[id] = m; wHolder.add(m);
    });

    A3.scene = scene;
    A3.setZone = setZone;
    A3.weaponChanged = function () {
      var w = A3.state().player.weapon;
      wpn[1].visible = w === 1; wpn[2].visible = w === 2; wpn[3].visible = w === 3;
    };
    A3.lock = lock;
    A3.unlock = unlock;
    A3.onBegin = function () { if (window.S3) { S3.ensure(); S3.zone(A3.state().zoneId); } A3.weaponChanged(); lock(); };

    /* keypad buttons */
    var pad = $('padKeys');
    '1234567890'.split('').forEach(function (d) {
      var b = document.createElement('button'); b.textContent = d;
      b.onclick = function () { A3.padPress(d); };
      pad.appendChild(b);
    });

    bindUi();
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', function (e) { onKey(e, true); });
    window.addEventListener('keyup', function (e) { onKey(e, false); });
    window.addEventListener('blur', function () { keys = {}; A3.state().aiming = false; });

    A3.reset();
    refreshTitle();
    loadModels();
    lastT = performance.now();
    requestAnimationFrame(loop);
    if (location.hash === '#play') setTimeout(function () { A3.begin(); }, 80);
  }

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  }

  function lock() {
    var G = A3.state(); if (!G || G.mode !== 'play') return;
    if (document.pointerLockElement === cv) return;
    try {
      var pr = cv.requestPointerLock();
      if (pr && pr.catch) pr.catch(function () { G.noLock = true; });
    } catch (e) { G.noLock = true; }
  }
  function unlock() { if (document.exitPointerLock) document.exitPointerLock(); }

  /* ---------------- zone bind ---------------- */
  function setZone(id) {
    var G = A3.state();
    if (hl && hl.group) scene.remove(hl.group);
    hl = A3.handle = W3.buildZone(id, { grid: G.grid, taken: G.taken, flags: G.flags });
    scene.add(hl.group);
    var z = A.ZONES[id], fc = z.fog;
    scene.fog = new T.FogExp2(new T.Color(fc[0] / 255 * 0.42, fc[1] / 255 * 0.42, fc[2] / 255 * 0.42), 0.048);
    scene.background = new T.Color(fc[0] / 255 * 0.1, fc[1] / 255 * 0.1, fc[2] / 255 * 0.1);
    A3.E = [];
    A3.rtEnemies().forEach(function (rt) {
      var mesh = W3.makeEnemy(rt.type);
      mesh.position.set(rt.x, 0, rt.y);
      mesh.rotation.y = Math.PI / 2 - rt.ang;
      mesh.visible = !rt.dead;
      hl.group.add(mesh);
      A3.E.push({ rt: rt, mesh: mesh });
    });
    if (A3.onZoneBuilt) A3.onZoneBuilt(id);
    if (window.S3) S3.zone(id);
    dress();
  }

  /* ---------------- ui ---------------- */
  function refreshTitle() {
    var e = A3.unlocked();
    ['A', 'B', 'C', 'D'].forEach(function (k) { var el = $('slot' + k); if (el) el.classList.toggle('found', !!e[k]); });
  }
  function pause(on) {
    var G = A3.state(); if (!G) return;
    if (on) {
      if (G.mode !== 'play') return;
      G.mode = 'paused'; A3.showScreen('screen-pause', true); unlock();
    } else {
      if (G.mode !== 'paused') return;
      G.mode = 'play'; A3.showScreen('screen-pause', false); lock();
    }
  }
  function toTitle() {
    var G = A3.state();
    G.mode = 'title';
    ['screen-pause', 'screen-end', 'screen-dead', 'screen-note', 'screen-keypad', 'screen-journal'].forEach(function (id) { A3.showScreen(id, false); });
    A3.showScreen('screen-title', true);
    refreshTitle(); unlock();
  }
  function bindUi() {
    $('btnBegin').onclick = function () { A3.begin(); };
    $('btnResume').onclick = function () { pause(false); };
    $('btnTitle').onclick = toTitle;
    $('btnEndBack').onclick = toTitle;
    document.addEventListener('pointerlockerror', function () { var G = A3.state(); if (G) G.noLock = true; });
    document.addEventListener('pointerlockchange', function () {
      var G = A3.state();
      if (G && G.mode === 'play' && document.pointerLockElement !== cv && !G.noLock) pause(true);
    });
    document.addEventListener('mousemove', function (ev) {
      var G = A3.state(); if (!G || G.mode !== 'play') return;
      if (document.pointerLockElement !== cv && !G.noLock) return;
      G.player.ang += (ev.movementX || 0) * 0.0022;
      G.player.pitch = clamp((G.player.pitch || 0) - (ev.movementY || 0) * 0.0022, -1.25, 1.25);
    });
    cv.addEventListener('mousedown', function (ev) {
      var G = A3.state(); if (!G || G.mode !== 'play') return;
      if (document.pointerLockElement !== cv && !G.noLock) { lock(); return; }
      if (ev.button === 0) fire();
      if (ev.button === 2) G.aiming = true;
    });
    window.addEventListener('mouseup', function (ev) { var G = A3.state(); if (ev.button === 2 && G) G.aiming = false; });
    cv.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    window.addEventListener('wheel', function (ev) {
      var G = A3.state(); if (!G || G.mode !== 'play') return;
      var l = owned(), i = l.indexOf(G.player.weapon);
      i = (i + (ev.deltaY > 0 ? 1 : -1) + l.length) % l.length;
      G.player.weapon = l[i]; G.atkT = 0; A3.msg(WDEF[G.player.weapon].name); A3.weaponChanged();
    }, { passive: true });
  }

  function onKey(e, down) {
    var c = e.code; keys[c] = down;
    var G = A3.state(); if (!G) return;
    if (!down) return;
    if (e.repeat) return;
    if (c === 'Escape') {
      if (G.mode === 'journal') { A3.closeJournal(); return; }
      if (G.mode === 'note') { A3.closeNote(); return; }
      if (G.mode === 'keypad') { A3.closeKeypad(); return; }
      if (G.mode === 'play') { pause(true); return; }
      if (G.mode === 'paused') { pause(false); return; }
      return;
    }
    if (G.mode === 'note' && (c === 'KeyE' || c === 'Enter')) { A3.closeNote(); return; }
    if (c === 'KeyJ') {
      if (G.mode === 'play' && A3.openJournal) A3.openJournal();
      else if (G.mode === 'journal' && A3.closeJournal) A3.closeJournal();
      return;
    }
    if (G.mode !== 'play') return;
    if (c === 'KeyE') { var t = A3.targets(); if (t) t.act(); }
    else if (c === 'KeyQ') A3.useCalm();
    else if (c === 'KeyF') {
      if (!G.hasTorch) A3.msg('You need a flashlight.');
      else { G.torch = !G.torch; A3.msg(G.torch ? 'Flashlight on.' : 'Flashlight off.'); }
    } else if (c === 'KeyG') reload();
    else if (c === 'KeyM') { if (window.S3) A3.msg(S3.toggle() ? 'Sound off.' : 'Sound on.'); }
    else if (c === 'Digit1' || c === 'Digit2' || c === 'Digit3') {
      var wid = +c.slice(5);
      if (owned().indexOf(wid) >= 0) { G.player.weapon = wid; G.atkT = 0; A3.msg(WDEF[wid].name); A3.weaponChanged(); }
      else A3.msg('You do not have that weapon yet.');
    }
  }

  /* ---------------- weapons ---------------- */
  function living() { return A3.E.filter(function (b) { return !b.rt.dead; }); }
  function rayHit(b, maxR, r) {
    var p = A3.state().player, o = camera.position, f = new T.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    var c = new T.Vector3(b.rt.x, 1.15, b.rt.y), v = c.clone().sub(o), t = v.dot(f);
    if (t < 0.3 || t > maxR) return null;
    var perp = v.addScaledVector(f, -t).length();
    if (perp > r) return null;
    var hd = Math.sqrt((b.rt.x - p.x) * (b.rt.x - p.x) + (b.rt.y - p.y) * (b.rt.y - p.y));
    var steps = Math.floor(hd / 0.35);
    for (var i = 1; i < steps; i++) {
      var k = i / steps;
      if (A3.blocked(p.x + (b.rt.x - p.x) * k, p.y + (b.rt.y - p.y) * k, 0.02)) return null;
    }
    return t;
  }
  function enemyDist(e) { var p = A3.state().player, dx = e.x - p.x, dz = e.y - p.y; return Math.sqrt(dx * dx + dz * dz); }
  function damageEnemy(b, dmg, wid) {
    var e = b.rt, d = enemyDist(e);
    if (e.type === 'warden') {
      e.stun = 2.4; A3.msg('The Warden staggers. It cannot die.');
      if (window.S3) { S3.hit(wid || 1, false, d); S3.enemy('warden', 'hit', d); }
      return;
    }
    e.hp -= dmg; e.alert = true;
    var killed = e.hp <= 0;
    if (window.S3) { S3.hit(wid || 1, killed, d); S3.enemy(e.type, killed ? 'death' : 'hit', d); }
    if (killed) { e.dead = true; e.alert = false; b.mesh.visible = false; A3.msg('It stops moving.'); }
  }
  function fire() {
    var G = A3.state(), p = G.player, w = WDEF[p.weapon] || WDEF[1];
    if (G.atkT > 0.35) return;
    if (w.kind === 'gun') {
      if (p.ammo <= 0) { if (window.S3) S3.click(); A3.msg('Empty. Press G to reload if you have spare rounds.'); return; }
      p.ammo--; G.atkT = 1; G.atkMax = 0.3; G.noiseT = 1;
      if (window.S3) S3.shoot();
      var best = null, bt = 99;
      living().forEach(function (b) {
        var t = rayHit(b, w.range, b.rt.type === 'warden' ? 0.6 : 0.45);
        if (t && t < bt) { bt = t; best = b; }
      });
      if (best) damageEnemy(best, w.dmg, 3);
    } else {
      G.atkT = 1; G.atkMax = p.weapon === 2 ? 0.55 : 0.38; G.noiseT = 0.6;
      if (window.S3) S3.swing(p.weapon);
      var fx = Math.cos(p.ang), fz = Math.sin(p.ang);
      living().forEach(function (b) {
        var dx = b.rt.x - p.x, dz = b.rt.y - p.y, d = Math.sqrt(dx * dx + dz * dz);
        if (d < w.range + 0.3 && (dx * fx + dz * fz) / (d || 1) > 0.4) damageEnemy(b, w.dmg, p.weapon);
      });
    }
  }
  function reload() {
    var G = A3.state(), p = G.player;
    if (!p.hasRevolver) { A3.msg('No sidearm to reload.'); return; }
    if (p.ammo >= 6) { if (window.S3) S3.click(); A3.msg('Cylinder is full.'); return; }
    if (p.reserve <= 0) { if (window.S3) S3.click(); A3.msg('No spare rounds.'); return; }
    var take = Math.min(6 - p.ammo, p.reserve);
    p.ammo += take; p.reserve -= take;
    if (window.S3) S3.reload();
    A3.msg('Reloaded. ' + p.reserve + ' spare.');
  }

  /* ---------------- movement and enemies ---------------- */
  function updatePlayer(dt) {
    var G = A3.state(), p = G.player;
    if (G.intro && G.intro.length && G.msgT <= 0) A3.msg(G.intro.shift());
    if (keys['ArrowLeft']) p.ang -= 2.1 * dt;
    if (keys['ArrowRight']) p.ang += 2.1 * dt;
    var fwd = (keys['KeyW'] ? 1 : 0) - (keys['KeyS'] ? 1 : 0);
    var str = (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0);
    G.crouch = !!keys['KeyC'];
    G.moving = !!(fwd || str);
    var speed = G.crouch ? 1.1 : ((keys['ShiftLeft'] || keys['ShiftRight']) ? 3.2 : 2.05);
    if (G.moving) {
      var len = Math.sqrt(fwd * fwd + str * str); fwd /= len; str /= len;
      var dx = (Math.cos(p.ang) * fwd + Math.cos(p.ang + Math.PI / 2) * str) * speed * dt;
      var dz = (Math.sin(p.ang) * fwd + Math.sin(p.ang + Math.PI / 2) * str) * speed * dt;
      if (!A3.blocked(p.x + dx, p.y, 0.22)) p.x += dx;
      else if (dx) A3.openAhead(Math.floor(p.x + (dx > 0 ? 0.62 : -0.62)), Math.floor(p.y));
      if (!A3.blocked(p.x, p.y + dz, 0.22)) p.y += dz;
      else if (dz) A3.openAhead(Math.floor(p.x), Math.floor(p.y + (dz > 0 ? 0.62 : -0.62)));
      G.stepT += speed * dt;
      if (G.stepT > 1.2) {
        G.stepT -= 1.2;
        if (window.S3) S3.step(G.zoneId, !!(keys['ShiftLeft'] || keys['ShiftRight']), G.crouch);
      }
      G.bob += speed * dt * 4.2;
    } else G.bob += dt * 0.7;
    if (G.noiseT > 0) G.noiseT -= dt;
    p.numbness = clamp(p.numbness + dt * (p.health < 35 ? 0.02 : 0.006), 0, 100);
  }

  function updateEnemies(dt, time) {
    var G = A3.state(), p = G.player;
    var noise = G.noiseT > 0 ? 1 : (G.crouch ? 0.16 : (G.moving ? 0.55 : 0.12));
    A3.E.forEach(function (b, idx) {
      var e = b.rt, ud = b.mesh.userData;
      if (e.dead) { b.mesh.visible = false; return; }
      var dx = e.x - p.x, dz = e.y - p.y, d = Math.sqrt(dx * dx + dz * dz);
      if (e.stun > 0) { e.stun -= dt; return; }
      var hear = 1.8 + noise * 4.5, warden = e.type === 'warden';
      if (warden) hear = 7;
      if (!e.alert && d < hear) { e.alert = true; if (window.S3) S3.enemy(e.type, 'alert', d); }
      if (e.type === 'choir' && G.flags.silence) e.alert = false;
      if (e.alert) {
        e.ang = Math.atan2(p.y - e.y, p.x - e.x);
        if (e.cd > 0) e.cd -= dt;
        var sp = warden ? 1.35 : (e.type === 'choir' ? 0.8 : 1.15);
        if (d > 0.95) {
          var a = Math.atan2(p.y - e.y, p.x - e.x);
          var nx = e.x + Math.cos(a) * sp * dt, ny = e.y + Math.sin(a) * sp * dt;
          if (!A3.blocked(nx, e.y, 0.28)) e.x = nx;
          else if (!A3.blocked(e.x, ny, 0.28)) e.y = ny;
          else { e.x += Math.cos(a + 1.2) * sp * dt * 0.6; e.y += Math.sin(a + 1.2) * sp * dt * 0.6; }
        } else if (e.cd <= 0) {
          if (window.S3) S3.enemy(e.type, 'attack', d);
          e.atkAnim = 0.9;
          A3.hurtPlayer(warden ? 12 : (e.type === 'choir' ? 5 : 8));
          e.cd = 2.0;
          var push = Math.atan2(p.y - e.y, p.x - e.x);
          if (!A3.blocked(p.x + Math.cos(push) * 0.45, p.y + Math.sin(push) * 0.45, 0.22)) { p.x += Math.cos(push) * 0.45; p.y += Math.sin(push) * 0.45; }
        }
      }
      /* animate model */
      b.mesh.position.set(e.x, e.alert && e.stun <= 0 ? Math.abs(Math.sin(time * 7 + idx)) * 0.03 : 0, e.y);
      b.mesh.rotation.y = Math.PI / 2 - e.ang;
      if (b.model) {
        if (e.atkAnim > 0) e.atkAnim -= dt;
        var want = !(e.alert && e.stun <= 0) ? 'idle' : (e.atkAnim > 0 ? 'punch' : (warden ? 'run' : 'walk'));
        if (b.cur !== want) { b.cur = want; playAct(b, want); }
        b.mixer.update(dt);
      } else {
        var sw = (e.alert && e.stun <= 0) ? Math.sin(time * 7 + idx * 1.7) * 0.55 : Math.sin(time * 1.1 + idx) * 0.06;
        ud.legL.rotation.x = sw; ud.legR.rotation.x = -sw;
        ud.armL.rotation.x = ud.armBase + (warden ? -sw * 0.25 : (e.type === 'choir' ? sw * 0.15 : -sw * 0.7));
        ud.armR.rotation.x = ud.armBase + (warden ? sw * 0.1 : (e.type === 'choir' ? sw * 0.15 : sw * 0.7));
      }
      if (window.S3) S3.enemyTick(idx, e.type, d, e.alert, dt);
    });
  }

  /* ---------------- per-frame world animation ---------------- */
  function animateWorld(time, dt) {
    if (!hl) return;
    hl.lamps.forEach(function (L) {
      L.intensity = L.userData.base * (0.9 + 0.08 * Math.sin(time * 2.3 + L.userData.ph) + 0.04 * Math.sin(time * 9.1 + L.userData.ph * 3));
    });
    hl.items.forEach(function (h) {
      h.mesh.rotation.y += dt * 1.3;
      h.mesh.position.y = 0.42 + Math.sin(time * 2 + h.i) * 0.05;
      h.ring.scale.setScalar(1 + 0.08 * Math.sin(time * 3 + h.i));
    });
    hl.exits.forEach(function (e) { e.mesh.material.opacity = 0.15 + 0.07 * Math.sin(time * 2.2); });
    hl.group.traverse(function (o) {
      if (o.userData && o.userData.flame && o.visible) {
        var s = 1 + 0.14 * Math.sin(time * 9 + o.position.x * 3);
        if (o.children.length) { o.children[0].scale.y = (o._sy || (o._sy = o.children[0].scale.y)) * s; }
      }
    });
  }

  function updateCamera(dt) {
    var G = A3.state(), p = G.player;
    var eye = G.crouch ? 1.12 : 1.62;
    var bobAmt = G.moving ? Math.sin(G.bob) * 0.026 : Math.sin(G.bob * 0.6) * 0.006;
    camera.position.set(p.x, eye + bobAmt + (G.mode === 'dead' ? -0.55 : 0), p.y);
    camera.rotation.set(p.pitch || 0, -p.ang - Math.PI / 2, 0);
    var tf = (G.aiming && p.weapon === 3) ? 52 : 72;
    if (Math.abs(tf - fovCur) > 0.05) { fovCur += (tf - fovCur) * Math.min(1, dt * 10); camera.fov = fovCur; camera.updateProjectionMatrix(); }
    torch.visible = !!(G.hasTorch && G.torch && G.mode === 'play');
    var swing = Math.sin(G.atkT * Math.PI);
    wHolder.visible = G.mode === 'play';
    var ap = G.aiming && p.weapon === 3;
    wHolder.position.set(0.36 - (ap ? 0.34 : 0), -0.34 + bobAmt * 0.7 - swing * 0.04 + (ap ? 0.08 : 0), -0.52 - swing * 0.16 + (ap ? 0.12 : 0));
    wHolder.rotation.set(0.3 - swing * 0.95, -swing * 0.35, 0.1);
  }

  function updateHud() {
    var G = A3.state(), p = G.player, w = WDEF[p.weapon] || WDEF[1];
    $('hpFill').style.width = clamp(p.health, 0, 100) + '%';
    $('calmFill').style.width = clamp(p.numbness, 0, 100) + '%';
    $('ammo').textContent = p.weapon === 3 ? (p.ammo + (p.reserve ? '+' + p.reserve : '')) : '--';
    $('weapon').textContent = w.name;
    $('objective').innerHTML = '<b>TASK</b> ' + A3.objectiveText();
    $('tapes').textContent = G.tapes + '/3';
    $('calmCount').textContent = 'x' + G.calm;
    var t = G.mode === 'play' ? A3.targets() : null;
    var hint = '';
    if (t) hint = '[E] ' + t.label;
    else if (G.mode === 'play' && document.pointerLockElement !== cv && !G.noLock) hint = 'CLICK TO TAKE CONTROL';
    $('prompt').textContent = hint;
    var sub = G.msgT > 0 ? G.msg : '';
    $('subtitle').textContent = sub; $('subtitle').style.opacity = sub ? 1 : 0;
    $('hurtVig').style.opacity = Math.max(0, G.hurt) * 0.85;
    document.body.classList.toggle('aiming', !!G.aiming);
    if (window.S3) S3.setMode(G.mode);
  }

  /* ---------------- loop ---------------- */
  function loop(t) {
    requestAnimationFrame(loop);
    var dt = Math.min(0.05, (t - lastT) / 1000 || 0.016); lastT = t;
    var G = A3.state(); if (!G || !hl) return;
    var time = t / 1000;
    A3.tickBanner(dt);
    if (G.msgT > 0) G.msgT -= dt;
    if (G.hurt > 0) G.hurt -= dt * 1.6;
    if (G.atkT > 0) G.atkT = Math.max(0, G.atkT - dt / Math.max(0.1, G.atkMax));
    animateWorld(time, dt);
    if (A3.stepExtras) A3.stepExtras(dt);
    if (G.mode === 'dead') {
      G.deadT += dt;
      if (G.deadT > 1.6) A3.respawn();
    } else if (G.mode === 'play') {
      updatePlayer(dt);
      updateEnemies(dt, time);
      A3.checkExit();
    }
    updateCamera(dt);
    updateHud();
    renderer.render(scene, camera);
  }

  A3.test = {
    key: onKey, fire: fire, targets: A3.targets,
    /* run game steps without waiting for a render frame */
    tick: function (dt, n) {
      for (var i = 0; i < (n || 1); i++) {
        var G = A3.state(); if (!G || !hl) return;
        if (G.msgT > 0) G.msgT -= dt;
        if (G.hurt > 0) G.hurt -= dt * 1.6;
        if (G.atkT > 0) G.atkT = Math.max(0, G.atkT - dt / Math.max(0.1, G.atkMax));
        if (G.mode === 'dead') { G.deadT += dt; if (G.deadT > 1.6) A3.respawn(); }
        else if (G.mode === 'play') { updatePlayer(dt); updateEnemies(dt, 0); A3.checkExit(); }
        if (A3.stepExtras) A3.stepExtras(dt);
        updateCamera(dt); updateHud();
      }
    },
    hurt: function (d) { A3.hurtPlayer(d); },
    tp: function (x, y, ang, pitch) { var G = A3.state(); G.player.x = x; G.player.y = y; G.player.ang = ang || 0; G.player.pitch = pitch || 0; },
    look: function (x, y, tx, ty, pitch) {
      var G = A3.state(); G.player.x = x; G.player.y = y;
      G.player.ang = Math.atan2(ty - y, tx - x); G.player.pitch = pitch || 0;
    }
  };
  window.addEventListener('load', init);
})();
