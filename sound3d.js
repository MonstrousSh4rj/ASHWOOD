/* ASHWOOD 3D - code-made sound (Web Audio API). No audio files.
   Footsteps, weapons, enemies, pickups, doors, puzzles and one ambient drone per zone.
   Public: window.S3 (also A3.sound). Every call is safe if audio is not ready. */
(function () {
  var A3 = window.A3;
  var S3 = window.S3 = {};
  if (!A3) return;
  A3.sound = S3;

  var ctx = null, master = null, noiseBuf = null, comp = null;
  var drone = null, droneZone = null, modeVol = 1, muted = false;
  var stats = { steps: 0, swings: 0, shots: 0, hits: 0, hurts: 0, enemy: 0, pickups: 0, doors: 0, puzzles: 0, zones: [] };
  var eTimers = [];

  /* ---------------- zone data ---------------- */
  var SURF = { /* floor sound per zone */
    lobby: { lp: 520, bp: 190, g: 0.55, ring: 0, wet: 0 },
    eastwing: { lp: 620, bp: 300, g: 0.45, ring: 0.2, wet: 0 },
    greenhouse: { lp: 900, bp: 620, g: 0.42, ring: 0.25, wet: 0 },
    hydro: { lp: 800, bp: 1200, g: 0.42, ring: 0, wet: 0.5 },
    chapel: { lp: 460, bp: 170, g: 0.6, ring: 0.3, wet: 0 },
    sublevel: { lp: 420, bp: 150, g: 0.6, ring: 0, wet: 0.2 }
  };
  var DRONE = { /* ambient bed per zone: voices [Hz, wave, gain] */
    lobby: { lp: 210, voices: [[55, 'sine', 0.5], [82.5, 'sine', 0.16], [110, 'triangle', 0.05]], nf: 'lowpass', nfr: 170, ng: 0.1, trem: 0.06, tremD: 0.1, wob: 0.006 },
    eastwing: { lp: 240, voices: [[49, 'sine', 0.5], [73.5, 'sine', 0.18], [98, 'triangle', 0.05]], nf: 'bandpass', nfr: 260, nq: 1, ng: 0.06, trem: 0.05, tremD: 0.12, wob: 0.008 },
    greenhouse: { lp: 460, voices: [[60, 'sine', 0.42], [90, 'sine', 0.15], [1200, 'sine', 0.012], [1503, 'sine', 0.01]], nf: 'bandpass', nfr: 850, nq: 0.6, ng: 0.05, trem: 0.09, tremD: 0.1, wob: 0.01 },
    hydro: { lp: 230, voices: [[45, 'sine', 0.5], [67.5, 'sine', 0.18], [90, 'triangle', 0.05]], nf: 'bandpass', nfr: 520, nq: 0.8, ng: 0.13, nrate: 0.6, trem: 0.11, tremD: 0.14, wob: 0.008 },
    chapel: { lp: 420, voices: [[65, 'sine', 0.38], [98, 'sine', 0.2], [130, 'sine', 0.16], [196, 'triangle', 0.05], [261.6, 'sine', 0.035]], nf: 'lowpass', nfr: 280, ng: 0.06, trem: 0.04, tremD: 0.12, wob: 0.012 },
    sublevel: { lp: 150, voices: [[38, 'sine', 0.55], [57, 'sine', 0.22], [76, 'triangle', 0.07]], nf: 'lowpass', nfr: 100, ng: 0.2, nrate: 0.25, trem: 0.07, tremD: 0.14, wob: 0.008 }
  };
  var DRONE_BASE = 0.42;

  /* ---------------- audio setup ---------------- */
  function now() { return ctx.currentTime; }
  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { } }
      return true;
    }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 0.6;
      if (ctx.createDynamicsCompressor) {
        comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -16; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.2;
        master.connect(comp); comp.connect(ctx.destination);
      } else master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 2), ctx.sampleRate);
      var ch = noiseBuf.getChannelData(0);
      for (var i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
      if (droneZone) startDrone(droneZone);
      return true;
    } catch (e) { ctx = null; master = null; return false; }
  }
  S3.ensure = ensure;
  ['pointerdown', 'mousedown', 'keydown', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, function () { ensure(); }, { passive: true });
  });

  /* ---------------- sound pieces ---------------- */
  function burst(o) { /* filtered noise with a fast attack and decay */
    var t = now() + (o.at || 0);
    var s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    var f = ctx.createBiquadFilter(); f.type = o.type || 'lowpass';
    f.frequency.setValueAtTime(o.f, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + o.dur);
    f.Q.value = o.q || 0.7;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.g), t + (o.att || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    s.connect(f); f.connect(g); g.connect(o.dest || master);
    s.start(t, Math.random() * 1.5); s.stop(t + o.dur + 0.05);
    return g;
  }
  function tone(o) { /* one oscillator with a pitch glide and decay */
    var t = now() + (o.at || 0);
    var os = ctx.createOscillator(); os.type = o.type || 'sine';
    os.frequency.setValueAtTime(o.f, t);
    if (o.f2) os.frequency.exponentialRampToValueAtTime(Math.max(10, o.f2), t + o.dur);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.g), t + (o.att || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    os.connect(g); g.connect(o.dest || master);
    os.start(t); os.stop(t + o.dur + 0.05);
    return g;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function att(d) { return Math.min(1.35, 1.25 / (1 + (d || 0) * 0.3)); }

  /* ---------------- footsteps ---------------- */
  function _step(zoneId, run, crouch) {
    var c = SURF[zoneId] || SURF.lobby;
    var v = crouch ? 0.4 : (run ? 0.95 : 0.72);
    var p = rnd(0.9, 1.1);
    stats.steps++;
    burst({ dur: 0.11, f: c.lp * p * (run ? 1.15 : 1), f2: c.lp * 0.45, g: c.g * v * 0.55, q: 0.6 });
    burst({ dur: 0.08, f: c.bp * p, f2: c.bp * 0.6, g: c.g * v * 0.38, type: 'bandpass', q: 1.2, at: 0.005 });
    tone({ type: 'sine', f: 95 * p, f2: 48, dur: 0.1, g: 0.16 * v });
    if (c.wet > 0) burst({ dur: 0.2, f: 2400 * p, f2: 900, g: 0.16 * c.wet * v, type: 'bandpass', q: 0.8, at: 0.02 });
    if (c.ring > 0) tone({ type: 'triangle', f: rnd(170, 240), f2: 120, dur: 0.16, g: 0.035 * c.ring * v, at: 0.01 });
  }

  /* ---------------- weapons ---------------- */
  function _swing(id) {
    stats.swings++;
    if (id === 2) burst({ dur: 0.26, f: 900, f2: 180, g: 0.36, type: 'bandpass', q: 0.9 });
    else burst({ dur: 0.16, f: 1700, f2: 420, g: 0.3, type: 'bandpass', q: 0.8 });
  }
  function _shoot() {
    stats.shots++;
    burst({ dur: 0.05, f: 5000, f2: 1800, g: 1.0, type: 'highpass', q: 0.5 });
    burst({ dur: 0.3, f: 1600, f2: 180, g: 1.1, q: 0.6 });
    tone({ type: 'sine', f: 130, f2: 38, dur: 0.32, g: 0.9 });
    burst({ dur: 0.9, f: 700, f2: 140, g: 0.22, q: 0.5, at: 0.09 });   /* corridor tail */
    burst({ dur: 1.2, f: 500, f2: 110, g: 0.1, q: 0.5, at: 0.22 });
  }
  function _click() {
    tone({ type: 'square', f: 900, f2: 300, dur: 0.03, g: 0.1 });
    burst({ dur: 0.03, f: 2500, g: 0.14, type: 'bandpass', q: 2 });
  }
  function _reload() {
    _click();
    burst({ dur: 0.03, f: 2500, g: 0.12, type: 'bandpass', q: 2, at: 0.09 });
    burst({ dur: 0.04, f: 1800, g: 0.16, type: 'bandpass', q: 2, at: 0.42 });
    tone({ type: 'square', f: 620, f2: 240, dur: 0.04, g: 0.09, at: 0.66 });
    burst({ dur: 0.04, f: 2200, g: 0.14, type: 'bandpass', q: 2, at: 0.72 });
  }
  function _hit(id, killed, d) {
    var a = Math.min(1, 0.65 + att(d || 0) * 0.5);
    stats.hits++;
    if (id === 2) {
      burst({ dur: 0.22, f: 260, f2: 80, g: 0.8 * a });
      tone({ type: 'triangle', f: 420, f2: 250, dur: 0.25, g: 0.16 * a });
    } else if (id === 3) {
      burst({ dur: 0.18, f: 500, f2: 120, g: 0.65 * a });
    } else {
      burst({ dur: 0.14, f: 380, f2: 110, g: 0.65 * a });
    }
    if (killed) tone({ type: 'sawtooth', f: 120, f2: 40, dur: 0.5, g: 0.14 * a });
  }
  function _hurt() {
    stats.hurts++;
    burst({ dur: 0.16, f: 300, f2: 110, g: 0.6 });
    tone({ type: 'sine', f: 120, f2: 55, dur: 0.22, g: 0.35 });
    tone({ type: 'sawtooth', f: 210, f2: 150, dur: 0.3, g: 0.06, att: 0.05 });
  }
  function _dead() {
    burst({ dur: 1.2, f: 240, f2: 60, g: 0.5 });
    tone({ type: 'sine', f: 110, f2: 34, dur: 1.6, g: 0.4 });
  }

  /* ---------------- enemies ---------------- */
  function _enemy(type, kind, d, mul) {
    var a = att(d) * (mul == null ? 1 : mul);
    if (a < 0.03) return;
    stats.enemy++;
    if (kind === 'alert') {
      if (type === 'warden') {
        tone({ type: 'sine', f: 52, f2: 34, dur: 1.5, g: 0.55 * a, att: 0.12 });
        tone({ type: 'sawtooth', f: 39, f2: 27, dur: 1.4, g: 0.12 * a, att: 0.15 });
        burst({ dur: 1.3, f: 160, f2: 80, g: 0.5 * a, att: 0.1 });
      } else if (type === 'choir') {
        tone({ type: 'sine', f: 196, f2: 220, dur: 1.5, g: 0.14 * a, att: 0.25 });
        tone({ type: 'sine', f: 233, f2: 262, dur: 1.5, g: 0.11 * a, att: 0.3 });
        tone({ type: 'triangle', f: 392, f2: 440, dur: 1.2, g: 0.04 * a, att: 0.3 });
        burst({ dur: 1.3, f: 900, f2: 500, g: 0.1 * a, type: 'bandpass', q: 1.4, att: 0.25 });
      } else {
        tone({ type: 'sawtooth', f: 92, f2: 58, dur: 0.75, g: 0.2 * a, att: 0.06 });
        burst({ dur: 0.8, f: 320, f2: 140, g: 0.42 * a, type: 'bandpass', q: 1.1, att: 0.05 });
      }
    } else if (kind === 'idle') {
      if (type === 'choir') {
        tone({ type: 'sine', f: rnd(174, 214), dur: 1.8, g: 0.06 * a, att: 0.5 });
        tone({ type: 'sine', f: rnd(261, 301), dur: 1.6, g: 0.045 * a, att: 0.6 });
      } else if (type === 'warden') {
        tone({ type: 'sine', f: 44, f2: 38, dur: 1.8, g: 0.35 * a, att: 0.4 });
        burst({ dur: 1.6, f: 110, g: 0.3 * a, att: 0.3 });
      } else {
        burst({ dur: 1.1, f: 240, f2: 160, g: 0.22 * a, type: 'bandpass', q: 1.3, att: 0.25 });
        tone({ type: 'sawtooth', f: 70, f2: 64, dur: 1.0, g: 0.07 * a, att: 0.25 });
      }
    } else if (kind === 'attack') {
      if (type === 'warden') {
        burst({ dur: 0.35, f: 600, f2: 160, g: 0.5 * a, type: 'bandpass', q: 0.9 });
        tone({ type: 'sine', f: 84, f2: 32, dur: 0.4, g: 0.6 * a });
      } else if (type === 'choir') {
        burst({ dur: 0.3, f: 1500, f2: 600, g: 0.32 * a, type: 'bandpass', q: 1.6 });
        tone({ type: 'sine', f: 330, f2: 470, dur: 0.35, g: 0.12 * a, att: 0.03 });
      } else {
        burst({ dur: 0.22, f: 1100, f2: 300, g: 0.42 * a, type: 'bandpass', q: 0.9 });
        tone({ type: 'sawtooth', f: 120, f2: 80, dur: 0.25, g: 0.14 * a });
      }
    } else if (kind === 'hit') {
      if (type === 'warden') {
        tone({ type: 'sine', f: 60, f2: 40, dur: 0.35, g: 0.45 * a });
        burst({ dur: 0.3, f: 180, g: 0.35 * a });
      } else if (type === 'choir') {
        tone({ type: 'sine', f: 420, f2: 300, dur: 0.3, g: 0.12 * a, att: 0.02 });
        burst({ dur: 0.22, f: 800, f2: 400, g: 0.2 * a, type: 'bandpass', q: 1.4 });
      } else {
        burst({ dur: 0.25, f: 420, f2: 180, g: 0.35 * a, type: 'bandpass', q: 1.2 });
        tone({ type: 'sawtooth', f: 140, f2: 92, dur: 0.28, g: 0.12 * a });
      }
    } else if (kind === 'death') {
      if (type === 'choir') {
        tone({ type: 'sine', f: 392, f2: 146, dur: 1.1, g: 0.16 * a, att: 0.03 });
        burst({ dur: 1.0, f: 1000, f2: 300, g: 0.16 * a, type: 'bandpass', q: 1.4 });
      } else if (type === 'warden') {
        tone({ type: 'sine', f: 58, f2: 26, dur: 1.2, g: 0.5 * a });
      } else {
        tone({ type: 'sawtooth', f: 150, f2: 45, dur: 0.75, g: 0.16 * a });
        burst({ dur: 0.8, f: 500, f2: 140, g: 0.4 * a, type: 'bandpass', q: 1 });
      }
    }
  }
  function _enemyTick(idx, type, d, alert, dt) {
    if (eTimers[idx] === undefined) eTimers[idx] = rnd(1, 3.5);
    eTimers[idx] -= dt;
    if (eTimers[idx] > 0) return;
    eTimers[idx] = alert ? rnd(1.6, 3.6) : rnd(3, 7);
    if (d > 16) return;
    if (!alert && d > 11) return;
    var kind = alert ? (Math.random() < 0.35 ? 'attack' : 'alert') : 'idle';
    _enemy(type, kind, d, alert ? 0.55 : 0.35);
  }

  /* ---------------- pickups ---------------- */
  function _pickup(kind) {
    stats.pickups++;
    if (kind === 'ammo' || kind === 'revolver' || kind === 'pipe' || kind === 'flashlight') {
      /* metal clatter */
      tone({ type: 'triangle', f: rnd(620, 760), f2: 380, dur: 0.12, g: 0.22, at: 0.02 });
      burst({ dur: 0.09, f: 3200, f2: 1400, g: 0.3, type: 'bandpass', q: 1.6, at: 0.02 });
      burst({ dur: 0.07, f: 2600, f2: 1200, g: 0.18, type: 'bandpass', q: 1.8, at: 0.13 });
    } else if (kind === 'tape' || kind === 'keycard') {
      /* paper and plastic */
      burst({ dur: 0.2, f: 2400, f2: 1200, g: 0.28, type: 'bandpass', q: 0.8 });
      burst({ dur: 0.14, f: 3600, f2: 1800, g: 0.16, type: 'highpass', q: 0.6, at: 0.08 });
      tone({ type: 'square', f: 1100, f2: 800, dur: 0.03, g: 0.05, at: 0.04 });
    } else {
      /* glass or ceramic: calm injector, fuse */
      tone({ type: 'triangle', f: rnd(860, 960), f2: 1280, dur: 0.14, g: 0.18, att: 0.01 });
      burst({ dur: 0.08, f: 2800, f2: 1500, g: 0.16, type: 'bandpass', q: 1.4 });
      tone({ type: 'sine', f: 1320, dur: 0.12, g: 0.08, at: 0.05 });
    }
  }

  /* ---------------- doors ---------------- */
  function _door(kind) {
    stats.doors++;
    if (kind === 'locked') {
      /* locked latch rattle and a low buzz */
      burst({ dur: 0.07, f: 460, f2: 170, g: 0.5, type: 'bandpass', q: 1.4 });
      burst({ dur: 0.06, f: 560, f2: 210, g: 0.4, type: 'bandpass', q: 1.4, at: 0.12 });
      tone({ type: 'square', f: 180, f2: 120, dur: 0.14, g: 0.06, at: 0.02 });
    } else {
      /* hinge creak, latch click, then a soft thud */
      _click();
      tone({ type: 'sawtooth', f: rnd(150, 180), f2: rnd(230, 270), dur: 0.5, g: 0.07, att: 0.08, at: 0.06 });
      tone({ type: 'sawtooth', f: 245, f2: 135, dur: 0.45, g: 0.05, att: 0.06, at: 0.42 });
      burst({ dur: 0.55, f: 950, f2: 520, g: 0.12, type: 'bandpass', q: 3, att: 0.1, at: 0.05 });
      burst({ dur: 0.22, f: 180, f2: 70, g: 0.5, at: 0.85 });
      tone({ type: 'sine', f: 78, f2: 42, dur: 0.25, g: 0.22, at: 0.85 });
    }
  }

  /* ---------------- puzzles ---------------- */
  function _valve(name, ok) {
    stats.puzzles++;
    if (ok) {
      /* rusty wheel squeak and water moving in the pipe */
      tone({ type: 'sawtooth', f: 320, f2: 480, dur: 0.24, g: 0.08, att: 0.05 });
      tone({ type: 'sawtooth', f: 420, f2: 250, dur: 0.3, g: 0.06, att: 0.04, at: 0.2 });
      burst({ dur: 0.4, f: 1100, f2: 500, g: 0.2, type: 'bandpass', q: 1, at: 0.25 });
      burst({ dur: 0.7, f: 600, f2: 300, g: 0.22, type: 'lowpass', att: 0.2, at: 0.5 });
    } else {
      /* pipe clunk and lock */
      burst({ dur: 0.16, f: 320, f2: 90, g: 0.6 });
      tone({ type: 'square', f: 110, f2: 60, dur: 0.2, g: 0.12 });
      tone({ type: 'sine', f: 150, f2: 70, dur: 0.28, g: 0.25, at: 0.1 });
    }
  }
  function _bell(col, ok) {
    stats.puzzles++;
    /* bell tone: a different base note for each bell, with two bell partials */
    var f0 = col === 'red' ? 294 : (col === 'yellow' ? 392 : 523);
    [1, 2.76, 5.4].forEach(function (m, i) {
      tone({ type: 'sine', f: f0 * m, dur: 1.6 - i * 0.4, g: 0.32 / (1 + i * 1.1), att: 0.004, at: i * 0.01 });
    });
    if (!ok) tone({ type: 'sawtooth', f: 70, f2: 45, dur: 0.5, g: 0.16, at: 0.25 });
  }
  function _plate() {
    stats.puzzles++;
    /* iron plate scrapes down, latch clicks, cache opens */
    burst({ dur: 0.35, f: 500, f2: 200, g: 0.4, type: 'bandpass', q: 0.9 });
    tone({ type: 'sine', f: 90, f2: 44, dur: 0.4, g: 0.5 });
    burst({ dur: 0.06, f: 2400, f2: 1200, g: 0.28, type: 'bandpass', q: 2, at: 0.34 });
    tone({ type: 'triangle', f: 660, f2: 990, dur: 0.5, g: 0.14, att: 0.01, at: 0.4 });
  }
  function _solved() {
    stats.puzzles++;
    /* low chord resolves when a puzzle is done */
    [220, 277.2, 329.6].forEach(function (f, i) {
      tone({ type: 'sine', f: f, dur: 1.6, g: 0.14, att: 0.15, at: i * 0.08 });
    });
    tone({ type: 'triangle', f: 110, dur: 1.8, g: 0.12, att: 0.2 });
  }
  function _power() {
    stats.puzzles++;
    /* breaker switch clunk, then the hum rises */
    burst({ dur: 0.25, f: 280, f2: 90, g: 0.6 });
    tone({ type: 'sine', f: 120, f2: 55, dur: 0.3, g: 0.3 });
    tone({ type: 'sawtooth', f: 50, f2: 100, dur: 1.4, g: 0.12, att: 0.4, at: 0.15 });
    burst({ dur: 1.2, f: 2400, f2: 800, g: 0.14, type: 'bandpass', q: 1.2, at: 0.3 });
  }
  function _candle() {
    stats.puzzles++;
    /* puff of air, flame out */
    burst({ dur: 0.2, f: 1500, f2: 600, g: 0.2, type: 'bandpass', q: 0.9 });
    tone({ type: 'sine', f: 660, f2: 440, dur: 0.3, g: 0.08, at: 0.05 });
  }
  function _pad(key) {
    /* keypad: digit beep, accept tone, deny buzz */
    if (key === 'ok') {
      tone({ type: 'square', f: 660, dur: 0.08, g: 0.12 });
      tone({ type: 'square', f: 990, dur: 0.16, g: 0.12, at: 0.1 });
    } else if (key === 'deny') {
      tone({ type: 'square', f: 150, f2: 110, dur: 0.35, g: 0.16 });
      tone({ type: 'sawtooth', f: 110, f2: 90, dur: 0.35, g: 0.08 });
    } else {
      tone({ type: 'square', f: 880, dur: 0.05, g: 0.1 });
    }
  }

  /* ---------------- ambient drone per zone ---------------- */
  function setDroneGain(target, time) {
    if (!drone) return;
    var t = now();
    drone.out.gain.cancelScheduledValues(t);
    drone.out.gain.setTargetAtTime(target, t, time || 0.35);
    if (drone.tremG) drone.tremG.gain.setTargetAtTime(target * drone.tremD, t, time || 0.35);
  }
  function stopDrone(dr, fade) {
    var t = now();
    dr.out.gain.cancelScheduledValues(t);
    dr.out.gain.setValueAtTime(Math.max(0.0001, dr.out.gain.value), t);
    dr.out.gain.linearRampToValueAtTime(0.0001, t + fade);
    setTimeout(function () {
      dr.nodes.forEach(function (n) { try { n.stop(); } catch (e) { } try { n.disconnect(); } catch (e) { } });
      try { dr.out.disconnect(); } catch (e) { }
    }, fade * 1000 + 200);
  }
  function startDrone(id) {
    if (!ctx) return;
    if (drone && drone.zone === id) return;
    droneZone = id;
    var cfg = DRONE[id] || DRONE.lobby;
    var t = now();
    if (drone) { stopDrone(drone, 1.6); drone = null; }
    var out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.linearRampToValueAtTime(Math.max(0.0001, DRONE_BASE * modeVol), t + 2);
    out.connect(master);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cfg.lp; lp.Q.value = cfg.q || 0.8; lp.connect(out);
    var nodes = [lp];
    cfg.voices.forEach(function (v) {
      var o = ctx.createOscillator(); o.type = v[1] || 'sine'; o.frequency.value = v[0];
      var g = ctx.createGain(); g.gain.value = v[2];
      o.connect(g); g.connect(lp); o.start(t);
      var l = ctx.createOscillator(); l.frequency.value = rnd(0.03, 0.08);
      var lg = ctx.createGain(); lg.gain.value = v[0] * (cfg.wob || 0.005);
      l.connect(lg); lg.connect(o.frequency); l.start(t);
      nodes.push(o, g, l, lg);
    });
    var ns = ctx.createBufferSource(); ns.buffer = noiseBuf; ns.loop = true;
    var nf = ctx.createBiquadFilter(); nf.type = cfg.nf || 'lowpass'; nf.frequency.value = cfg.nfr; nf.Q.value = cfg.nq || 0.7;
    var ng = ctx.createGain(); ng.gain.value = cfg.ng;
    var nl = ctx.createOscillator(); nl.frequency.value = cfg.nrate || 0.07;
    var nlg = ctx.createGain(); nlg.gain.value = cfg.ng * 0.7;
    nl.connect(nlg); nlg.connect(ng.gain); nl.start(t);
    ns.connect(nf); nf.connect(ng); ng.connect(out); ns.start(t);
    nodes.push(ns, nf, ng, nl, nlg);
    var lfo = ctx.createOscillator(); lfo.frequency.value = cfg.trem || 0.06;
    var lfoG = ctx.createGain(); lfoG.gain.value = DRONE_BASE * modeVol * (cfg.tremD || 0.1);
    lfo.connect(lfoG); lfoG.connect(out.gain); lfo.start(t);
    nodes.push(lfo, lfoG);
    drone = { zone: id, out: out, nodes: nodes, tremG: lfoG, tremD: cfg.tremD || 0.1 };
    stats.zones.push(id);
  }
  S3.zone = function (id) {
    if (!DRONE[id]) id = 'lobby';
    if (id === droneZone && (drone || !ctx)) return;
    if (!ctx) { droneZone = id; return; }
    startDrone(id);
  };
  S3.setMode = function (m) {
    var v = m === 'play' ? 1 : (m === 'dead' ? 0.25 : ((m === 'title' || m === 'end') ? 0 : 0.35));
    if (v === modeVol) return;
    modeVol = v;
    setDroneGain(DRONE_BASE * v);
  };

  /* ---------------- volume and debug ---------------- */
  S3.toggle = function () {
    muted = !muted;
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.6, now(), 0.03);
    return muted;
  };
  S3.info = function () {
    return {
      ctx: ctx ? ctx.state : 'none', zone: droneZone, drone: !!drone, muted: muted,
      steps: stats.steps, swings: stats.swings, shots: stats.shots, hits: stats.hits,
      hurts: stats.hurts, enemy: stats.enemy, pickups: stats.pickups, doors: stats.doors,
      puzzles: stats.puzzles, zones: stats.zones.slice(-12)
    };
  };

  /* ---------------- public emitters (never throw into the game) ---------------- */
  var emitters = {
    step: _step, swing: _swing, shoot: _shoot, click: _click, reload: _reload, hit: _hit, hurt: _hurt,
    dead: _dead, enemy: _enemy, enemyTick: _enemyTick, pickup: _pickup, door: _door, valve: _valve,
    bell: _bell, plate: _plate, solved: _solved, power: _power, candle: _candle, pad: _pad
  };
  Object.keys(emitters).forEach(function (k) {
    var fn = emitters[k];
    S3[k] = function () {
      if (!ctx) return;
      try { fn.apply(null, arguments); } catch (e) { }
    };
  });
})();
