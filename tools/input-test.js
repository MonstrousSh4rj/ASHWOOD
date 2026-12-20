/* ASHWOOD - real input test in headless Chrome.
   Drives the page with CDP mouse and key events (not JS shortcuts):
   look, fire, reload, weapon wheel, volume slider, pause/resume.
   node tools/input-test.js */
var fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');

var CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
var PORT = 9335, URL = 'http://127.0.0.1:8123/';
var PROFILE = fs.mkdtempSync(path.join(os.tmpdir(), 'ashwood-input-'));

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.wait = new Map(); this.errors = [];
    var self = this;
    ws.onmessage = function (ev) {
      var m = JSON.parse(ev.data);
      if (m.id && self.wait.has(m.id)) {
        var w = self.wait.get(m.id); self.wait.delete(m.id);
        if (m.error) w.reject(new Error(m.error.message)); else w.resolve(m.result);
        return;
      }
      if (m.method === 'Runtime.exceptionThrown') {
        var d = m.params.exceptionDetails;
        self.errors.push(d.exception && d.exception.description || d.text);
      }
      if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
        self.errors.push(m.params.entry.text);
      }
    };
  }
  send(method, params) {
    var self = this, id = ++this.id;
    return new Promise(function (resolve, reject) {
      self.wait.set(id, { resolve: resolve, reject: reject });
      self.ws.send(JSON.stringify({ id: id, method: method, params: params || {} }));
    });
  }
  async eval(expression) {
    var r = await this.send('Runtime.evaluate', {
      expression: expression, returnByValue: true, userGesture: true, awaitPromise: true
    });
    if (r.exceptionDetails) throw new Error('page exception: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
    return r.result.value;
  }
  async move(x, y) {
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x, y: y, button: 'none', buttons: 0 });
  }
  async click(x, y) {
    await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: x, y: y, button: 'left', buttons: 1, clickCount: 1 });
    await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x, y: y, button: 'left', buttons: 0, clickCount: 1 });
  }
  async key(type, code, keyName, vk) {
    await this.send('Input.dispatchKeyEvent', {
      type: type, code: code, key: keyName, windowsVirtualKeyCode: vk,
      nativeVirtualKeyCode: vk, text: type === 'keyDown' && keyName.length === 1 ? keyName : undefined
    });
  }
  async pressKey(code, keyName, vk) {
    await this.key('keyDown', code, keyName, vk);
    await this.key('keyUp', code, keyName, vk);
  }
}

var checks = [];
function check(name, ok, detail) {
  checks.push({ name: name, ok: !!ok, detail: detail || '' });
  console.log((ok ? '  PASS ' : '  FAIL ') + name + (detail ? '  (' + detail + ')' : ''));
}

