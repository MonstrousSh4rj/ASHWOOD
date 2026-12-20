/* ASHWOOD - procedural audio (WebAudio, no samples) */
(function () {
  var A = window.ASH = window.ASH || {};
  var ac = null, master = null, muted = false, noiseBuf = null;
  var drone = null, droneGain = null, hum = null, humGain = null;
  var VOL_KEY = 'ashwood.volume.v1';
  var volume = 0.7;
  try {
    var sv = parseFloat(localStorage.getItem(VOL_KEY));
    if (isFinite(sv)) volume = Math.max(0, Math.min(1, sv));
  } catch (e) { }

  function applyGain() {
    if (master) master.gain.value = muted ? 0 : volume * 0.86;
  }

  function ctx() {
    if (!ac) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ac = new C();
      master = ac.createGain();
      master.gain.value = volume * 0.86;
      master.connect(ac.destination);
      var len = ac.sampleRate * 2;
      noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }

  function noise(dur, freq, q, gain, type) {
    var c = ctx(); if (!c || muted) return;
    var src = c.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    var bp = c.createBiquadFilter();
    bp.type = type || 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = q || 1;
    var g = c.createGain();
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    src.connect(bp); bp.connect(g); g.connect(master);
    src.start(); src.stop(c.currentTime + dur);
  }

  function tone(freq, dur, gain, type, slideTo) {
    var c = ctx(); if (!c || muted) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(gain, c.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g); g.connect(master);
    o.start(); o.stop(c.currentTime + dur + 0.05);
  }

  function startAmbient(mood) {
    var c = ctx(); if (!c || drone) return;
    var o1 = c.createOscillator(), o2 = c.createOscillator(), lp = c.createBiquadFilter();
    o1.type = 'sine'; o2.type = 'sine';
    o1.frequency.value = 43; o2.frequency.value = 65.5;
    lp.type = 'lowpass'; lp.frequency.value = 220;
    droneGain = c.createGain(); droneGain.gain.value = 0.0001;
    o1.connect(lp); o2.connect(lp); lp.connect(droneGain); droneGain.connect(master);
    o1.start(); o2.start();
    drone = [o1, o2];
    droneGain.gain.exponentialRampToValueAtTime(0.07, c.currentTime + 3);
    // wind bed
    var src = c.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    var bp = c.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = 420;
    humGain = c.createGain(); humGain.gain.value = 0.0001;
    src.connect(bp); bp.connect(humGain); humGain.connect(master); src.start();
    humGain.gain.exponentialRampToValueAtTime(0.028, c.currentTime + 4);
    hum = src;
  }

  function setTension(v) {
    var c = ac; if (!c || !drone) return;
    drone[1].frequency.setTargetAtTime(65.5 + v * 9, c.currentTime, 1.2);
    if (droneGain) droneGain.gain.setTargetAtTime(0.05 + v * 0.08, c.currentTime, 1.5);
  }

  A.Audio = {
    unlock: function () { ctx(); },
    start: startAmbient,
    step: function (soft) { noise(0.13, soft ? 900 : 600, 0.8, soft ? 0.042 : 0.075); },
    door: function () { noise(0.7, 320, 1.4, 0.14, 'lowpass'); tone(120, 0.5, 0.05, 'sine', 70); },
    pickup: function () { tone(660, 0.12, 0.07, 'triangle'); tone(990, 0.16, 0.045, 'triangle'); },
    deny: function () { tone(160, 0.18, 0.08, 'square'); },
    gun: function () {
      noise(0.24, 1500, 0.7, 0.42, 'highpass');
      tone(90, 0.22, 0.28, 'square', 40);
      tone(180, 0.08, 0.14, 'sawtooth', 60);
    },
    knife: function () { noise(0.18, 2400, 1.8, 0.17, 'highpass'); },
    hit: function () { noise(0.2, 340, 1.2, 0.22, 'lowpass'); },
    hurt: function () { tone(220, 0.4, 0.12, 'sawtooth', 80); noise(0.3, 500, 0.8, 0.16); },
    inject: function () { noise(0.5, 2400, 3, 0.11, 'highpass'); tone(520, 0.5, 0.06, 'sine', 780); },
    heart: function () { tone(58, 0.18, 0.13, 'sine'); },
    hum: function (v) { noise(0.5, 200 + v * 300, 0.7, 0.05); },
    scream: function () { tone(880, 0.6, 0.11, 'sawtooth', 320); noise(0.6, 1400, 1.2, 0.11, 'bandpass'); },
    type: function () { noise(0.06, 3200, 3, 0.06, 'highpass'); },
    chime: function () { tone(523, 0.5, 0.05, 'sine'); tone(784, 0.6, 0.035, 'sine'); },
    lullaby: function () {
      var notes = [523, 587, 659, 523, 698, 659, 523, 440];
      notes.forEach(function (n, i) {
        setTimeout(function () { tone(n, 0.9, 0.05, 'triangle'); }, i * 420);
      });
    },
    toggleMute: function () {
      muted = !muted;
      applyGain();
      return muted;
    },
    isMuted: function () { return muted; },
    getVolume: function () { return volume; },
    setVolume: function (v) {
      volume = Math.max(0, Math.min(1, +v || 0));
      if (volume > 0) muted = false;
      applyGain();
      try { localStorage.setItem(VOL_KEY, String(volume)); } catch (e) { }
      return volume;
    },
    state: function () { return ac ? ac.state : 'none'; },
    setTension: setTension
  };
})();
