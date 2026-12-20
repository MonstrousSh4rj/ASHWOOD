/* Headless smoke test: runs the game with stub DOM/canvas. node tools/smoke-test.js */
var t = 0;
function makeCtx() {
  var grad = { addColorStop: function () { } };
  var target = {
    canvas: null, globalAlpha: 1, globalCompositeOperation: 'source-over',
    fillStyle: '', strokeStyle: '', lineWidth: 1, imageSmoothingEnabled: false,
    createLinearGradient: function () { return grad; },
    createRadialGradient: function () { return grad; },
    createPattern: function () { return {}; },
    createImageData: function (w, h) { return { data: new Uint8ClampedArray(w * h * 4) }; },
    getImageData: function (x, y, w, h) { return { data: new Uint8ClampedArray(w * h * 4) }; },
    putImageData: function () { },
    measureText: function () { return { width: 10 }; }
  };
  return new Proxy(target, {
    get: function (o, k) { return (k in o) ? o[k] : function () { }; },
    set: function (o, k, v) { o[k] = v; return true; }
  });
}
function el() {
  return {
    style: {}, textContent: '', onclick: null, children: [], width: 0, height: 0,
    classList: { toggle: function () { }, add: function () { }, remove: function () { }, contains: function () { return false; } },
    appendChild: function (c) { this.children.push(c); },
    getContext: makeCtx,
    _h: {},
    addEventListener: function (n, f) { (this._h[n] = this._h[n] || []).push(f); },
    dispatch: function (n, ev) { (this._h[n] || []).forEach(function (f) { f(ev || {}); }); },
    requestPointerLock: function () { global.document.pointerLockElement = this; }
  };
}
var els = {};
global.window = global;
global.document = {
  getElementById: function (id) { if (!els[id]) els[id] = el(); return els[id]; },
  createElement: function () { return el(); },
  addEventListener: function () { },
  body: { classList: { toggle: function () { } } },
  exitPointerLock: function () { },
  pointerLockElement: null
};
global.performance = { now: function () { return t; } };
global.location = { hash: '', search: '' };
global.requestAnimationFrame = function () { };
global.localStorage = {
  s: {}, getItem: function (k) { return this.s[k] || null; },
  setItem: function (k, v) { this.s[k] = v; }, removeItem: function (k) { delete this.s[k]; }
};
global.addEventListener = function (name, fn) { if (name === 'load') loadHandler = fn; };
var loadHandler = null;

require('../js/maps.js');
require('../js/engine.js');
require('../js/audio.js');
require('../js/game.js');
var A = global.window.ASH;

var errors = 0;
function step(n) {
  try {
    for (var i = 0; i < (n || 1); i++) { t += 16; A.Game._test.update(0.016); A.Game._test.draw(); }
  } catch (e) { errors++; console.log('  FAIL in frame: ' + e.message + '\n' + (e.stack || '').split('\n')[1]); }
}

console.log('init...');
loadHandler();
console.log('begin game...');
els.btnBegin.onclick();
var G = A.Game.state();
console.log('  zone=' + G.zoneId + ' spawn=' + G.player.x.toFixed(1) + ',' + G.player.y.toFixed(1));

A.ZONE_ORDER.forEach(function (id) {
  console.log('zone ' + id + '...');
  try { A.Game._test.loadZone(id, null); } catch (e) { errors++; console.log('  FAIL load: ' + e.message); }
  step(40);
});