async function main() {
  var chrome = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--remote-debugging-port=' + PORT, '--user-data-dir=' + PROFILE,
    '--window-size=1280,720', '--hide-scrollbars', '--mute-audio=false',
    URL
  ], { stdio: 'ignore' });

  var list = null;
  for (var i = 0; i < 80; i++) {
    try {
      var l = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
      list = l.filter(function (t) { return t.type === 'page' && t.url.indexOf('8123') >= 0; })[0];
      if (list) break;
    } catch (e) { }
    await sleep(250);
  }
  if (!list) throw new Error('chrome devtools did not start');

  var ws = new WebSocket(list.webSocketDebuggerUrl);
  await new Promise(function (res, rej) { ws.onopen = res; ws.onerror = rej; });
  var cdp = new CDP(ws);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Log.enable');

  for (var w = 0; w < 200; w++) {
    var ok = await cdp.eval('!!(window.ASH && ASH.Game && ASH.Game.state())').catch(function () { return false; });
    if (ok) break;
    await sleep(100);
  }

  var box = await cdp.eval(`(function(){
    var r=document.getElementById('game').getBoundingClientRect();
    return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height};
  })()`);
  var cx = box.x, cy = box.y;

  // 1) begin with a real click
  var b = await cdp.eval(`(function(){var r=document.getElementById('btnBegin').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
  await cdp.click(b.x, b.y);
  await sleep(500);
  check('Begin click starts the game', await cdp.eval('ASH.Game.state().mode') === 'play');

  // 2) mouse look, horizontal and vertical
  await cdp.click(cx, cy);
  await sleep(400);
  var locked = await cdp.eval('document.pointerLockElement === document.getElementById("game")');
  var before = await cdp.eval('({a:ASH.Game.state().player.ang,l:ASH.Game.state().player.look})');
  await cdp.move(cx + 120, cy + 40);
  await sleep(120);
  await cdp.move(cx + 240, cy + 90);
  await sleep(160);
  var after = await cdp.eval('({a:ASH.Game.state().player.ang,l:ASH.Game.state().player.look})');
  check('Mouse look turns the view', Math.abs(after.a - before.a) > 0.005,
    'ang ' + before.a.toFixed(3) + ' -> ' + after.a.toFixed(3) + ', pointer lock=' + locked);
  check('Mouse look moves the camera up / down', Math.abs(after.l - before.l) > 0.5,
    'pitch ' + before.l.toFixed(1) + ' -> ' + after.l.toFixed(1));

  // 3) fire with a real click
  await cdp.eval('ASH.Game._test.give("revolver")');
  await cdp.eval('ASH.Game.state().player.weapon = 3');
  await sleep(100);
  var ammo0 = await cdp.eval('ASH.Game.state().player.ammo');
  await cdp.click(cx, cy);
  await sleep(200);
  var ammo1 = await cdp.eval('ASH.Game.state().player.ammo');
  check('Left click fires the revolver', ammo1 === ammo0 - 1, ammo0 + ' -> ' + ammo1);
  var swing = await cdp.eval('ASH.Game.state().atkT');
  check('Weapon arm plays the attack animation', swing > 0, 'atkT=' + Number(swing).toFixed(2));

  // 4) reload with a real key
  await sleep(500);
  var res0 = await cdp.eval('ASH.Game.state().player.reserve');
  await cdp.pressKey('KeyG', 'g', 71);
  await sleep(200);
  var r2 = await cdp.eval('({a:ASH.Game.state().player.ammo,r:ASH.Game.state().player.reserve})');
  check('G reloads from the spare rounds', r2.a === 6 && r2.r === res0 - 1, 'ammo=' + r2.a + ' reserve=' + r2.r);

  // 5) weapon wheel: hold R, scroll, release
  await cdp.eval('ASH.Game._test.give("pipe")');
  await cdp.eval('ASH.Game.state().player.weapon = 3');
  await cdp.key('keyDown', 'KeyR', 'r', 82);
  await sleep(150);
  var wheelOpen = await cdp.eval('ASH.Game.state().wheel');
  var wsel0 = await cdp.eval('ASH.Game.state().wheelSel');
  await cdp.move(cx + 140, cy + 10);
  await sleep(250);
  var wsel = await cdp.eval('ASH.Game.state().wheelSel');
  await cdp.key('keyUp', 'KeyR', 'r', 82);
  await sleep(200);
  var wpn = await cdp.eval('ASH.Game.state().player.weapon');
  check('Hold R opens the weapon wheel', wheelOpen === true);
  check('Mouse movement picks another weapon', wsel !== wsel0, 'selected ' + wsel0 + ' -> ' + wsel);
  check('Release R equips the picked weapon', wpn === wsel, 'equipped ' + wpn);

  // 6) pause with ESC, move the volume slider, resume with a click
  await cdp.key('rawKeyDown', 'Escape', 'Escape', 27);
  await cdp.key('keyUp', 'Escape', 'Escape', 27);
  await sleep(250);
  var paused = await cdp.eval('({mode: ASH.Game.state().mode, wheel: ASH.Game.state().wheel})');
  check('ESC pauses the game', paused.mode === 'paused', JSON.stringify(paused));
  var sl = await cdp.eval(`(function(){
    var s=document.querySelector('#screen-pause .volSlider'); if(!s) return null;
    var r=s.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height};
  })()`);
  if (sl) {
    await cdp.click(sl.x + sl.w * 0.2, sl.y + sl.h / 2);
    await sleep(200);
  }
  var vol = await cdp.eval('ASH.Audio.getVolume()');
  check('Volume slider changes the mix', sl && Math.abs(vol - 0.2) < 0.12, 'volume=' + Number(vol).toFixed(2));
  var sound = await cdp.eval(`(function(){ try { ASH.Audio.gun(); return {state: ASH.Audio.state()}; } catch(e){ return {err:e.message}; } })()`);
  check('Audio graph still runs at the new volume', sound.state === 'running', JSON.stringify(sound));

  var rb = await cdp.eval(`(function(){var r=document.getElementById('btnResume').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
  await cdp.click(rb.x, rb.y);
  await sleep(300);
  check('Resume click returns to play', await cdp.eval('ASH.Game.state().mode') === 'play');

  if (cdp.errors.length) {
    console.log('  PAGE ERRORS:');
    cdp.errors.forEach(function (e) { console.log('    ' + e); });
  }
  check('No page errors', cdp.errors.length === 0);

  var bad = checks.filter(function (c) { return !c.ok; });
  console.log('\nINPUT TEST ' + (bad.length ? 'FAILED (' + bad.length + ')' : 'OK'));
  ws.close();
  chrome.kill();
  await sleep(400);
  try { fs.rmSync(PROFILE, { recursive: true, force: true }); } catch (e) { }
  process.exit(bad.length ? 1 : 0);
}

main().catch(function (e) {
  console.error('INPUT TEST ERROR: ' + e.message);
  process.exit(1);
});
