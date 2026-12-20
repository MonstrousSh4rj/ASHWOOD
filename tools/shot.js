/* ASHWOOD - screenshot helper. node tools/shot.js */
var fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
var CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
var PORT = 9334, URL = 'http://127.0.0.1:8123/';
var SHOT_DIR = path.join(os.tmpdir(), 'ashwood-shots');
var PROFILE = fs.mkdtempSync(path.join(os.tmpdir(), 'ashwood-shot-'));
fs.mkdirSync(SHOT_DIR, { recursive: true });
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

async function main() {
  var chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run',
    '--remote-debugging-port=' + PORT, '--user-data-dir=' + PROFILE,
    '--window-size=1280,720', '--hide-scrollbars', URL], { stdio: 'ignore' });
  var list = null;
  for (var i = 0; i < 80 && !list; i++) {
    try {
      var l = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
      list = l.filter(function (t) { return t.type === 'page' && t.url.indexOf('8123') >= 0; })[0];
    } catch (e) { }
    if (!list) await sleep(250);
  }
  var ws = new WebSocket(list.webSocketDebuggerUrl);
  await new Promise(function (res, rej) { ws.onopen = res; ws.onerror = rej; });
  var id = 0, wait = new Map();
  ws.onmessage = function (ev) {
    var m = JSON.parse(ev.data);
    if (m.id && wait.has(m.id)) { var w = wait.get(m.id); wait.delete(m.id); m.error ? w.rej(new Error(m.error.message)) : w.res(m.result); }
  };
  function send(method, params) {
    var i = ++id;
    return new Promise(function (res, rej) { wait.set(i, { res: res, rej: rej }); ws.send(JSON.stringify({ id: i, method: method, params: params || {} })); });
  }
  async function evalx(expression) {
    var r = await send('Runtime.evaluate', { expression: expression, returnByValue: true, userGesture: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text);
    return r.result.value;
  }
  async function shot(name) {
    var r = await send('Page.captureScreenshot', { format: 'png' });
    var f = path.join(SHOT_DIR, name + '.png');
    fs.writeFileSync(f, Buffer.from(r.data, 'base64'));
    console.log(f);
  }
  await send('Page.enable'); await send('Runtime.enable');
  for (var k = 0; k < 100; k++) {
    if (await evalx('!!(window.ASH && ASH.Game && ASH.Game.state())').catch(function () { return false; })) break;
    await sleep(100);
  }
  await sleep(300);
  await evalx("document.getElementById('btnBegin').click()");
  await sleep(900);
  await shot('s-lobby');
  await evalx("(function(){var p=ASH.Game.state().player;p.x=15.5;p.y=11.2;p.ang=Math.PI/2;p.look=0;return 0;})()");
  await sleep(500);
  await shot('s-door');
  await evalx("ASH.Game._test.give('pipe');ASH.Game.state().player.weapon=2;ASH.Game.state().atkT=0.55;0");
  await sleep(200);
  await shot('s-pipe');
  await evalx("ASH.Game._test.key({code:'KeyR'},true);0");
  await sleep(300);
  await shot('s-wheel');
  await evalx("ASH.Game._test.key({code:'KeyR'},false);ASH.Game.state().player.look=-70;0");
  await sleep(300);
  await shot('s-look');
  await evalx("ASH.Game.state().player.look=0;0");
  var zones = ['eastwing', 'greenhouse', 'hydro', 'chapel', 'sublevel'];
  for (var z = 0; z < zones.length; z++) {
    await evalx("ASH.Game._test.loadZone(" + JSON.stringify(zones[z]) + ", null)");
    await sleep(600);
    await shot('s-' + zones[z]);
  }
  await evalx("ASH.Game._test.loadZone('sublevel', null); ASH.Game.state().player.x=21.6; ASH.Game.state().player.y=8.5; ASH.Game.state().player.ang=-0.4;0");
  await sleep(500);
  await shot('s-nora');
  ws.close(); chrome.kill();
  await sleep(400);
  try { fs.rmSync(PROFILE, { recursive: true, force: true }); } catch (e) { }
}
main().catch(function (e) { console.error('SHOT ERROR ' + e.message); process.exit(1); });