// interactions in each zone: stand on every item and use it
A.ZONE_ORDER.forEach(function (id) {
  var T = A.Game._test, z = A.ZONES[id];
  T.loadZone(id, null);
  (z.items || []).forEach(function (it) {
    G.player.x = it.x - 0.4; G.player.y = it.y; G.player.ang = 0;
    var tgt = T.targets();
    if (tgt) tgt.act(); else { errors++; console.log('  FAIL no item target in ' + id + ' at ' + it.x + ',' + it.y); }
  });
  (z.notes || []).forEach(function (n) {
    G.player.x = n.x - 0.4; G.player.y = n.y; G.player.ang = 0;
    if (!T.targets()) { errors++; console.log('  FAIL no note target in ' + id); }
    else { T.targets().act(); G.mode = 'play'; }
  });
  (z.saves || []).forEach(function (s) {
    G.player.x = s.x - 0.4; G.player.y = s.y; G.player.ang = 0;
    if (!T.targets()) { errors++; console.log('  FAIL no save target in ' + id); }
    else T.targets().act();
  });
  step(5);
});

// props
console.log('props...');
var T = A.Game._test;
T.loadZone('chapel', null);
A.ZONES.chapel.props.forEach(function (p, i) {
  G.player.x = p.x - 0.5; G.player.y = p.y; G.player.ang = 0;
  if (p.type !== 'candle' && p.type !== 'altar') return; // only interactive chapel props
  var tgt = T.targets();
  if (!tgt) { errors++; console.log('  FAIL no prop target ' + p.type); return; }
  tgt.act();
  if (G.mode === 'keypad' || G.mode === 'note') G.mode = 'play';
});
console.log('  candles=' + G.flags.candles + ' silence=' + G.flags.silence);

T.loadZone('hydro', null);
G.flags.fuses = 3;
A.ZONES.hydro.props.forEach(function (p) {
  G.player.x = p.x - 0.5; G.player.y = p.y; G.player.ang = 0;
  var tgt = T.targets();
  if (tgt) tgt.act();
  if (G.mode !== 'play') G.mode = 'play';
});
console.log('  power=' + G.flags.power);

// keypad
console.log('keypad...');
T.loadZone('greenhouse', null);
G.player.x = 9.5; G.player.y = 18.5; G.player.ang = 0;
var kp = T.targets();
if (!kp) { errors++; console.log('  FAIL no keypad target'); }
else {
  kp.act();
  ['4', '1', '9'].forEach(function (d) {
    var btn = els.padKeys.children['1234567890'.indexOf(d)];
    btn.onclick();
  });
  var open = G.grid[18][10] !== 'C';
  console.log('  code door open=' + open + ' mode=' + G.mode);
  if (!open) { errors++; console.log('  FAIL code door did not open'); }
  G.mode = 'play';
}

// casebook
console.log('casebook...');
T.loadZone('lobby', null);
T.key({ code: 'Tab' }, true);
if (G.mode !== 'journal') { errors++; console.log('  FAIL Tab did not open the casebook'); }
else {
  var jb = els.journalBody.innerHTML || '';
  if (jb.indexOf('The Night So Far') < 0) { errors++; console.log('  FAIL casebook has no story summary'); }
  // read one note, reopen, and check that it is listed
  T.key({ code: 'Tab' }, true);
  if (G.mode !== 'play') { errors++; console.log('  FAIL Tab did not close the casebook'); }
  var lobbyNote = A.ZONES.lobby.notes[0];
  G.player.x = lobbyNote.x - 0.4; G.player.y = lobbyNote.y; G.player.ang = 0;
  var nt = T.targets();
  if (nt) { nt.act(); G.mode = 'play'; }
  T.openJournal();
  var jb2 = els.journalBody.innerHTML || '';
  if (jb2.indexOf('Files (') < 0 || jb2.indexOf(lobbyNote.title) < 0) { errors++; console.log('  FAIL read note missing from the casebook'); }
  T.closeJournal();
}

// combat
console.log('combat...');
T.loadZone('eastwing', null);
G.player.hasRevolver = true; G.player.weapon = 3; G.player.ammo = 6;
var e = A.Game.state().enemies.eastwing[0];
G.player.x = e.x - 2; G.player.y = e.y; G.player.ang = 0;
var before = e.hp;
global.document.pointerLockElement = els.game;
els.game.dispatch('click', {});
els.game.dispatch('click', {});
step(2);
console.log('  ammo=' + G.player.ammo + ' enemyHp ' + before + '->' + e.hp);
if (G.player.ammo !== 4) { errors++; console.log('  FAIL shots did not use ammo'); }
if (e.hp >= before) { errors++; console.log('  FAIL hitscan did not damage enemy'); }

