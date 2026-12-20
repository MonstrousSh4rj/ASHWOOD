/* ASHWOOD - game logic, HUD, puzzles, endings */
(function () {
  var A = window.ASH, E = A.Engine, AU = A.Audio;
  var cv, G, keys = {}, aim = false, started = false, lastT = 0;
  var SAVE_KEY = 'ashwood.save.v1', END_KEY = 'ashwood.endings.v1';

  function $(id) { return document.getElementById(id); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function dist(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); }

  var ITEM_COL = {
    calm: 'rgba(120,230,160,0.95)', ammo: 'rgba(240,205,120,0.95)',
    tape: 'rgba(200,214,228,0.95)', keycard: 'rgba(250,228,120,0.95)',
    revolver: 'rgba(210,200,180,0.95)', fuse: 'rgba(235,235,225,0.95)',
    flashlight: 'rgba(250,240,190,0.95)', pipe: 'rgba(200,208,214,0.95)'
  };
  var PROP_SPRITE = {
    reception: ['reception'], desk: ['desk'], chair: ['chair'], bench: ['bench'], table: ['table'],
    bed: ['bed'], cot: ['cot'], cabinet: ['cabinet'], filing: ['filing'], shelf: ['shelf'],
    crate: ['crate'], barrel: ['barrel'], planter: ['planter'], pot: ['pot'], bucket: ['bucket'], plant: ['plant'], plant_small: ['plant_small'],
    growtable: ['growtable'], wheelbarrow: ['wheelbarrow'], sacks: ['sacks'], hose: ['hose'],
    keypad: ['keypad'], breaker: ['breaker'], tub: ['tub'], boiler: ['boiler'], tank: ['tank'], pipes: ['pipes'],
    gurney: ['gurney'], wheelchair: ['wheelchair'], medcart: ['medcart'], ivstand: ['ivstand'], curtain: ['curtain'], stool: ['stool'],
    altar: ['altar'], lectern: ['lectern'], statue: ['statue'], organ: ['organ'], candelabra: ['candelabra'],
    candle: ['candle'], pew: ['pew'], font: ['font'],
    nora: ['person', 'rgb(104,100,116)'], wren: ['person', 'rgb(138,126,140)'],
    evidence: ['evidence'], burner: ['fire'], furnace: ['furnace'], restraint: ['restraint'],
    lamp: ['lamp'], pillar: ['pillar'], radiator: ['radiator'], clock: ['clock'], noticeboard: ['noticeboard'],
    window: ['window'], window_b: ['window_b'], painting: ['painting'], painting2: ['painting2'],
    stainedglass: ['stainedglass'], sconce: ['sconce']
  };
  var PROP_WIDE = {
    reception: 1.1, desk: 1.0, chair: 0.62, bench: 1.05, table: 0.95, bed: 1.12, cot: 1.05,
    cabinet: 0.72, filing: 0.66, shelf: 0.72, crate: 0.66, barrel: 0.66, planter: 1.08, pot: 0.6,
    bucket: 0.6, plant: 0.72, plant_small: 0.56, growtable: 1.0, wheelbarrow: 0.95, sacks: 0.8, hose: 0.62,
    keypad: 0.42, breaker: 0.55, tub: 1.15, boiler: 0.95, tank: 0.7, pipes: 1.2, gurney: 1.05,
    wheelchair: 0.7, medcart: 0.72, ivstand: 0.56, curtain: 1.05, stool: 0.56, altar: 1.0,
    lectern: 0.62, statue: 0.8, organ: 1.08, candelabra: 0.8, candle: 0.56, pew: 1.1, font: 0.72,
    nora: 0.55, wren: 0.55, evidence: 0.72, burner: 0.72, furnace: 0.9, restraint: 0.72, lamp: 0.56,
    pillar: 0.72, radiator: 0.95, clock: 0.62, noticeboard: 1.1, window: 0.72, window_b: 0.72,
    painting: 0.62, painting2: 0.62, stainedglass: 0.72, sconce: 0.44
  };
  var PROP_HANG = { window: 0.86, window_b: 0.86, painting: 0.78, painting2: 0.78, stainedglass: 0.98, noticeboard: 0.72, sconce: 0.95, pipes: 0.25, hose: 0.32 };
  /* decor that hangs on a wall: drawn on the wall plane, not as a billboard */
  var WALL_PROP = { window: 1, window_b: 1, painting: 1, painting2: 1, stainedglass: 1, sconce: 1, noticeboard: 1, pipes: 1, hose: 1 };
  /* people with a facing: they use a back view when seen from behind */
  var CHAR_BACK = { nora: 'person_back', wren: 'person_back' };
  /* round props look the same from every side, so they stay simple billboards */
  var ROUND_PROP = { barrel: 1, pot: 1, planter: 1, bucket: 1, plant: 1, plant_small: 1, sacks: 1, tank: 1, ivstand: 1, stool: 1, statue: 1, candelabra: 1, candle: 1, lamp: 1, pillar: 1 };
  /* world width of a flat card, relative to the old billboard width */
  var CARD_W = 0.36;
  var ITEM_SPR = {
    flashlight: ['item_flashlight', 0.34, 0.62], calm: ['item_calm', 0.34, 0.66],
    tape: ['item_tape', 0.34, 0.66], keycard: ['item_keycard', 0.32, 0.6],
    ammo: ['item_ammo', 0.32, 0.62], revolver: ['item_revolver', 0.36, 0.68],
    fuse: ['item_fuse', 0.32, 0.6], pipe: ['item_pipe', 0.36, 0.7]
  };
  var PROP_R = {
    desk: 0.42, chair: 0.26, bed: 0.5, cabinet: 0.35, planter: 0.3, keypad: 0.22,
    breaker: 0.28, tub: 0.45, altar: 0.45, candle: 0.14, pew: 0.5,
    nora: 0.3, wren: 0.3, evidence: 0.32, burner: 0.32, shelf: 0.4, crate: 0.3,
    gurney: 0.5, wheelchair: 0.28, barrel: 0.3, lamp: 0.14, pillar: 0.26
  };
  var PROP_SCALE = {
    reception: 0.72, desk: 0.62, chair: 0.55, bench: 0.68, table: 0.62, bed: 0.6, cot: 0.56,
    cabinet: 0.82, filing: 0.8, shelf: 0.92, crate: 0.58, barrel: 0.72, planter: 0.58, pot: 0.56,
    plant: 0.92, plant_small: 0.56, growtable: 0.62, wheelbarrow: 0.6, sacks: 0.64, hose: 0.55,
    keypad: 0.46, breaker: 0.62, tub: 0.62, boiler: 0.92, tank: 0.95, pipes: 0.9, gurney: 0.62,
    wheelchair: 0.7, medcart: 0.66, ivstand: 0.95, curtain: 0.85, stool: 0.58, altar: 0.8,
    lectern: 0.8, statue: 0.96, organ: 0.96, candelabra: 0.88, candle: 0.88, pew: 0.62, font: 0.62,
    nora: 0.95, wren: 0.95, evidence: 0.64, burner: 0.86, furnace: 0.9, restraint: 0.8, lamp: 0.92,
    pillar: 1.0, radiator: 0.5, clock: 0.9, noticeboard: 0.6, window: 0.8, window_b: 0.8,
    painting: 0.6, painting2: 0.6, stainedglass: 0.96, sconce: 0.5
  };
  var WEAPON_DEFS = {
    1: { name: 'KNIFE', desc: 'quick, short reach', kind: 'melee', dmg: 38, range: 1.2, noise: 0.5, anim: 0.38 },
    2: { name: 'PIPE', desc: 'slow, long reach', kind: 'melee', dmg: 62, range: 1.7, noise: 0.9, anim: 0.55 },
    3: { name: 'REVOLVER', desc: 'ranged, uses rounds', kind: 'gun', dmg: 40, range: 14, anim: 0.3 }
  };
  function ownedWeapons() {
    var p = G.player, a = [1];
    if (p.hasPipe) a.push(2);
    if (p.hasRevolver) a.push(3);
    return a;
  }

  /* ---------- story ---------- */
  var TAPE_NAMES = { eastwing: 'Tape 1: Intake', greenhouse: 'Tape 2: The Choir', chapel: 'Tape 3: Nora' };
  var TAPES = [
    {
      zone: 'eastwing', name: 'Tape 1: Intake', hint: 'Records room, East Wing.',
      text: "(Nora, whispering)\n'Nora Rowan. Voluntary admission. Fatigue.' That is what I wrote on the form.\n\nEll, if you ever hear this: I am inside. They took my belt, my shoelaces, and my name. They let me keep the recorder.\n\nMarsh says fear is water. She says she can drain it.\n\nI counted fourteen beds in the ward and thirty-one names on the sheet. The extra names belong to people who signed in and never signed out.\n\nDo not come here."
    },
    {
      zone: 'greenhouse', name: 'Tape 2: The Choir', hint: 'Service tunnel, Greenhouse.',
      text: "(Nora, in the tunnel)\n\nI am in the tunnel now. Four-one-nine. It listens.\n\nThe singing is not the pipes. It is the patients. They are going blind from the Calm, and they sing to find each other in the dark.\n\nThe candles in the chapel are not for God. They are the Calm, burned as smoke. While they burn, the Choir sleeps with its eyes open. Put out all three and they go quiet.\n\nMarsh's brother walks the corridor with a lamp. He is the one they call the Warden. He wears a mask because the bath took his face."
    },
    {
      zone: 'chapel', name: 'Tape 3: Nora', hint: 'Chapel, near the east wall.',
      text: "(Nora, slowly)\n\nEll. If you came, you came for me. I am sorry.\n\nThe stair is behind the altar. Marsh's room is down there. The files are there, and the little one, Wren.\n\nTake one thing and go. If you want me to remember you, this is how: bring all three of my tapes. Put out all three candles. Leave every breathing soul where it stands. Do not let the Calm into your blood.\n\nNumbness is the quiet ending. I want the loud one.\n\nI want to go home."
    }
  ];
  var PEOPLE = [
    { name: 'Ell Rourke', when: function () { return true; },
      text: "Twenty-seven. Court stenographer from Montpelier. Your sister Nora stopped writing three weeks ago. Her last letter told you to stay away. You drove up in the first snow with a recorder of your own." },
    { name: 'Nora Rourke', when: function () { return true; },
      text: "Thirty-one. Your sister. Night nurse at Ashwood. In September she signed herself in as a patient, 'Nora Rowan', to find out where the missing patients went. The treatment has taken most of her memory. She hid three tapes so the truth would outlast her." },
    { name: 'Wren Alder', when: function () { return G.tapes >= 1 || readNote('eastwing:n3') || readNote('greenhouse:n2'); },
      text: "Nineteen. Admitted by her parents in September for 'fits'. The only patient in Sublevel 4 who can still speak. Dr. Marsh kept her because she still hears the water. She can name names in a courtroom." },
    { name: 'Dr. Helena Marsh', when: function () { return readNote('lobby:n0') || readNote('eastwing:n0') || readNote('hydro:n2') || readNote('sublevel:n1'); },
      text: "Medical director of Ashwood since 1986. Author of the Quiet Cure. She says fear is water in the vessel, and she can drain it. She was last seen on 2 November. Her brother does her rounds now." },
    { name: 'Gideon Marsh, the Warden', when: function () { return readNote('eastwing:n0') || readNote('hydro:n1') || G.tapes >= 2; },
      text: "Dr. Marsh's younger brother and Ashwood's head orderly. He was the first patient in the baths. The treatment took his face and left the rest of him. He does not speak, does not sleep, and does not die. Bullets only slow him." },
    { name: 'The Choir', when: function () { return readNote('eastwing:n2') || readNote('chapel:n0') || G.tapes >= 2; },
      text: "Patients in the last stage of the Quiet Cure. Blind from the Calm, they sing to find each other in the dark. Candle smoke keeps them calm. Put out the three chapel candles and they fall silent." },
    { name: 'Calm', when: function () { return readNote('hydro:n2') || readNote('hydro:n1') || readNote('greenhouse:n1'); },
      text: "A drug made from nightshade grown in the greenhouse. It numbs fear, eases pain, and steals memory. Each injector raises your numbness. At high numbness the quiet ending takes you." }
  ];
  var ZONE_INTRO = {
    lobby: 'Ashwood Sanitarium. The front door is chained behind you.',
    eastwing: 'East Wing. The ones who signed in for rest.',
    greenhouse: 'The greenhouse. Something is still growing in the dark.',
    hydro: 'Hydrotherapy. The tiles are wet.',
    chapel: 'The Choir Chapel. They are singing.',
    sublevel: 'Sublevel 4. Where the ones who never signed out are kept.'
  };

  function newState() {
    return {
      mode: 'play', zoneId: 'lobby', grid: null,
      player: { x: 0, y: 0, ang: 0, look: 0, health: 100, numbness: 14, ammo: 0, reserve: 0, weapon: 1, hasRevolver: false, hasPipe: false },
      calm: 0, tapes: 0, mercy: 0, read: {}, intro: null,
      flags: { keycard: false, code: false, fuses: 0, power: false, silence: false, candles: 0 },
      taken: {}, open: {}, enemies: {}, seen: {},
      bob: 0, frame: 0, hurt: 0, noiseT: 0, stepT: 0, msg: '', msgT: 0,
      torch: false, deadT: 0, carry: null, ending: null, tensionT: 0,
      wheel: false, wheelSel: 1, wheelAcc: 0, atkT: 0, atkMax: 1, noLock: false
    };
  }

  function zone() { return A.ZONES[G.zoneId]; }

  function rtEnemies() {
    if (!G.enemies[G.zoneId]) {
      G.enemies[G.zoneId] = zone().enemies.map(function (e) {
        var face = e.ang;
        if (face === undefined) face = e.type === 'choir' ? -Math.PI / 2 : ((e.x * 1.3 + e.y * 2.1) % 6.2832);
        return {
          x: e.x, y: e.y, type: e.type, ang: face,
          hp: e.type === 'warden' ? 300 : (e.type === 'choir' ? 80 : 70),
          alert: false, dead: false, stun: 0, cd: 0, counted: false, cryT: 0
        };
      });
    }
    return G.enemies[G.zoneId];
  }

  /* Find the wall face that a hanging prop sits on. Returns two world points along the wall. */
  function wallCell(gx, gy) {
    var r = G.grid[gy]; if (!r) return true;
    var c = r[gx]; return c === '#' || c === 'K' || c === 'C' || c === 'D';
  }
  /* Facing that points away from the nearest wall (into the room), or null in open floor. */
  function faceAwayFromWall(x, y) {
    var fx = Math.floor(x), fy = Math.floor(y), d = [0.12, 0.82];
    for (var i = 0; i < d.length; i++) {
      if (wallCell(fx, Math.floor(y - d[i]))) return Math.PI / 2;
      if (wallCell(fx, Math.floor(y + d[i]))) return -Math.PI / 2;
      if (wallCell(Math.floor(x - d[i]), fy)) return 0;
      if (wallCell(Math.floor(x + d[i]), fy)) return Math.PI;
    }
    return null;
  }
  function fixedFace(pr) {
    if (pr.face !== undefined) return pr.face;
    var f = faceAwayFromWall(pr.x, pr.y);
    return f === null ? -Math.PI / 2 : f;
  }
  function wallAnchor(pr, scale, wide) {
    var hw = scale * wide / 2, x = pr.x, y = pr.y;
    var fx = Math.floor(x), fy = Math.floor(y);
    if (wallCell(fx, Math.floor(y - 0.12))) return { ax: x - hw, ay: fy, qx: x + hw, qy: fy, flip: false };
    if (wallCell(fx, Math.floor(y + 0.12))) return { ax: x - hw, ay: fy + 1, qx: x + hw, qy: fy + 1, flip: true };
    if (wallCell(Math.floor(x - 0.12), fy)) return { ax: fx, ay: y - hw, qx: fx, qy: y + hw, flip: true };
    if (wallCell(Math.floor(x + 0.12), fy)) return { ax: fx + 1, ay: y - hw, qx: fx + 1, qy: y + hw, flip: false };
    return null;
  }
  /* Turn a sprite with a fixed facing into a flat upright card on that plane.
     The card keeps its world position; only its front or back side is shown. */
  function makeCard(s, p) {
    var face = s.face, dx = p.x - s.x, dy = p.y - s.y;
    // angle between the card front and the viewer
    var a = Math.atan2(dy, dx) - face;
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    // when the viewer is far to the side, turn the card only part of the way.
    // It keeps a solid body from every direction and never swings round to face the viewer.
    var MAX = 1.12;
    if (a > MAX) face += a - MAX; else if (a < -MAX) face += a + MAX;
    var nX = Math.cos(face), nY = Math.sin(face);
    var eX = -nY * s.hw, eY = nX * s.hw;
    s.flat = { ax: s.x + eX, ay: s.y + eY, qx: s.x - eX, qy: s.y - eY };
    if (Math.cos(a) <= 0 && s.back) s.tex = s.back;
    delete s.face; delete s.back; delete s.hw;
  }

  /* ---------- zone ---------- */
  function loadZone(id, spawn) {
    G.zoneId = id;
    var z = A.ZONES[id];
    G.grid = z.map.map(function (r) { return r.split(''); });
    var od = G.open[id] || {};
    Object.keys(od).forEach(function (k) {
      var xy = k.split(',');
      if (G.grid[+xy[1]]) G.grid[+xy[1]][+xy[0]] = '.';
    });
    if (!G.seen[id]) G.seen[id] = {};
    var s = spawn || z.spawn;
    G.player.x = s.x; G.player.y = s.y; G.player.ang = s.ang;
    rtEnemies();
    markSeen();
    banner(z.name, ZONE_INTRO[id] || '');
    AU.chime();
  }

  function markSeen() {
    var p = G.player, s = G.seen[G.zoneId];
    for (var y = -4; y <= 4; y++) for (var x = -4; x <= 4; x++) {
      var gx = Math.floor(p.x) + x, gy = Math.floor(p.y) + y;
      if (G.grid[gy] && G.grid[gy][gx] && x * x + y * y < 17) s[gx + ',' + gy] = 1;
    }
  }

  /* ---------- sound / messages ---------- */
  function msg(t) { G.msg = t; G.msgT = 2.8; }
  var bannerT = 0;
  function banner(t, line) {
    var b = $('zoneBanner'), l = $('zoneLine');
    b.textContent = t; b.style.opacity = 1;
    if (l) { l.textContent = line || ''; l.style.opacity = line ? 1 : 0; }
    bannerT = line ? 4.6 : 2.6;
  }

  /* ---------- collision ---------- */
  function solidAt(x, y) {
    var gx = Math.floor(x), gy = Math.floor(y);
    if (!G.grid[gy] || !G.grid[gy][gx]) return true;
    var ch = G.grid[gy][gx];
    return ch === '#' || ch === 'K' || ch === 'C' || ch === 'D';
  }
  function propBlocked(x, y, r) {
    var z = A.ZONES[G.zoneId];
    if (!z || !z.props) return false;
    for (var i = 0; i < z.props.length; i++) {
      var pr = z.props[i], rr = PROP_R[pr.type];
      if (!rr) continue;
      var dx = x - pr.x, dy = y - pr.y, lim = rr + r;
      if (dx * dx + dy * dy < lim * lim) return true;
    }
    return false;
  }
  function blocked(x, y, r) {
    return solidAt(x - r, y - r) || solidAt(x + r, y - r) || solidAt(x - r, y + r) || solidAt(x + r, y + r) || propBlocked(x, y, r);
  }

  /* ---------- items ---------- */
  function takeItem(it, i) {
    G.taken[G.zoneId + ':i' + i] = 1;
    AU.pickup();
    if (it.id === 'calm') { G.calm++; msg('Calm injector added. Press Q to use.'); }
    else if (it.id === 'tape') { G.tapes++; msg((TAPE_NAMES[G.zoneId] || 'Tape') + ' collected (' + G.tapes + '/3). Press TAB to hear it.'); }
    else if (it.id === 'fuse') { G.flags.fuses++; msg('Ceramic fuse (' + Math.min(3, G.flags.fuses) + '/3).'); }
    else if (it.id === 'ammo') { G.player.reserve = Math.min(24, G.player.reserve + 6); msg('Six spare rounds.'); }
    else if (it.id === 'keycard') { G.flags.keycard = true; msg('Ward keycard taken.'); }
    else if (it.id === 'revolver') { G.player.hasRevolver = true; G.player.weapon = 3; G.player.ammo = 6; msg('Revolver. Left click to fire, G to reload.'); }
    else if (it.id === 'pipe') { G.player.hasPipe = true; msg('Steel pipe. Hold R to choose a weapon.'); }
    else if (it.id === 'flashlight') { G.torch = true; msg('Flashlight on. Press F to switch it.'); }
  }

  /* ---------- doors ---------- */
  function openDoor(tx, ty) {
    if (!G.grid[ty] || G.grid[ty][tx] === '.') return false;
    G.grid[ty][tx] = '.';
    if (!G.open[G.zoneId]) G.open[G.zoneId] = {};
    G.open[G.zoneId][tx + ',' + ty] = 1;
    AU.door();
    return true;
  }
  function doorText(tx, ty) {
    var nm = (zone().doorNames || {})[tx + ',' + ty];
    return nm ? nm + ' door opens.' : 'The door opens.';
  }
  function doorAt(tx, ty, ch) {
    if (ch === 'K') {
      if (!G.flags.keycard) { AU.deny(); msg('Locked. A card reader blinks red.'); return; }
      openDoor(tx, ty); msg('The ward door opens.');
    } else if (ch === 'C') {
      openKeypad();
    } else if (ch === 'D') {
      if (openDoor(tx, ty)) msg(doorText(tx, ty));
    }
  }
  function openAhead(gx, gy) {
    if (!G.grid[gy] || G.grid[gy][gx] !== 'D') return false;
    if (openDoor(gx, gy)) msg(doorText(gx, gy));
    return true;
  }

  /* ---------- interactions ---------- */
  function targets() {
    var p = G.player, z = zone(), out = [];
    var dx = Math.cos(p.ang), dy = Math.sin(p.ang);
    function face(x, y, r) {
      var vx = x - p.x, vy = y - p.y, d = Math.sqrt(vx * vx + vy * vy);
      if (d > r) return false;
      return (vx * dx + vy * dy) / (d || 0.0001) > 0.4;
    }
    function add(x, y, label, act) {
      out.push({ d: dist({ x: x, y: y }, p), label: label, act: act });
    }

    z.items.forEach(function (it, i) {
      if (G.taken[G.zoneId + ':i' + i]) return;
      if (!face(it.x, it.y, 1.5)) return;
      add(it.x, it.y, 'Take ' + it.name, function () { takeItem(it, i); });
    });
    z.notes.forEach(function (n, i) {
      if (!face(n.x, n.y, 1.5)) return;
      add(n.x, n.y, 'Read note', function () { openNote(n, G.zoneId + ':n' + i); });
    });
    z.saves.forEach(function (s) {
      if (!face(s.x, s.y, 1.6)) return;
      add(s.x, s.y, 'Use typewriter (save)', function () { doSave(); });
    });
    z.props.forEach(function (pr, i) {
      if (!face(pr.x, pr.y, 1.7)) return;
      var a = propAction(pr, i);
      if (a) add(pr.x, pr.y, a.label, a.act);
    });

    var tx = Math.floor(p.x + dx * 0.85), ty = Math.floor(p.y + dy * 0.85);
    var ch = G.grid[ty] && G.grid[ty][tx];
    if (ch === 'K' || ch === 'C' || ch === 'D') {
      var dn = (zone().doorNames || {})[tx + ',' + ty];
      out.push({
        d: 1.2,
        label: ch === 'K' ? 'Open door with keycard' : (ch === 'C' ? 'Enter door code' : 'Open door' + (dn ? ' - ' + dn : '')),
        act: function () { doorAt(tx, ty, ch); }
      });
    }
    out.sort(function (a, b) { return a.d - b.d; });
    return out[0] || null;
  }

  function propAction(pr, i) {
    var key = G.zoneId + ':p' + i;
    switch (pr.type) {
      case 'keypad':
        return { label: 'Use keypad', act: openKeypad };
      case 'breaker':
        return {
          label: G.flags.power ? 'Breaker is on' : 'Breaker (' + Math.min(3, G.flags.fuses) + '/3 fuses)',
          act: function () {
            if (G.flags.power) { msg('The lights are already on.'); return; }
            if (G.flags.fuses < 3) { AU.deny(); msg('Three fuses are needed.'); return; }
            G.flags.power = true;
            AU.door(); AU.chime();
            msg('Power returns. The stair to the chapel is lit.');
          }
        };
      case 'candle':
        if (G.taken[key]) return { label: 'Candle is out', act: function () { msg('Cold wax.'); } };
        return {
          label: 'Put out the candle',
          act: function () {
            G.taken[key] = 1;
            G.flags.candles++;
            AU.hum(0.6);
            if (G.flags.candles >= 3) { G.flags.silence = true; msg('The Choir falls silent. The stair is open.'); AU.chime(); }
            else msg('One candle out (' + G.flags.candles + '/3).');
          }
        };
      case 'altar':
        return {
          label: 'Kneel at the altar',
          act: function () {
            if (G.flags.silence) msg('Nothing answers. The stair below is open.');
            else msg('The Choir sings louder. Three candles must go out.');
          }
        };
      case 'nora': case 'wren': case 'evidence': case 'burner':
        return { label: finalLabel(pr.type), act: function () { finalChoice(pr.type); } };
      default:
        return null;
    }
  }

  function finalLabel(t) {
    if (t === 'nora') return 'Carry Nora out';
    if (t === 'wren') return 'Carry Wren out';
    if (t === 'evidence') return 'Carry the files out';
    return 'Burn it all';
  }

  /* ---------- overlays ---------- */
  function showScreen(id, on) { var e = $(id); if (e) e.classList.toggle('hidden', !on); }

  function openNote(n, key) {
    G.mode = 'note';
    if (key) { if (!G.read) G.read = {}; G.read[key] = 1; }
    $('noteTitle').textContent = n.title;
    $('noteText').textContent = n.text;
    showScreen('screen-note', true);
    document.exitPointerLock && document.exitPointerLock();
    AU.type();
  }
  function closeNote() {
    G.mode = 'play'; showScreen('screen-note', false); lockCanvas();
  }

  var padBuf = '';
  function openKeypad() {
    G.mode = 'keypad';
    padBuf = '';
    $('padDisplay').textContent = '_ _ _';
    showScreen('screen-keypad', true);
    document.exitPointerLock && document.exitPointerLock();
  }
  function padPress(d) {
    if (padBuf.length >= 3) padBuf = '';
    padBuf += d;
    AU.type();
    $('padDisplay').textContent = padBuf.split('').concat(['_', '_', '_']).slice(0, 3).join(' ');
    if (padBuf.length === 3) {
      if (padBuf === '419') {
        G.flags.code = true;
        zone().map.forEach(function (r, y) {
          for (var x = 0; x < r.length; x++) {
            if (G.grid[y][x] === 'C') openDoor(x, y);
          }
        });
        AU.chime(); AU.door();
        closeKeypad();
        msg('The tunnel door opens.');
      } else {
        AU.deny();
        $('padDisplay').textContent = 'DENIED';
        setTimeout(function () { padBuf = ''; $('padDisplay').textContent = '_ _ _'; }, 700);
      }
    }
  }
  function closeKeypad() { G.mode = 'play'; showScreen('screen-keypad', false); lockCanvas(); }

  /* ---------- casebook ---------- */
  function readNote(key) { return !!(G.read && G.read[key]); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function tapeFound(zoneId) {
    var items = A.ZONES[zoneId].items || [];
    for (var i = 0; i < items.length; i++) if (items[i].id === 'tape') return !!G.taken[zoneId + ':i' + i];
    return false;
  }
  function storySoFar() {
    var f = G.flags, out = ['November 1994. Your sister Nora signed herself into Ashwood Sanitarium six weeks ago. Her last letter told you not to come. You came anyway.'];
    if (f.keycard) out.push('Nora is inside under the name Nora Rowan. The drug they call Calm is draining the patients one cup at a time. The Warden carries Dr. Marsh\'s keys.');
    if (G.tapes > 0) out.push('You have found ' + G.tapes + ' of Nora\'s three tapes. They are her memory, and your evidence.');
    if (f.power) out.push('The power is back. The stair to the chapel is lit.');
    if (f.silence) out.push('Three candles are out. The Choir is silent. The stair to Sublevel 4 stands open.');
    if (G.zoneId === 'sublevel') out.push('Below the chapel, Nora and Wren wait with the files and the furnace. You can carry only one thing out.');
    return out.join('\n\n');
  }
  function buildJournal() {
    var h = [], f = [], files = 0, hidden = 0;
    A.ZONE_ORDER.forEach(function (zid) {
      A.ZONES[zid].notes.forEach(function (n, idx) {
        if (!readNote(zid + ':n' + idx)) return;
        files++;
        f.push('<div class="jtitle">' + esc(n.title) + '</div><div class="jtext">' + esc(n.text) + '</div>');
      });
    });
    h.push('<div class="jsec">The Night So Far</div><div class="jbody">' + esc(storySoFar()) + '</div>');
    h.push('<div class="jsec">Tapes (' + G.tapes + '/3)</div>');
    TAPES.forEach(function (tp) {
      if (tapeFound(tp.zone)) h.push('<div class="jtitle">' + esc(tp.name) + '</div><div class="jtext">' + esc(tp.text) + '</div>');
      else h.push('<div class="jtitle">' + esc(tp.name) + '</div><div class="jdim">Not found. ' + esc(tp.hint) + '</div>');
    });
    h.push('<div class="jsec">Files (' + files + ')</div>');
    if (files) h = h.concat(f);
    else h.push('<div class="jdim">No files read yet. Notes lie on floors and desks all over Ashwood.</div>');
    h.push('<div class="jsec">People and Things</div>');
    PEOPLE.forEach(function (pp) {
      if (pp.when()) h.push('<div class="jtitle">' + esc(pp.name) + '</div><div class="jtext">' + esc(pp.text) + '</div>');
      else hidden++;
    });
    if (hidden) h.push('<div class="jdim">' + hidden + ' more entries are still hidden. Read more files.</div>');
    $('journalBody').innerHTML = h.join('');
  }
  function openJournal() {
    if (!G || G.mode !== 'play' || G.wheel) return;
    G.mode = 'journal';
    buildJournal();
    var body = $('journalBody'), box = body && body.parentNode;
    if (box && 'scrollTop' in box) box.scrollTop = 0;
    showScreen('screen-journal', true);
    document.exitPointerLock && document.exitPointerLock();
    AU.type();
  }
  function closeJournal() {
    G.mode = 'play';
    showScreen('screen-journal', false);
    lockCanvas();
  }

  function pause(on) {
    if (on) { closeWheel(); G.mode = 'paused'; showScreen('screen-pause', true); document.exitPointerLock && document.exitPointerLock(); }
    else { G.mode = 'play'; showScreen('screen-pause', false); lockCanvas(); }
  }

  /* ---------- save ---------- */
  function doSave() {
    var copy = JSON.parse(JSON.stringify(G));
    copy.mode = 'play';
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(copy)); } catch (e) { }
    AU.type(); AU.chime();
    msg('Saved. The ribbon winds back.');
  }
  function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }
  function doLoad() {
    var raw = null;
    try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { }
    if (!raw) { begin(true); return; }
    var s = JSON.parse(raw);
    G = newState();
    Object.keys(s).forEach(function (k) { G[k] = s[k]; });
    G.player.reserve = G.player.reserve || 0;
    G.read = G.read || {}; G.intro = null;
    G.mode = 'play'; G.grid = null;
    loadZone(G.zoneId, { x: G.player.x, y: G.player.y, ang: G.player.ang });
    startLoop();
  }

  function endings() {
    try { return JSON.parse(localStorage.getItem(END_KEY) || '{}'); } catch (e) { return {}; }
  }
  function unlockEnding(k) {
    var e = endings(); e[k] = 1;
    try { localStorage.setItem(END_KEY, JSON.stringify(e)); } catch (err) { }
  }

  var ENDINGS = {
    A: { name: 'A - QUIET', text: 'The numbness takes the last of the colour. Ell walks out of Ashwood with clean hands and no memory of the way.\n\nSomewhere below, Nora keeps singing the song from the tape. The Warden closes the gate behind her. Nobody was saved. Nobody was hurt.\n\nThe snow covers the road before morning.\n\nNumbness is the quiet ending.' },
    B: { name: 'B - ASH', text: 'The furnace in Sublevel 4 burns hot and clean. Files, tapes, the whole rotten record of Ashwood goes to ash. The fire climbs the stair and reaches the ward by dawn.\n\nNo one will ever prove what Dr. Marsh did here. No one will ever hear Nora\'s tapes. Wren does not come out, and Nora does not come home.\n\nEll watches it burn, and does not look away.' },
    C: { name: 'C - WITNESS', text: 'Ell carries Wren up the stair and out into the snow, her tapes buttoned inside her coat. Wren weighs nothing. She talks the whole way.\n\nThe story goes to a newspaper in Montpelier. The Marsh files are printed page by page. Ashwood is closed, then torn down, then denied.\n\nWren testifies. Dr. Marsh is never found. Nora does not come home.\n\nThe Choir keeps singing in the dark until the walls come down.' },
    D: { name: 'D - LULLABY', text: 'All three tapes. All three candles out. Every soul left breathing behind her. No Calm in her blood.\n\nEll takes Nora\'s hand and sings the song from the third tape. Nora\'s lips move. The Choir in the dark hums along, one voice at a time, until the chapel is quiet.\n\nThe Warden stands in the doorway and lets them pass.\n\nAt dawn two sisters walk down the road from Ashwood. For the first time since 1994, the sanitarium is quiet for the right reason.\n\nThis is the true ending.' }
  };

  function finalChoice(type) {
    G.carry = type;
    var key;
    if (G.player.numbness >= 65) key = 'A';
    else if (type === 'burner' || type === 'evidence') key = 'B';
    else if (type === 'wren' && G.tapes >= 2) key = 'C';
    else if (type === 'nora' && G.tapes === 3 && G.player.numbness < 30 && G.mercy >= 6) key = 'D';
    else key = 'B';
    showEnding(key);
  }

  function showEnding(key) {
    G.mode = 'end';
    unlockEnding(key);
    $('endName').textContent = ENDINGS[key].name;
    $('endText').textContent = ENDINGS[key].text;
    showScreen('screen-end', true);
    document.exitPointerLock && document.exitPointerLock();
    AU.lullaby();
  }

  /* ---------- weapons ---------- */
  function livingEnemies() {
    return rtEnemies().filter(function (e) { return !e.dead; });
  }
  function rayHit(ex, ey, r) {
    var p = G.player;
    var dx = Math.cos(p.ang), dy = Math.sin(p.ang);
    var vx = ex - p.x, vy = ey - p.y;
    var t = vx * dx + vy * dy;
    if (t < 0.2 || t > 14) return null;
    var perp = Math.abs(vx * dy - vy * dx);
    return perp < r ? t : null;
  }

  function fire() {
    var p = G.player, w = WEAPON_DEFS[p.weapon] || WEAPON_DEFS[1];
    if (w.kind === 'gun') {
      if (p.ammo <= 0) { AU.deny(); msg('Empty. Press G to reload if you have spare rounds.'); return; }
      p.ammo--;
      AU.gun();
      G.atkT = 1; G.atkMax = w.anim;
      G.noiseT = 1;
      var best = null, bt = 99;
      livingEnemies().forEach(function (e) {
        var t = rayHit(e.x, e.y, e.type === 'warden' ? 0.5 : 0.38);
        if (t && t < bt) { bt = t; best = e; }
      });
      if (best) damageEnemy(best, w.dmg);
    } else {
      AU.knife();
      G.atkT = 1; G.atkMax = w.anim;
      G.noiseT = w.noise;
      livingEnemies().forEach(function (e) {
        if (dist(e, p) < w.range + 0.1 && rayHit(e.x, e.y, 0.8)) damageEnemy(e, w.dmg);
      });
    }
  }

  function damageEnemy(e, dmg) {
    AU.hit();
    if (e.type === 'warden') {
      e.stun = 2.4; AU.scream(); msg('The Warden staggers. It cannot die.');
      return;
    }
    e.hp -= dmg;
    e.alert = true;
    if (e.hp <= 0) { e.dead = true; e.alert = false; msg('It stops moving.'); }
  }

  function reload() {
    var p = G.player;
    if (!p.hasRevolver) { msg('No sidearm to reload.'); return; }
    if (p.ammo >= 6) { msg('Cylinder is full.'); return; }
    if (p.reserve <= 0) { AU.deny(); msg('No spare rounds.'); return; }
    var need = 6 - p.ammo, take = Math.min(need, p.reserve);
    p.ammo += take; p.reserve -= take;
    AU.type();
    msg('Reloaded. ' + p.reserve + ' spare.');
  }

  /* ---------- weapon wheel ---------- */
  function markWheel() {
    var list = $('wheelList'); if (!list) return;
    var rows = list.children;
    for (var i = 0; i < rows.length; i++) rows[i].classList.toggle('sel', rows[i]._wid === G.wheelSel);
  }
  function renderWheel() {
    var w = $('wheel'), list = $('wheelList');
    if (!w || !list) return;
    list.innerHTML = '';
    ownedWeapons().forEach(function (id) {
      var d = WEAPON_DEFS[id], row = document.createElement('div');
      row.className = 'wrow';
      row._wid = id;
      row.innerHTML = '<b>' + d.name + '</b><span>' + d.desc + '</span>';
      list.appendChild(row);
    });
    markWheel();
    w.classList.remove('hidden');
  }
  function openWheel() {
    if (!G || G.mode !== 'play' || G.wheel) return;
    G.wheel = true; G.wheelSel = G.player.weapon; G.wheelAcc = 0;
    renderWheel();
    AU.type();
  }
  function closeWheel() {
    G.wheel = false;
    var w = $('wheel'); if (w) w.classList.add('hidden');
  }
  function equipWheel() {
    if (!G || !G.wheel) return;
    var sel = G.wheelSel;
    closeWheel();
    if (ownedWeapons().indexOf(sel) >= 0) {
      G.player.weapon = sel;
      G.atkT = 0;
      msg(WEAPON_DEFS[sel].name);
      AU.type();
    }
  }
  function cycleWheel(dir) {
    var list = ownedWeapons(), i = list.indexOf(G.wheelSel);
    if (i < 0) i = 0;
    G.wheelSel = list[(i + dir + list.length) % list.length];
    markWheel();
    AU.type();
  }

  /* ---------- enemies ---------- */
  function updateEnemies(dt) {
    var p = G.player, z = zone();
    var noise = G.noiseT > 0 ? 1 : (G.crouch ? 0.16 : (G.moving ? 0.55 : 0.12));
    var list = rtEnemies();
    var nearest = 99;
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.dead) continue;
      var d = dist(e, p);
      nearest = Math.min(nearest, d);
      if (e.stun > 0) { e.stun -= dt; continue; }
      var hear = 1.8 + noise * 4.5;
      var warden = e.type === 'warden';
      if (warden) hear = 7;
      if (!e.alert && d < hear) { e.alert = true; }
      if (e.type === 'choir' && G.flags.silence) { e.alert = false; }
      if (!e.alert) continue;
      e.ang = Math.atan2(p.y - e.y, p.x - e.x);

      if (e.cd > 0) e.cd -= dt;
      var speed = warden ? 1.35 : (e.type === 'choir' ? 0.8 : 1.15);

      if (d > 0.85) {
        var ang = Math.atan2(p.y - e.y, p.x - e.x);
        var nx = e.x + Math.cos(ang) * speed * dt;
        var ny = e.y + Math.sin(ang) * speed * dt;
        if (!blocked(nx, e.y, 0.28)) e.x = nx;
        else if (!blocked(e.x, ny, 0.28)) e.y = ny;
        else { e.x += Math.cos(ang + 1.2) * speed * dt * 0.6; e.y += Math.sin(ang + 1.2) * speed * dt * 0.6; }
      } else if (e.cd <= 0) {
        var dmg = warden ? 12 : (e.type === 'choir' ? 5 : 8);
        hurtPlayer(dmg, e);
        e.cd = 2.0;
        var push = Math.atan2(p.y - e.y, p.x - e.x);
        if (!blocked(p.x + Math.cos(push) * 0.5, p.y + Math.sin(push) * 0.5, 0.2)) {
          p.x += Math.cos(push) * 0.5; p.y += Math.sin(push) * 0.5;
        }
        if (e.type === 'choir') AU.scream();
      }
      if (e.type === 'choir' && d < 7) {
        e.cryT -= dt;
        if (e.cryT <= 0) { AU.hum(1); e.cryT = 3.5; }
      }
    }
    G.tensionT -= dt;
    if (G.tensionT <= 0) {
      G.tensionT = 0.5;
      AU.setTension(clamp(1 - nearest / 11, 0, 1));
    }
  }

  function hurtPlayer(d, e) {
    var p = G.player;
    p.health -= d;
    p.numbness = clamp(p.numbness + 1.5, 0, 100);
    G.hurt = 0.8;
    AU.hurt();
    if (p.health <= 0) die();
  }

  function die() {
    G.player.health = 0;
    G.mode = 'dead';
    showScreen('screen-dead', true);
    document.exitPointerLock && document.exitPointerLock();
    AU.scream();
  }
  function respawn() {
    G.player.health = 60;
    G.player.numbness = clamp(G.player.numbness + 3, 0, 100);
    showScreen('screen-dead', false);
    G.mode = 'play';
    var init = zone().enemies;
    rtEnemies().forEach(function (e, i) {
      if (e.dead) return;
      e.x = init[i].x; e.y = init[i].y;
      e.alert = false; e.stun = 0; e.cd = 0;
    });
    loadZone(G.zoneId, null);
    lockCanvas();
  }

  /* ---------- exits ---------- */
  function checkExit() {
    var p = G.player, z = zone();
    var gx = Math.floor(p.x), gy = Math.floor(p.y);
    var ch = G.grid[gy] && G.grid[gy][gx];
    if (ch !== 'X') return;
    var ex = (z.exits || []).filter(function (e) {
      return Math.abs(e.x - (gx + 0.5)) < 1.2 && Math.abs(e.y - (gy + 0.5)) < 1.2;
    })[0];
    if (!ex) return;
    if (ex.need) {
      var ok = ex.need === 'power' ? G.flags.power : G.flags.silence;
      if (!ok) {
        msg(ex.need === 'power' ? 'The stair is dark. Restore the power in hydrotherapy.' : 'The Choir holds the stair shut. Put out the three candles.');
        var back = p.ang + Math.PI;
        p.x += Math.cos(back) * 0.45; p.y += Math.sin(back) * 0.45;
        return;
      }
    }
    // mercy: living enemies left behind
    rtEnemies().forEach(function (e) {
      if (!e.dead && !e.counted) { e.counted = true; G.mercy++; }
    });
    AU.door();
    loadZone(ex.to, ex.spawn);
  }

  /* ---------- input ---------- */
  function key(e, down) {
    var c = e.code;
    keys[c] = down;
    if (!down) {
      if (c === 'KeyR' && G && G.wheel) equipWheel();
      return;
    }
    if (c === 'Escape') {
      if (G && G.mode === 'note') { closeNote(); return; }
      if (G && G.mode === 'keypad') { closeKeypad(); return; }
      if (G && G.mode === 'journal') { closeJournal(); return; }
      if (G && G.mode === 'play') { pause(true); return; }
      if (G && G.mode === 'paused') { pause(false); return; }
    }
    if (c === 'Tab' || c === 'KeyJ') {
      if (e.preventDefault) e.preventDefault();
      if (e.repeat) return;
      if (G && G.mode === 'journal') closeJournal();
      else if (G && G.mode === 'play' && !G.wheel) openJournal();
      return;
    }
    if (!G || G.mode !== 'play') return;
    if (G.wheel) {
      if (c === 'ArrowUp' || c === 'ArrowLeft') cycleWheel(-1);
      else if (c === 'ArrowDown' || c === 'ArrowRight') cycleWheel(1);
      else if (c === 'Digit1' || c === 'Digit2' || c === 'Digit3') {
        var wid0 = +c.slice(5);
        if (ownedWeapons().indexOf(wid0) >= 0) { G.wheelSel = wid0; markWheel(); }
      }
      return;
    }
    if (c === 'KeyR') { openWheel(); return; }
    if (c === 'KeyE') {
      var t = targets();
      if (t) t.act();
    } else if (c === 'KeyQ') {
      if (G.calm > 0) {
        G.calm--;
        G.player.health = Math.min(100, G.player.health + 30);
        G.player.numbness = clamp(G.player.numbness + 12, 0, 100);
        AU.inject();
        msg('Calm enters the blood. The room loses its colour.');
      } else msg('No calm injectors.');
    } else if (c === 'KeyF') {
      G.torch = !G.torch;
      AU.type();
    } else if (c === 'KeyG') {
      reload();
    } else if (c === 'Digit1' || c === 'Digit2' || c === 'Digit3') {
      var wid = +c.slice(5);
      if (ownedWeapons().indexOf(wid) >= 0) {
        G.player.weapon = wid; G.atkT = 0; msg(WEAPON_DEFS[wid].name);
      } else msg('You do not have that weapon yet.');
    }
  }

  function lockCanvas() {
    if (cv && cv.requestPointerLock && G && G.mode === 'play') {
      try {
        var pr = cv.requestPointerLock();
        if (pr && pr.catch) pr.catch(function () { if (G) G.noLock = true; });
      } catch (e) { if (G) G.noLock = true; }
    }
  }

  /* ---------- update ---------- */
  function update(dt) {
    G.frame++;
    if (G.hurt > 0) G.hurt -= dt * 1.6;
    if (G.atkT > 0) G.atkT = Math.max(0, G.atkT - dt / Math.max(0.1, G.atkMax));
    if (G.msgT > 0) G.msgT -= dt;
    if (bannerT > 0) {
      bannerT -= dt;
      if (bannerT <= 0) { $('zoneBanner').style.opacity = 0; var zl = $('zoneLine'); if (zl) zl.style.opacity = 0; }
    }
    if (G.mode !== 'play') return;
    if (G.wheel) { updateHUD(); return; }

    var p = G.player, z = zone();
    if (G.intro && G.intro.length && G.msgT <= 0) msg(G.intro.shift());
    G.crouch = !!keys['KeyC'];
    if (keys['ArrowLeft']) p.ang -= 2.1 * dt;
    if (keys['ArrowRight']) p.ang += 2.1 * dt;

    var fwd = (keys['KeyW'] ? 1 : 0) - (keys['KeyS'] ? 1 : 0);
    var str = (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0);
    G.moving = !!(fwd || str);
    var speed = G.crouch ? 0.95 : (aim ? 1.2 : 1.9);
    if (G.moving) {
      var len = Math.sqrt(fwd * fwd + str * str);
      fwd /= len; str /= len;
      var dx = (Math.cos(p.ang) * fwd + Math.cos(p.ang + Math.PI / 2) * str) * speed * dt;
      var dy = (Math.sin(p.ang) * fwd + Math.sin(p.ang + Math.PI / 2) * str) * speed * dt;
      if (!blocked(p.x + dx, p.y, 0.2)) p.x += dx;
      else if (dx) openAhead(Math.floor(p.x + (dx > 0 ? 0.62 : -0.62)), Math.floor(p.y));
      if (!blocked(p.x, p.y + dy, 0.2)) p.y += dy;
      else if (dy) openAhead(Math.floor(p.x), Math.floor(p.y + (dy > 0 ? 0.62 : -0.62)));
      G.stepT += speed * dt;
      if (G.stepT > 1.05) { G.stepT = 0; AU.step(G.crouch); }
      G.bob += speed * dt * 4.2;
    } else {
      G.bob += dt * 0.7;
    }

    if (G.noiseT > 0) G.noiseT -= dt;

    // numbness creep
    p.numbness = clamp(p.numbness + dt * (p.health < 35 ? 0.02 : 0.006), 0, 100);

    updateEnemies(dt);
    markSeen();
    checkExit();
    updateHUD();
  }

  function objectiveText() {
    var f = G.flags, p = G.player;
    if (G.zoneId === 'lobby') return 'Get into the East Wing. Find the ward keycard.';
    if (G.zoneId === 'eastwing') {
      if (!f.keycard) return 'Find the ward keycard in the intake room.';
      if (G.tapes < 1) return 'Take Tape 1 from the records room.';
      return 'Follow the corridor south-east to the greenhouse.';
    }
    if (G.zoneId === 'greenhouse') {
      if (!p.hasRevolver) return 'Take the revolver from the glasshouse.';
      if (!f.code) return 'Open the tunnel door. The grower\'s note holds the code.';
      return 'Follow the tunnel east to hydrotherapy.';
    }
    if (G.zoneId === 'hydro') {
      if (f.fuses < 3) return 'Find three ceramic fuses for the breaker (' + f.fuses + '/3).';
      if (!f.power) return 'Set the breaker on the east wall.';
      return 'Go south to the chapel.';
    }
    if (G.zoneId === 'chapel') {
      if (f.candles < 3) return 'Put out the three candles (' + f.candles + '/3).';
      return 'Take the stair north to Sublevel 4.';
    }
    return 'Carry one thing out of Ashwood. Choose well.';
  }

  function updateHUD() {
    var p = G.player;
    $('hpFill').style.width = clamp(p.health, 0, 100) + '%';
    $('calmFill').style.width = clamp(p.numbness, 0, 100) + '%';
    $('ammo').textContent = p.weapon === 3 ? (p.ammo + (p.reserve ? '+' + p.reserve : '')) : '--';
    $('weapon').textContent = (WEAPON_DEFS[p.weapon] || WEAPON_DEFS[1]).name;
    var obj = $('objective');
    if (obj) obj.innerHTML = '<b>TASK</b> ' + objectiveText();
    $('tapes').textContent = G.tapes + '/3';
    $('calmCount').textContent = 'x' + G.calm;
    $('mercy').textContent = G.mercy;
    $('mercyRow').classList.toggle('hidden', G.mercy <= 0);
    var t = G.mode === 'play' ? targets() : null;
    var hint = '';
    if (t) hint = '[E] ' + t.label;
    else if (G.mode === 'play' && document.pointerLockElement !== cv) hint = 'CLICK TO TAKE CONTROL';
    $('prompt').textContent = hint;
    var sub = G.msgT > 0 ? G.msg : '';
    $('subtitle').textContent = sub;
    $('subtitle').style.opacity = sub ? 1 : 0;
    document.body.classList.toggle('aiming', aim);
  }

  function draw() {
    E.draw({
      zone: zone(), grid: G.grid, player: G.player, sprites: sprites(),
      numbness: G.player.numbness, hurt: Math.max(0, G.hurt), torch: G.torch,
      weapon: G.player.weapon,
      aiming: aim, pitch: (G.player.look || 0) + Math.sin(G.bob) * 1.5, swing: G.atkT, frame: G.frame,
      minimap: true, seen: G.seen[G.zoneId]
    });
  }

  function sprites() {
    var z = zone(), out = [];
    var ids = G.zoneId;
    z.items.forEach(function (it, i) {
      if (G.taken[ids + ':i' + i]) return;
      var sp = ITEM_SPR[it.id] || ['item', 0.3, 0.55];
      var o = { x: it.x, y: it.y, tex: sp[0], col: sp[0] === 'item' ? ITEM_COL[it.id] : undefined, scale: sp[1], wide: sp[2] };
      o.face = fixedFace(it); o.hw = CARD_W * sp[1] * sp[2];
      out.push(o);
    });
    z.notes.forEach(function (n) {
      var o = { x: n.x, y: n.y, tex: 'note', scale: 0.38, wide: 0.66 };
      o.face = fixedFace(n); o.hw = CARD_W * 0.38 * 0.66;
      out.push(o);
    });
    z.props.forEach(function (pr, i) {
      if (pr.type === 'candle' && G.taken[ids + ':p' + i]) return;
      var s = PROP_SPRITE[pr.type] || ['box'];
      var sc = pr.scale || PROP_SCALE[pr.type] || 0.6;
      var wd = PROP_WIDE[pr.type] || 0.7;
      var hang = PROP_HANG[pr.type] || 0;
      // wall pieces stay at a fixed height on the wall, even in tall rooms
      var sp = {
        x: pr.x, y: pr.y, tex: s[0], col: s[1],
        scale: sc, wide: wd,
        hang: hang
      };
      if (pr.type === 'nora' || pr.type === 'wren') {
        sp.back = CHAR_BACK[pr.type];
        sp.face = fixedFace(pr);
        sp.hw = CARD_W * sc * wd;
      } else if (WALL_PROP[pr.type]) {
        var wa = wallAnchor(pr, sc, wd);
        if (wa) sp.wall = wa;
      } else if (!ROUND_PROP[pr.type]) {
        sp.face = fixedFace(pr);
        sp.hw = CARD_W * sc * wd;
      }
      out.push(sp);
    });
    (z.exits || []).forEach(function (ex) {
      out.push({ x: ex.x, y: ex.y, tex: 'exitGlow', scale: 1.15, wide: 0.95 });
    });
    z.saves.forEach(function (sv, i) {
      var o = { x: sv.x, y: sv.y, tex: 'typewriter', scale: 0.64, wide: 0.95 };
      o.face = fixedFace(sv); o.hw = CARD_W * 0.64 * 0.95;
      out.push(o);
    });
    rtEnemies().forEach(function (e) {
      if (e.dead) return;
      var sc = e.type === 'warden' ? 1.16 : 1.02;
      var wd = e.type === 'warden' ? 0.72 : (e.type === 'choir' ? 0.62 : 0.58);
      out.push({
        x: e.x, y: e.y, tex: e.type, back: e.type + '_back', face: e.ang,
        scale: sc, wide: wd, hw: CARD_W * sc * wd
      });
    });
    var p = G.player;
    out.forEach(function (s) {
      s.yoff = 0.5 - (s.scale || 1) * 0.5 + 0.02 - (s.hang || 0);
      if (typeof s.face === 'number') makeCard(s, p);
    });
    return out;
  }

  /* ---------- loop ---------- */
  function loop(t) {
    if (!G) return;
    var dt = Math.min(0.05, (t - lastT) / 1000 || 0.016);
    lastT = t;
    if (G.mode === 'dead') {
      G.deadT += dt;
      if (G.deadT > 1.6) { G.deadT = 0; respawn(); }
    }
    update(dt);
    if (G.mode !== 'title') draw();
    requestAnimationFrame(loop);
  }

  function startLoop() {
    lastT = performance.now();
    if (!started) { started = true; requestAnimationFrame(loop); }
  }

  /* ---------- boot ---------- */
  function begin(fresh) {
    G = newState();
    loadZone('lobby', null);
    G.intro = [
      'Ashwood Sanitarium. November 1994.',
      'Your sister Nora signed herself in six weeks ago.',
      'Her last letter said: do not come looking for me.',
      'You came anyway.'
    ];
    G.mode = 'play';
    var wl = $('wheel'); if (wl) wl.classList.add('hidden');
    showScreen('screen-title', false);
    showScreen('screen-end', false);
    showScreen('screen-pause', false);
    showScreen('screen-note', false);
    showScreen('screen-keypad', false);
    AU.unlock(); AU.start();
    startLoop();
    lockCanvas();
  }

  function refreshTitle() {
    var e = endings();
    ['A', 'B', 'C', 'D'].forEach(function (k) {
      var el = $('slot' + k);
      el.classList.toggle('found', !!e[k]);
    });
    var c = $('btnContinue');
    c.classList.toggle('hidden', !hasSave());
  }

  function init() {
    cv = $('game');
    E.init(cv);
    G = newState();
    G.mode = 'title';
    var z = A.ZONES.lobby;
    G.grid = z.map.map(function (r) { return r.split(''); });
    G.zoneId = 'lobby';
    G.player.x = 7.5; G.player.y = 11.5; G.player.ang = -Math.PI / 2;
    G.seen.lobby = {};
    rtEnemies();

    refreshTitle();
    updateHUD();

    $('btnBegin').onclick = function () { begin(true); };
    $('btnContinue').onclick = function () { doLoad(); };
    $('btnResume').onclick = function () { pause(false); };
    $('btnTitle').onclick = function () {
      showScreen('screen-pause', false);
      G.mode = 'title';
      showScreen('screen-title', true);
      refreshTitle();
      document.exitPointerLock && document.exitPointerLock();
    };
    $('btnEndBack').onclick = function () {
      showScreen('screen-end', false);
      G.mode = 'title';
      showScreen('screen-title', true);
      refreshTitle();
    };
    $('muteBtn').onclick = function () {
      var m = AU.toggleMute();
      $('muteBtn').textContent = m ? 'SOUND OFF' : 'SOUND ON';
    };
    var pad = $('padKeys');
    if (pad) {
      '1234567890'.split('').forEach(function (d) {
        var b = document.createElement('button');
        b.textContent = d;
        b.onclick = function () { padPress(d); };
        pad.appendChild(b);
      });
    }

    document.addEventListener('pointerlockerror', function () { if (G) G.noLock = true; });

    cv.addEventListener('click', function () {
      if (G.mode !== 'play' || G.wheel) return;
      if (document.pointerLockElement !== cv && !G.noLock) { lockCanvas(); return; }
      fire();
    });
    cv.addEventListener('mousedown', function (ev) {
      if (G.mode !== 'play' || G.wheel) return;
      if (ev.button === 2) { aim = true; }
    });
    window.addEventListener('mouseup', function (ev) { if (ev.button === 2) aim = false; });
    cv.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    document.addEventListener('mousemove', function (ev) {
      if (!G || G.mode !== 'play') return;
      if (G.wheel) {
        G.wheelAcc += (ev.movementX || 0) + (ev.movementY || 0);
        if (Math.abs(G.wheelAcc) > 110) {
          cycleWheel(G.wheelAcc > 0 ? 1 : -1);
          G.wheelAcc = 0;
        }
        return;
      }
      G.player.ang += (ev.movementX || 0) * 0.0022;
      G.player.look = clamp((G.player.look || 0) - (ev.movementY || 0) * 1.15, -96, 96);
    });
    document.addEventListener('pointerlockchange', function () {
      if (G && G.mode === 'play' && document.pointerLockElement !== cv && !G.noLock) pause(true);
    });
    window.addEventListener('wheel', function (ev) {
      if (!G || G.mode !== 'play' || !G.wheel) return;
      ev.preventDefault();
      cycleWheel(ev.deltaY > 0 ? 1 : -1);
    }, { passive: false });

    var vols = document.querySelectorAll ? document.querySelectorAll('.volSlider') : [];
    function setVol(v) {
      AU.setVolume(v / 100);
      for (var i = 0; i < vols.length; i++) {
        vols[i].value = String(Math.round(AU.getVolume() * 100));
        var lab = vols[i].parentNode && vols[i].parentNode.querySelector('.volVal');
        if (lab) lab.textContent = String(Math.round(AU.getVolume() * 100));
      }
      var mb = $('muteBtn');
      if (mb) mb.textContent = AU.isMuted() ? 'SOUND OFF' : 'SOUND ON';
    }
    for (var vi = 0; vi < vols.length; vi++) {
      (function (sl) {
        sl.value = String(Math.round(AU.getVolume() * 100));
        sl.addEventListener('input', function () { setVol(+sl.value); });
      })(vols[vi]);
    }
    setVol(AU.getVolume() * 100);
    window.addEventListener('keydown', function (e) { key(e, true); });
    window.addEventListener('keyup', function (e) { key(e, false); });
    window.addEventListener('blur', function () {
      keys = {}; aim = false;
      if (G && G.wheel) equipWheel();
    });

    startLoop();
    if (location.hash === '#play') setTimeout(function () { begin(true); }, 60);
  }

  A.Game = { init: init, state: function () { return G; } };
  A.Game._test = {
    loadZone: loadZone, update: update, draw: draw, targets: targets,
    begin: begin, save: doSave, load: doLoad, finalChoice: finalChoice, key: key,
    blocked: blocked, doorAt: doorAt, reload: reload, openJournal: openJournal, closeJournal: closeJournal, propsR: PROP_R,
    give: function (id) {
      var p = G.player;
      if (id === 'revolver') { p.hasRevolver = true; p.weapon = 3; p.ammo = 6; p.reserve = 6; }
      if (id === 'pipe') { p.hasPipe = true; }
      if (id === 'ammo') { p.reserve = Math.min(24, p.reserve + 6); }
      return { weapon: p.weapon, hasPipe: p.hasPipe, hasRevolver: p.hasRevolver };
    }
  };
  window.addEventListener('load', init);
})();
