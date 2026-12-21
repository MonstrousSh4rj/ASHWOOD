/* ASHWOOD 3D - screenshot helper. node tools/shot3d.js [zone ...] */
var fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
var CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
var PORT = 9335, URL = 'http://127.0.0.1:8123/3d/index.html';
var SHOT_DIR = path.join(os.tmpdir(), 'ashwood3d-shots');
var PROFILE = fs.mkdtempSync(path.join(os.tmpdir(), 'ashwood3d-shot-'));
fs.mkdirSync(SHOT_DIR, { recursive: true });
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

async function main() {
  var only = process.argv.slice(2);
  var chrome = spawn(CHROME, ['--headless=new', '--no-first-run', '--hide-scrollbars',
    '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist',
    '--remote-debugging-port=' + PORT, '--user-data-dir=' + PROFILE,
    '--window-size=1280,720', URL], { stdio: 'ignore' });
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
    if (m.method === 'Runtime.exceptionThrown') {
      var d = m.params.exceptionDetails;
      errors.push('EXC: ' + (d.exception && d.exception.description || d.text));
    }
    if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning')) {
      errors.push('CONSOLE ' + m.params.type + ': ' + m.params.args.map(function (a) { return a.value || a.description || ''; }).join(' '));
    }
  };
  function send(method, params) {
    var i = ++id;
    return new Promise(function (res, rej) { wait.set(i, { res: res, rej: rej }); ws.send(JSON.stringify({ id: i, method: method, params: params || {} })); });
  }
  async function evalx(expression) {
    var r = await send('Runtime.evaluate', { expression: expression, returnByValue: true, userGesture: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception ? r.exceptionDetails.exception.description : r.exceptionDetails.text);
    return r.result.value;
  }
  async function shot(name) {
    var r = await send('Page.captureScreenshot', { format: 'png' });
    var f = path.join(SHOT_DIR, name + '.png');
    fs.writeFileSync(f, Buffer.from(r.data, 'base64'));
    console.log(f);
  }
  await send('Page.enable'); await send('Runtime.enable');
  for (var k = 0; k < 150; k++) {
    var ok = await evalx('!!(window.A3 && A3.state && A3.state() && A3.handle)').catch(function () { return false; });
    if (ok) break;
    await sleep(100);
  }
  await sleep(400);
  await evalx("document.getElementById('btnBegin').click(); A3.state().noLock = true; 0").catch(function (e) { errors.push('BEGIN: ' + e.message); });
  await sleep(1500);
  var zones = only.length ? only : ['lobby', 'eastwing', 'greenhouse', 'hydro', 'chapel', 'sublevel'];
  for (var z = 0; z < zones.length; z++) {
    var zn = zones[z];
    if (zn !== 'lobby' || z > 0) {
      await evalx("A3.loadZone(" + JSON.stringify(zn) + ", null); 0").catch(function (e) { errors.push('ZONE ' + zn + ': ' + e.message); });
      await sleep(900);
    }
    await shot('z-' + zn);
  }
  /* extra views of the new puzzle objects */
  await evalx("A3.loadZone('greenhouse', null); 0").catch(function (e) { errors.push('PLATE: ' + e.message); });
  await sleep(800);
  await evalx("A3.test.look(11.5, 10.7, 11.5, 8.5, -0.28); 0"); await sleep(1000);
  await shot('z-plate');
  await evalx("A3.loadZone('hydro', null); 0").catch(function (e) { errors.push('VALVE: ' + e.message); });
  await sleep(800);
  await evalx("A3.test.look(14.5, 19.4, 14.5, 17.5, -0.16); 0"); await sleep(1000);
  await shot('z-valves');
  await evalx("A3.loadZone('chapel', null); 0").catch(function (e) { errors.push('BELL: ' + e.message); });
  await sleep(800);
  await evalx("A3.test.look(15.5, 10.8, 15.5, 7.5, -0.05); 0"); await sleep(1000);
  await shot('z-bells');

  /* torch shot in the lobby, looking across the hall */
  await evalx("A3.loadZone('lobby', null); var G = A3.state(); G.hasTorch = true; G.torch = true; A3.test.look(7.5, 11.5, 20.5, 8.5, -0.05); 0");
  await sleep(1200);
  await shot('z-torch');
  console.log('ERRORS: ' + errors.length);
  errors.slice(0, 25).forEach(function (e) { console.log(e); });
  ws.close(); chrome.kill();
  await sleep(400);
  try { fs.rmSync(PROFILE, { recursive: true, force: true }); } catch (e) { }
}
main().catch(function (e) { console.error('SHOT ERROR ' + e.message); process.exit(1); });
