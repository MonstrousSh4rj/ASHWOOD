/* ASHWOOD 3D - scripted flow test. node tools/test3d.js (server on 8123) */
var fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
var CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
var PORT = 9336, URL = 'http://127.0.0.1:8123/3d/index.html';
var PROFILE = fs.mkdtempSync(path.join(os.tmpdir(), 'ashwood3d-test-'));
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

async function main() {
  var chrome = spawn(CHROME, ['--headless=new', '--no-first-run', '--hide-scrollbars', '--mute-audio',
    '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist',
    '--remote-debugging-port=' + PORT, '--user-data-dir=' + PROFILE, '--window-size=960,540', URL], { stdio: 'ignore' });
  var list = null;
  for (var i = 0; i < 120 && !list; i++) {
    try {
      var l = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
      list = l.filter(function (t) { return t.type === 'page' && t.url.indexOf('8123') >= 0; })[0];
    } catch (e) { }
    if (!list) await sleep(250);
  }
  if (!list) throw new Error('no page target');
  var ws = new WebSocket(list.webSocketDebuggerUrl);
  await new Promise(function (res, rej) { ws.onopen = res; ws.onerror = rej; });
  var id = 0, wait = new Map(), errors = [];
  ws.onmessage = function (ev) {
    var m = JSON.parse(ev.data);
    if (m.id && wait.has(m.id)) { var w = wait.get(m.id); wait.delete(m.id); m.error ? w.rej(new Error(m.error.message)) : w.res(m.result); }
    if (m.method === 'Runtime.exceptionThrown') { var d = m.params.exceptionDetails; errors.push('EXC: ' + (d.exception && d.exception.description || d.text)); }
  };
  function send(method, params) {
    var i = ++id;
    return new Promise(function (res, rej) { wait.set(i, { res: res, rej: rej }); ws.send(JSON.stringify({ id: i, method: method, params: params || {} })); });
  }
  async function evalx(expression) {
    var r = await send('Runtime.evaluate', { expression: expression, returnByValue: true, userGesture: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception ? r.exceptionDetails.exception.description : r.exceptionDetails.text);
    return r.result.value;
  }
  var pass = 0, fail = 0;
  function check(name, got, want) {
    var ok = JSON.stringify(got) === JSON.stringify(want);
    if (ok) pass++; else fail++;
    console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  got=' + JSON.stringify(got) + ' want=' + JSON.stringify(want)));
  }
  await send('Page.enable'); await send('Runtime.enable');
  for (var k = 0; k < 200; k++) {
    var ok = await evalx('!!(window.A3 && A3.state && A3.state() && A3.handle)').catch(function () { return false; });
    if (ok) break; await sleep(100);
  }
  await sleep(300);
  await evalx("A3.begin(); A3.state().noLock = true; 0");
  await sleep(400);
  check('start zone', await evalx('A3.state().zoneId'), 'lobby');

  async function tick(n) { await evalx("A3.test.tick(0.05, " + (n || 2) + "); 0"); }
  async function lookAt(px, py, tx, ty) {
    await evalx("A3.test.look(" + px + "," + py + "," + tx + "," + ty + "); 0");
    await tick(2);
  }
  async function prompt() { return await evalx("document.getElementById('prompt').textContent"); }
  async function pressE() {
    await evalx("A3.test.key({code:'KeyE', repeat:false}, true); 0");
    await tick(2);
  }
  async function tpWait(x, y, ang) { await evalx("A3.test.tp(" + x + "," + y + "," + ang + "); 0"); await tick(3); }

  /* lobby: flashlight, note, exit */
  await lookAt(8.5, 10.6, 8.5, 9.5);
  check('flashlight prompt', await prompt(), '[E] Take Flashlight');
  await pressE();
  check('flashlight taken', await evalx('A3.state().hasTorch && A3.state().torch'), true);
  await lookAt(12.5, 13.6, 12.5, 12.5);
  check('note prompt', await prompt(), '[E] Read note');
  await pressE();
  check('note open', await evalx('A3.state().mode'), 'note');
  await evalx("A3.test.key({code:'Escape', repeat:false}, true); 0"); await sleep(150);
  check('note close', await evalx('A3.state().mode'), 'play');
  await tpWait(15.5, 3.5, -Math.PI / 2);
  check('lobby -> eastwing', await evalx('A3.state().zoneId'), 'eastwing');

  /* eastwing: keycard, keycard door, tape 1, exit */
  await lookAt(5.5, 9.6, 5.5, 8.5);
  check('keycard prompt', await prompt(), '[E] Take Ward Keycard');
  await pressE();
  check('keycard taken', await evalx('A3.state().flags.keycard'), true);
  await lookAt(15.5, 15.4, 15.5, 14.5);
  check('K door prompt', await prompt(), '[E] Open door with keycard');
  await pressE();
  check('K door open', await evalx("A3.state().grid[14][15]"), '.');
  await lookAt(26.5, 12.6, 26.5, 11.5);
  check('tape1 prompt', await prompt(), '[E] Take Tape 1: Intake');
  await pressE();
  check('tapes after 1', await evalx('A3.state().tapes'), 1);
  await tpWait(28.5, 19.5, 0);
  check('eastwing -> greenhouse', await evalx('A3.state().zoneId'), 'greenhouse');

  /* greenhouse: revolver, keypad 419, tape 2, exit */
  await lookAt(12.5, 6.6, 12.5, 5.5);
  check('revolver prompt', await prompt(), '[E] Take Revolver');
  await pressE();
  check('has revolver', await evalx('A3.state().player.hasRevolver && A3.state().player.weapon'), 3);
  await lookAt(11.6, 18.5, 10.5, 18.5);
  check('keypad door prompt', await prompt(), '[E] Enter door code');
  await pressE();
  check('keypad open', await evalx('A3.state().mode'), 'keypad');
  await evalx("A3.padPress('4'); A3.padPress('1'); A3.padPress('9'); 0"); await sleep(250);
  check('keypad code', await evalx('A3.state().flags.code'), true);
  check('C door open', await evalx("A3.state().grid[18][10]"), '.');
  await lookAt(24.5, 21.6, 24.5, 20.5);
  check('tape2 prompt', await prompt(), '[E] Take Tape 2: The Choir');
  await pressE();
  check('tapes after 2', await evalx('A3.state().tapes'), 2);
  await tpWait(29.5, 19.5, 0);
  check('greenhouse -> hydro', await evalx('A3.state().zoneId'), 'hydro');

  /* hydro: three fuses, breaker, exit */
  var fuses = [[6.5, 5.5, 6.5, 6.6, 'Take Ceramic Fuse'], [26.5, 6.5, 26.5, 7.6, 'Take Ceramic Fuse'], [25.5, 17.5, 25.5, 18.6, 'Take Ceramic Fuse']];
  for (var f = 0; f < fuses.length; f++) {
    await lookAt(fuses[f][2], fuses[f][3], fuses[f][0], fuses[f][1]);
    check('fuse prompt ' + (f + 1), await prompt(), '[E] ' + fuses[f][4]);
    await pressE();
  }
  check('fuses = 3', await evalx('A3.state().flags.fuses'), 3);
  await lookAt(26.4, 10.5, 27.4, 10.5);
  check('breaker prompt', await prompt(), '[E] Breaker (3/3 fuses)');
  await pressE();
  check('power on', await evalx('A3.state().flags.power'), true);
  await tpWait(16.5, 23.5, Math.PI / 2);
  check('hydro -> chapel', await evalx('A3.state().zoneId'), 'chapel');

  /* chapel: three candles, tape 3, exit */
  var cands = [[10.5, 10.5, 10.5, 11.7], [16.5, 10.5, 16.5, 11.7], [22.5, 10.5, 22.5, 11.7]];
  for (var c = 0; c < cands.length; c++) {
    await lookAt(cands[c][2], cands[c][3], cands[c][0], cands[c][1]);
    check('candle prompt ' + (c + 1), await prompt(), '[E] Put out the candle');
    await pressE();
  }
  check('silence', await evalx('A3.state().flags.silence'), true);
  await lookAt(25.5, 7.6, 25.5, 6.5);
  check('tape3 prompt', await prompt(), '[E] Take Tape 3: Nora');
  await pressE();
  check('tapes after 3', await evalx('A3.state().tapes'), 3);
  await tpWait(16.5, 2.5, -Math.PI / 2);
  check('chapel -> sublevel', await evalx('A3.state().zoneId'), 'sublevel');

  /* sublevel: final choices + endings */
  await lookAt(21.6, 8.5, 22.5, 8.5);
  check('nora prompt', await prompt(), '[E] Carry Nora out');
  check('mercy', await evalx('A3.state().mercy'), 11);
  await pressE();
  check('ending D (nora)', await evalx('A3.state().ending'), 'D');
  await evalx("A3.test.key({code:'Escape', repeat:false}, true); 0");
  await evalx("A3.showScreen('screen-end', false); A3.state().mode = 'play'; 0");
  await evalx("A3.finalChoice('burner'); 0");
  check('ending B (burner)', await evalx('A3.state().ending'), 'B');
  await evalx("A3.showScreen('screen-end', false); A3.state().mode = 'play'; 0");
  await evalx("A3.finalChoice('evidence'); 0");
  check('ending B (evidence)', await evalx('A3.state().ending'), 'B');
  await evalx("A3.showScreen('screen-end', false); A3.state().mode = 'play'; A3.state().tapes = 2; A3.finalChoice('wren'); 0");
  check('ending C (wren, 2 tapes)', await evalx('A3.state().ending'), 'C');
  await evalx("A3.showScreen('screen-end', false); A3.state().mode = 'play'; A3.state().tapes = 3; A3.state().player.numbness = 70; A3.finalChoice('nora'); 0");
  check('ending A (high numbness)', await evalx('A3.state().ending'), 'A');
  await evalx("A3.showScreen('screen-end', false); A3.state().mode = 'play'; A3.state().player.health = 5; A3.test.hurt(10); 0"); await sleep(100);
  check('death state', await evalx('A3.state().mode'), 'dead');
  await tick(40);
  check('respawn', await evalx('A3.state().mode'), 'play');
  check('respawn health', await evalx('A3.state().player.health'), 60);

  console.log('ERRORS: ' + errors.length);
  errors.slice(0, 10).forEach(function (e) { console.log(e); });
  console.log('RESULT: ' + pass + ' passed, ' + fail + ' failed');
  ws.close(); chrome.kill();
  await sleep(300);
  try { fs.rmSync(PROFILE, { recursive: true, force: true }); } catch (e) { }
  process.exit(fail || errors.length ? 1 : 0);
}
main().catch(function (e) { console.error('TEST ERROR ' + e.message); process.exit(1); });
