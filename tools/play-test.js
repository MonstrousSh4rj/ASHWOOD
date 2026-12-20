/* ASHWOOD - browser play test.
   Starts headless Chrome, plays the game to each ending with real key events,
   checks that the audio graph runs, and writes screenshots.
   node tools/play-test.js [A|B|C|D] */
var fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');

var CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
var PORT = 9333, URL = 'http://127.0.0.1:8123/';
var SHOT_DIR = path.join(os.tmpdir(), 'ashwood-shots');
var PROFILE = fs.mkdtempSync(path.join(os.tmpdir(), 'ashwood-profile-'));
var PILOT = fs.readFileSync(path.join(__dirname, 'pilot.js'), 'utf8');
var schemes = process.argv[2] ? [process.argv[2].toUpperCase()] : ['A', 'B', 'C', 'D'];

fs.mkdirSync(SHOT_DIR, { recursive: true });

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

async function getJSON(u) {
  var r = await fetch(u);
  return r.json();
}

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.wait = new Map();
    var self = this;
    ws.onmessage = function (ev) {
      var m = JSON.parse(ev.data);
      if (m.id && self.wait.has(m.id)) {
        var w = self.wait.get(m.id); self.wait.delete(m.id);
        if (m.error) w.reject(new Error(m.error.message)); else w.resolve(m.result);
      }
    };
    ws.onclose = function () {
      self.wait.forEach(function (w) { w.reject(new Error('socket closed')); });
      self.wait.clear();
    };
  }
  send(method, params) {
    var self = this, id = ++this.id;
    return new Promise(function (resolve, reject) {
      self.wait.set(id, { resolve: resolve, reject: reject });
      self.ws.send(JSON.stringify({ id: id, method: method, params: params || {} }));
    });
  }
  async eval(expression, awaitPromise) {
    var r = await this.send('Runtime.evaluate', {
      expression: expression, awaitPromise: !!awaitPromise, returnByValue: true, userGesture: true
    });
    if (r.exceptionDetails) throw new Error('page exception: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
    return r.result.value;
  }
  async shot(name) {
    var r = await this.send('Page.captureScreenshot', { format: 'png' });
    var file = path.join(SHOT_DIR, name + '.png');
    fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
    return file;
  }
  async click(sel) {
    var box = await this.eval('(function(){var e=document.querySelector(' + JSON.stringify(sel) + ');if(!e)return null;var r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()');
    if (!box) throw new Error('no element ' + sel);
    await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.x, y: box.y, button: 'left', clickCount: 1 });
    await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.x, y: box.y, button: 'left', clickCount: 1 });
  }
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
      var l = await getJSON('http://127.0.0.1:' + PORT + '/json/list');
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

  async function ready() {
    for (var i = 0; i < 200; i++) {
      var ok = await cdp.eval('!!(window.ASH && ASH.Game && ASH.Game.state())', false).catch(function () { return false; });
      if (ok) return;
      await sleep(100);
    }
    throw new Error('game did not load');
  }
  await sleep(400);
  await ready();

  console.log('title screenshot: ' + await cdp.shot('00-title'));

  // sound check: trusted click starts the AudioContext
  await cdp.click('#btnBegin');
  await sleep(700);
  var mode = await cdp.eval('ASH.Game.state().mode');
  console.log('after Begin click: mode=' + mode);
  var snd = await cdp.eval(`(function(){
    var out={state:'none',errors:[]};
    try{
      ASH.Audio.unlock();
      var names=['step','door','pickup','deny','gun','knife','hit','hurt','inject','heart','hum','scream','type','chime','lullaby'];
      names.forEach(function(n){
        try{ if(n==='step') ASH.Audio.step(false); else if(n==='hum') ASH.Audio.hum(1); else ASH.Audio[n](); }
        catch(e){ out.errors.push(n+': '+e.message); }
      });
      out.state=ASH.Audio.state();
      out.muted=ASH.Audio.isMuted();
    }catch(e){ out.errors.push('init: '+e.message); }
    return out;
  })()`);
  console.log('AUDIO:', JSON.stringify(snd));
  console.log('lobby screenshot: ' + await cdp.shot('01-lobby'));

  var results = [];
  for (var s = 0; s < schemes.length; s++) {
    var sch = schemes[s];
    process.stdout.write('\n=== ending ' + sch + ' ===\n');
    if (s > 0) {
      await cdp.send('Page.reload');
      await sleep(1200);
      await ready();
      await cdp.click('#btnBegin');
      await sleep(600);
    }
    await cdp.eval(PILOT + '\n0');
    var t0 = Date.now();
    var res;
    try {
      res = await cdp.eval('window.__pilotRun(' + JSON.stringify({ scheme: sch, inject: sch === 'A' }) + ')', true);
    } catch (e) {
      res = { scheme: sch, error: e.message };
    }
    res.seconds = Math.round((Date.now() - t0) / 1000);
    (res.log || []).forEach(function (l) { console.log('  ' + l); });
    console.log('  RESULT ' + JSON.stringify({ ending: res.ending, mode: res.mode, numb: res.numb, tapes: res.tapes, mercy: res.mercy, hp: res.hp, sec: res.seconds, error: res.error }));
    res.shot = await cdp.shot('10-ending-' + sch);
    results.push(res);
    console.log('  screenshot: ' + res.shot);
    if (sch === 'D') {
      await sleep(300);
      console.log('  zone shot: ' + await cdp.shot('20-sublevel-end'));
    }
  }

  console.log('\nSUMMARY');
  results.forEach(function (r) {
    console.log('  ' + r.scheme + ': ' + (r.error ? 'ERROR ' + r.error : r.ending + ' (' + r.seconds + 's, numbness ' + r.numb + ', mercy ' + r.mercy + ')'));
  });

  ws.close();
  chrome.kill();
  await sleep(500);
  try { fs.rmSync(PROFILE, { recursive: true, force: true }); } catch (e) { }
  var bad = results.filter(function (r) { return r.error || !r.ending || r.ending.indexOf(r.scheme) !== 0; });
  process.exit(bad.length ? 1 : 0);
}

main().catch(function (e) {
  console.error('PLAY TEST ERROR: ' + e.message);
  process.exit(1);
});
