/* ASHWOOD 3D - game state, items, doors, notes, keypad, endings */
(function () {
  var A = window.ASH, W3 = window.W3;
  var A3 = window.A3 = {};
  var G = null, padBuf = '';
  var SAVE_END = 'ashwood3d.endings.v1';

  function $(id) { return document.getElementById(id); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function dist(a, b) { var dx = a.x - b.x, dz = a.y - b.y; return Math.sqrt(dx * dx + dz * dz); }
  function msg(t) { G.msg = t; G.msgT = 3.2; }
  A3.msg = msg;
  A3.state = function () { return G; };
  A3.handle = null; A3.E = [];

  var TAPE_NAMES = { eastwing: 'Tape 1: Intake', greenhouse: 'Tape 2: The Choir', chapel: 'Tape 3: Nora' };
  var ZONE_INTRO = {
    lobby: 'Ashwood Sanitarium. The front door is chained behind you.',
    eastwing: 'East Wing. The ones who signed in for rest.',
    greenhouse: 'The greenhouse. Something is still growing in the dark.',
    hydro: 'Hydrotherapy. The tiles are wet.',
    chapel: 'The Choir Chapel. They are singing.',
    sublevel: 'Sublevel 4. Where the ones who never signed out are kept.'
  };
  A3.ENDINGS = {
    A: { name: 'A - QUIET', text: 'The numbness takes the last of the colour. Ell walks out of Ashwood with clean hands and no memory of the way.\n\nSomewhere below, Nora keeps singing the song from the tape. The Warden closes the gate behind her. Nobody was saved. Nobody was hurt.\n\nThe snow covers the road before morning.\n\nNumbness is the quiet ending.' },
    B: { name: 'B - ASH', text: 'The furnace in Sublevel 4 burns hot and clean. Files, tapes, the whole rotten record of Ashwood goes to ash. The fire climbs the stair and reaches the ward by dawn.\n\nNo one will ever prove what Dr. Marsh did here. No one will ever hear Nora\'s tapes. Wren does not come out, and Nora does not come home.\n\nEll watches it burn, and does not look away.' },
    C: { name: 'C - WITNESS', text: 'Ell carries Wren up the stair and out into the snow, her tapes buttoned inside her coat. Wren weighs nothing. She talks the whole way.\n\nThe story goes to a newspaper in Montpelier. The Marsh files are printed page by page. Ashwood is closed, then torn down, then denied.\n\nWren testifies. Dr. Marsh is never found. Nora does not come home.\n\nThe Choir keeps singing in the dark until the walls come down.' },
    D: { name: 'D - LULLABY', text: 'All three tapes. All three candles out. Every soul left breathing behind her. No Calm in her blood.\n\nEll takes Nora\'s hand and sings the song from the third tape. Nora\'s lips move. The Choir in the dark hums along, one voice at a time, until the chapel is quiet.\n\nThe Warden stands in the doorway and lets them pass.\n\nAt dawn two sisters walk down the road from Ashwood. For the first time since 1994, the sanitarium is quiet for the right reason.\n\nThis is the true ending.' }
  };

  function newState() {
    return {
      mode: 'title', zoneId: 'lobby', grid: null,
      player: { x: 7.5, y: 11.5, ang: -Math.PI / 2, pitch: 0, health: 100, numbness: 14, ammo: 0, reserve: 0, weapon: 1, hasRevolver: false, hasPipe: false },
      calm: 0, tapes: 0, mercy: 0, read: {}, intro: [],
      flags: { keycard: false, code: false, fuses: 0, power: false, silence: false, candles: 0 },
      taken: {}, open: {}, enemies: {},
      bob: 0, hurt: 0, noiseT: 0, stepT: 0, msg: '', msgT: 0,
      torch: false, hasTorch: false, deadT: 0, carry: null, ending: null,
      atkT: 0, atkMax: 1, aiming: false, noLock: false
    };
  }
  A3.newState = newState;
  function zone() { return A.ZONES[G.zoneId]; }

  function rtEnemies() {
    if (!G.enemies[G.zoneId]) {
      G.enemies[G.zoneId] = zone().enemies.map(function (e) {
        var face = e.ang;
        if (face === undefined) face = e.type === 'choir' ? Math.PI / 2 : ((e.x * 1.3 + e.y * 2.1) % 6.2832);
        return {
          x: e.x, y: e.y, type: e.type, ang: face,
          hp: e.type === 'warden' ? 300 : (e.type === 'choir' ? 80 : 70),
          alert: false, dead: false, stun: 0, cd: 0, counted: false
        };
      });
    }
    return G.enemies[G.zoneId];
  }
  A3.rtEnemies = rtEnemies;

  function solidAt(x, y) {
    var gx = Math.floor(x), gy = Math.floor(y);
    if (!G.grid[gy] || !G.grid[gy][gx]) return true;
    var ch = G.grid[gy][gx];
    return ch === '#' || ch === 'K' || ch === 'C' || ch === 'D';
  }
  function propBlocked(x, y, r) {
    var z = zone();
    if (!z || !z.props) return false;
    for (var i = 0; i < z.props.length; i++) {
      var pr = z.props[i], rr = W3.PROP_R[pr.type];
      if (!rr) continue;
      var dx = x - pr.x, dz = y - pr.y, lim = rr + r;
      if (dx * dx + dz * dz < lim * lim) return true;
    }
    return false;
  }
  function blockedAt(x, y, r) {
    return solidAt(x - r, y - r) || solidAt(x + r, y - r) || solidAt(x - r, y + r) || solidAt(x + r, y + r) || propBlocked(x, y, r);
  }
  A3.blocked = blockedAt;

  function loadZone(id, spawn) {
    G.zoneId = id;
    var z = A.ZONES[id];
    G.grid = z.map.map(function (r) { return r.split(''); });
    var od = G.open[id] || {};
    Object.keys(od).forEach(function (k) {
      var xy = k.split(',');
      if (G.grid[+xy[1]]) G.grid[+xy[1]][+xy[0]] = '.';
    });
    var s = spawn || z.spawn;
    G.player.x = s.x; G.player.y = s.y; G.player.ang = s.ang; G.player.pitch = 0;
    rtEnemies();
    if (A3.setZone) A3.setZone(id);
    banner(z.name, ZONE_INTRO[id] || '');
  }
  A3.loadZone = loadZone;

  var bannerT = 0;
  function banner(t, line) {
    var b = $('zoneBanner'), l = $('zoneLine');
    if (!b) return;
    b.textContent = t; b.style.opacity = 1;
    if (l) { l.textContent = line || ''; l.style.opacity = line ? 1 : 0; }
    bannerT = line ? 4.6 : 2.6;
  }
  A3.tickBanner = function (dt) {
    if (bannerT > 0) {
      bannerT -= dt;
      if (bannerT <= 0) {
        var b = $('zoneBanner'), l = $('zoneLine');
        if (b) b.style.opacity = 0; if (l) l.style.opacity = 0;
      }
    }
  };

  /* ---------- items ---------- */
  function takeItem(it, i) {
    G.taken[G.zoneId + ':i' + i] = 1;
    if (it.id === 'calm') { G.calm++; msg('Calm injector added. Press Q to use.'); }
    else if (it.id === 'tape') { G.tapes++; msg((TAPE_NAMES[G.zoneId] || 'Tape') + ' collected (' + G.tapes + '/3).'); }
    else if (it.id === 'fuse') { G.flags.fuses++; msg('Ceramic fuse (' + Math.min(3, G.flags.fuses) + '/3).'); }
    else if (it.id === 'ammo') { G.player.reserve = Math.min(24, G.player.reserve + 6); msg('Six spare rounds.'); }
    else if (it.id === 'keycard') { G.flags.keycard = true; msg('Ward keycard taken.'); }
    else if (it.id === 'revolver') { G.player.hasRevolver = true; G.player.weapon = 3; G.player.ammo = 6; msg('Revolver. Left click to fire, G to reload.'); }
    else if (it.id === 'pipe') { G.player.hasPipe = true; msg('Steel pipe. Press 2 to hold it.'); }
    else if (it.id === 'flashlight') { G.torch = true; G.hasTorch = true; msg('Flashlight on. Press F to switch it.'); }
    if (window.S3) S3.pickup(it.id);
    if (A3.handle) {
      A3.handle.items.forEach(function (h) {
        if (h.i === i) { h.holder.visible = false; }
      });
    }
    if (A3.weaponChanged) A3.weaponChanged();
  }

  /* ---------- doors ---------- */
  function openDoor(tx, ty) {
    if (!G.grid[ty] || G.grid[ty][tx] === '.') return false;
    G.grid[ty][tx] = '.';
    if (!G.open[G.zoneId]) G.open[G.zoneId] = {};
    G.open[G.zoneId][tx + ',' + ty] = 1;
    if (A3.handle) W3.openDoorVisual(A3.handle, tx, ty);
    if (window.S3) S3.door('open');
    return true;
  }
  function doorText(tx, ty) {
    var nm = (zone().doorNames || {})[tx + ',' + ty];
    return nm ? nm + ' door opens.' : 'The door opens.';
  }
  function doorAt(tx, ty, ch) {
    if (ch === 'K') {
      if (!G.flags.keycard) { if (window.S3) S3.door('locked'); msg('Locked. A card reader blinks red.'); return; }
      openDoor(tx, ty); msg('The ward door opens.');
    } else if (ch === 'C') {
      A3.openKeypad();
    } else if (ch === 'D') {
      if (openDoor(tx, ty)) msg(doorText(tx, ty));
    }
  }
  function openAhead(gx, gy) {
    if (!G.grid[gy] || G.grid[gy][gx] !== 'D') return false;
    if (openDoor(gx, gy)) msg(doorText(gx, gy));
    return true;
  }
  A3.openAhead = openAhead;

  /* ---------- targets ---------- */
  function targets() {
    if (!G || G.mode !== 'play') return null;
    var p = G.player, z = zone(), out = [];
    var dx = Math.cos(p.ang), dz = Math.sin(p.ang);
    function face(x, y, r) {
      var vx = x - p.x, vz = y - p.y, d = Math.sqrt(vx * vx + vz * vz);
      if (d > r) return false;
      if (d < 0.45) return true;
      return (vx * dx + vz * dz) / d > 0.25;
    }
    function add(x, y, label, act) { out.push({ d: dist({ x: x, y: y }, p), label: label, act: act }); }
    z.items.forEach(function (it, i) {
      if (G.taken[G.zoneId + ':i' + i]) return;
      if (face(it.x, it.y, 2.0)) add(it.x, it.y, 'Take ' + it.name, function () { takeItem(it, i); });
    });
    z.notes.forEach(function (n, i) {
      if (face(n.x, n.y, 2.1)) add(n.x, n.y, 'Read note', function () { A3.openNote(n, G.zoneId + ':n' + i); });
    });
    z.props.forEach(function (pr, i) {
      if (!face(pr.x, pr.y, 2.2)) return;
      var a = propAction(pr, i);
      if (a) add(pr.x, pr.y, a.label, a.act);
    });
    if (A3.handle && A3.handle.doors) {
      Object.keys(A3.handle.doors).forEach(function (k) {
        var d = A3.handle.doors[k];
        if (!d.slab) return;
        var ch = G.grid[d.ty] && G.grid[d.ty][d.tx];
        if (ch !== 'D' && ch !== 'K' && ch !== 'C') return;
        var x = d.tx + 0.5, y = d.ty + 0.5;
        if (!face(x, y, 1.7)) return;
        var dn = (z.doorNames || {})[k];
        out.push({
          d: dist({ x: x, y: y }, p),
          label: ch === 'K' ? 'Open door with keycard' : (ch === 'C' ? 'Enter door code' : 'Open door' + (dn ? ' - ' + dn : '')),
          act: function () { doorAt(d.tx, d.ty, ch); }
        });
      });
    }
    out.sort(function (a, b) { return a.d - b.d; });
    return out[0] || null;
  }
  A3.targets = targets;

  function hideFlame(i) {
    var ph = A3.handle && A3.handle.props[i];
    if (!ph) return;
    ph.mesh.traverse(function (o) { if (o.userData && o.userData.flame) o.visible = false; });
  }
  function powerVisual() {
    if (!A3.handle) return;
    A3.handle.props.forEach(function (ph) {
      if (!ph || ph.pr.type !== 'breaker') return;
      ph.mesh.traverse(function (o) {
        if (o.material && o.material.emissive && o.material.emissive.getHex() === 0xff4a3a) {
          o.material.color.set('#3aff8a'); o.material.emissive.set('#3aff8a');
        }
      });
    });
  }

  function propAction(pr, i) {
    var key = G.zoneId + ':p' + i;
    switch (pr.type) {
      case 'keypad':
        return { label: 'Use keypad', act: function () { A3.openKeypad(); } };
      case 'breaker':
        return {
          label: G.flags.power ? 'Breaker is on' : 'Breaker (' + Math.min(3, G.flags.fuses) + '/3 fuses)',
          act: function () {
            if (G.flags.power) { msg('The lights are already on.'); return; }
            if (G.flags.fuses < 3) { msg('Three fuses are needed.'); return; }
            G.flags.power = true; powerVisual();
            if (window.S3) S3.power();
            msg('Power returns. The stair to the chapel is lit.');
          }
        };
      case 'candle':
        if (G.taken[key]) return { label: 'Candle is out', act: function () { msg('Cold wax.'); } };
        return {
          label: 'Put out the candle',
          act: function () {
            G.taken[key] = 1; G.flags.candles++; hideFlame(i);
            if (window.S3) S3.candle();
            if (G.flags.candles >= 3) { G.flags.silence = true; msg('The Choir falls silent. The stair is open.'); }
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
        return { label: W3.finalLabel(pr.type), act: function () { A3.finalChoice(pr.type); } };
      default:
        return null;
    }
  }

  /* ---------- overlays ---------- */
  function showScreen(id, on) { var e = $(id); if (e) e.classList.toggle('hidden', !on); }
  A3.showScreen = showScreen;

  function openNote(n, key) {
    G.mode = 'note';
    if (key) { if (!G.read) G.read = {}; G.read[key] = 1; }
    $('noteTitle').textContent = n.title;
    $('noteText').textContent = n.text;
    showScreen('screen-note', true);
    if (A3.unlock) A3.unlock();
  }
  function closeNote() {
    G.mode = 'play'; showScreen('screen-note', false);
    if (A3.lock) A3.lock();
  }
  A3.openNote = openNote; A3.closeNote = closeNote;

  function openKeypad() {
    G.mode = 'keypad'; padBuf = '';
    $('padDisplay').textContent = '_ _ _';
    showScreen('screen-keypad', true);
    if (A3.unlock) A3.unlock();
  }
  function padPress(d) {
    if (padBuf.length >= 3) padBuf = '';
    padBuf += d;
    if (window.S3) S3.pad('key');
    $('padDisplay').textContent = padBuf.split('').concat(['_', '_', '_']).slice(0, 3).join(' ');
    if (padBuf.length === 3) {
      if (padBuf === '419') {
        G.flags.code = true;
        if (window.S3) S3.pad('ok');
        zone().map.forEach(function (r, y) {
          for (var x = 0; x < r.length; x++) if (G.grid[y][x] === 'C') openDoor(x, y);
        });
        closeKeypad();
        msg('The tunnel door opens.');
      } else {
        if (window.S3) S3.pad('deny');
        $('padDisplay').textContent = 'DENIED';
        setTimeout(function () { padBuf = ''; var e = $('padDisplay'); if (e) e.textContent = '_ _ _'; }, 700);
      }
    }
  }
  function closeKeypad() {
    G.mode = 'play'; showScreen('screen-keypad', false);
    if (A3.lock) A3.lock();
  }
  A3.openKeypad = openKeypad; A3.closeKeypad = closeKeypad; A3.padPress = padPress;

  /* ---------- endings ---------- */
  function unlocked() { try { return JSON.parse(localStorage.getItem(SAVE_END) || '{}'); } catch (e) { return {}; } }
  A3.unlocked = unlocked;
  function unlockEnding(k) {
    var e = unlocked(); e[k] = 1;
    try { localStorage.setItem(SAVE_END, JSON.stringify(e)); } catch (err) { }
  }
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
    G.mode = 'end'; G.ending = key;
    if (window.S3) S3.setMode('end');
    unlockEnding(key);
    $('endName').textContent = A3.ENDINGS[key].name;
    $('endText').textContent = A3.ENDINGS[key].text;
    showScreen('screen-end', true);
    if (A3.unlock) A3.unlock();
  }
  A3.finalChoice = finalChoice; A3.showEnding = showEnding;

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
  A3.objectiveText = objectiveText;

  A3.begin = function () {
    G = A3.G = newState();
    if (A3.ensureStyle) A3.ensureStyle();
    loadZone('lobby', null);
    G.intro = [
      'Ashwood Sanitarium. November 1994.',
      'Your sister Nora signed herself in six weeks ago.',
      'Her last letter said: do not come looking for me.',
      'You came anyway.'
    ];
    G.mode = 'play';
    ['screen-title', 'screen-end', 'screen-pause', 'screen-note', 'screen-keypad', 'screen-dead'].forEach(function (id) { showScreen(id, false); });
    if (A3.onBegin) A3.onBegin();
  };
  A3.reset = function () {
    G = A3.G = newState(); G.mode = 'title';
    loadZone('lobby', null);
    showScreen('screen-title', true);
  };
  A3.useCalm = function () {
    if (G.calm > 0) {
      G.calm--;
      G.player.health = Math.min(100, G.player.health + 30);
      G.player.numbness = clamp(G.player.numbness + 12, 0, 100);
      msg('Calm enters the blood. The room loses its colour.');
    } else msg('No calm injectors.');
  };
  A3.clamp = clamp;
  A3.hurtPlayer = function (d) {
    var p = G.player;
    p.health -= d;
    p.numbness = clamp(p.numbness + 1.5, 0, 100);
    G.hurt = 0.8;
    if (window.S3) S3.hurt();
    if (p.health <= 0) { G.mode = 'dead'; G.deadT = 0; if (window.S3) S3.dead(); showScreen('screen-dead', true); if (A3.unlock) A3.unlock(); }
  };
  A3.respawn = function () {
    var p = G.player;
    p.health = 60; p.numbness = clamp(p.numbness + 3, 0, 100);
    showScreen('screen-dead', false); G.mode = 'play';
    var init = zone().enemies;
    rtEnemies().forEach(function (e, i) {
      if (e.dead) return;
      e.x = init[i].x; e.y = init[i].y; e.alert = false; e.stun = 0; e.cd = 0;
    });
    loadZone(G.zoneId, null);
    if (A3.lock) A3.lock();
  };
  A3.checkExit = function () {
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
        if (!blockedAt(p.x + Math.cos(back) * 0.45, p.y + Math.sin(back) * 0.45, 0.2)) { p.x += Math.cos(back) * 0.45; p.y += Math.sin(back) * 0.45; }
        return;
      }
    }
    rtEnemies().forEach(function (e) { if (!e.dead && !e.counted) { e.counted = true; G.mercy++; } });
    loadZone(ex.to, ex.spawn);
  };
})();