// reload uses spare rounds only
console.log('reload...');
G.player.hasRevolver = true; G.player.weapon = 3; G.player.ammo = 0; G.player.reserve = 6;
T.key({ code: 'KeyG' }, true);
console.log('  ammo=' + G.player.ammo + ' reserve=' + G.player.reserve);
if (G.player.ammo !== 6 || G.player.reserve !== 0) { errors++; console.log('  FAIL reload did not use the reserve'); }
G.player.ammo = 0; G.player.reserve = 0;
T.key({ code: 'KeyG' }, true);
if (G.player.ammo !== 0) { errors++; console.log('  FAIL reload created free rounds'); }

// weapon wheel: hold R, pick the pipe, release R
console.log('weapon wheel...');
T.give('pipe');
G.player.weapon = 1; G.wheel = false;
T.key({ code: 'KeyR' }, true);
if (!G.wheel) { errors++; console.log('  FAIL holding R did not open the wheel'); }
T.key({ code: 'ArrowDown' }, true);
var sel1 = G.wheelSel;
T.key({ code: 'KeyR' }, true); // key repeat while R is held
if (G.wheelSel !== sel1) { errors++; console.log('  FAIL key repeat reset the wheel choice'); }
T.key({ code: 'KeyR' }, false);
console.log('  weapon=' + G.player.weapon + ' hasPipe=' + G.player.hasPipe);
if (G.player.weapon !== 2) { errors++; console.log('  FAIL wheel did not equip the pipe'); }
if (G.wheel) { errors++; console.log('  FAIL wheel stayed open'); }

// doors are solid, visible and open
console.log('doors...');
T.loadZone('lobby', null);
G.player.x = 15.5; G.player.y = 13.4; G.player.ang = Math.PI / 2;
if (!T.blocked(15.5, 14.5, 0.2)) { errors++; console.log('  FAIL closed door is not solid'); }
var dr = T.targets();
if (!dr) { errors++; console.log('  FAIL no door target'); }
else dr.act();
console.log('  door tile=' + G.grid[14][15] + ' open=' + !!G.open.lobby);
if (G.grid[14][15] !== '.') { errors++; console.log('  FAIL door did not open'); }
if (T.blocked(15.5, 14.5, 0.2)) { errors++; console.log('  FAIL open door still blocks'); }

// props block movement
console.log('prop collision...');
T.loadZone('lobby', null);
if (!T.blocked(5.5, 6.5, 0.2)) { errors++; console.log('  FAIL crate does not block'); }
if (T.blocked(15.5, 10.5, 0.2)) { errors++; console.log('  FAIL empty floor blocks'); }

// calm injector: +12 numbness, +30 health
console.log('injector...');
G.player.health = 50; G.player.numbness = 10; G.calm = 1;
T.key({ code: 'KeyQ' }, true);
console.log('  hp=' + G.player.health + ' numb=' + G.player.numbness + ' calm=' + G.calm);
if (G.player.health !== 80 || G.player.numbness !== 22 || G.calm !== 0) { errors++; console.log('  FAIL injector numbers'); }

// endings
console.log('endings...');
['nora', 'wren', 'evidence', 'burn'].forEach(function (k) {
  G.player.numbness = 10; G.tapes = 3; G.mercy = 8;
  try { T.finalChoice(k); } catch (er) { errors++; console.log('  FAIL ending ' + k + ': ' + er.message); }
  G.mode = 'play';
});

// save / load
console.log('save/load...');
T.save();
T.load();
step(5);
console.log('  save ok, zone=' + A.Game.state().zoneId);

console.log(errors ? 'SMOKE TEST FAILED (' + errors + ')' : 'SMOKE TEST OK');
process.exit(errors ? 1 : 0);
