/* ASHWOOD - in-page autopilot. Runs the real game loop with real key events.
   Injected by tools/play-test.js. */
window.__pilotRun = async function (opts) {
  var A = window.ASH;
  var held = {};
  var errors = [], log = [];

  function key(code, down) {
    if (held[code] === down) return;
    held[code] = down;
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code: code, bubbles: true }));
  }
  function release() { Object.keys(held).forEach(function (k) { if (held[k]) key(k, false); }); }
  function press(code) {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: code, bubbles: true }));
    window.dispatchEvent(new KeyboardEvent('keyup', { code: code, bubbles: true }));
  }
  function frame() { return new Promise(function (r) { requestAnimationFrame(function () { r(); }); }); }
  function G() { return A.Game.state(); }

  function walkable(x, y) {
    var g = G().grid, row = g[Math.floor(y)];
    if (!row) return false;
    var ch = row[Math.floor(x)];
    if (ch === 'D' || ch === 'X') return true;
    if (ch !== '.') return false;
    return !A.Game._test.blocked(Math.floor(x) + 0.5, Math.floor(y) + 0.5, 0.2);
  }

  function bfs(sx, sy, tx, ty) {
    var g = G().grid;
    var start = [Math.floor(sx), Math.floor(sy)], goal = [Math.floor(tx), Math.floor(ty)];
    var q = [start], prev = {}, seen = {};
    seen[start[0] + ',' + start[1]] = 1;
    while (q.length) {
      var c = q.shift();
      if (c[0] === goal[0] && c[1] === goal[1]) break;
      var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (var i = 0; i < 4; i++) {
        var nx = c[0] + dirs[i][0], ny = c[1] + dirs[i][1], k = nx + ',' + ny;
        if (seen[k]) continue;
        var row = g[ny];
        if (!row) continue;
        if (!walkable(nx + 0.5, ny + 0.5)) continue;
        seen[k] = 1; prev[k] = c[0] + ',' + c[1]; q.push([nx, ny]);
      }
    }
    var gk = goal[0] + ',' + goal[1];
    if (!seen[gk]) return null;
    var out = [], k = gk, sk = start[0] + ',' + start[1];
    while (k && k !== sk) {
      out.unshift(k.split(',').map(Number));
      k = prev[k];
    }
    return out;
  }

  async function driveTo(tx, ty, tol) {
    var stuck = 0, best = 1e9, z0 = G().zoneId;
    for (var n = 0; n < 2500; n++) {
      if (G().zoneId !== z0) { release(); return 'zone'; }
      if (G().mode !== 'play') { release(); return false; }
      var p = G().player;
      var dx = tx - p.x, dy = ty - p.y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < tol) { release(); return true; }
      if (d < best - 0.25) { best = d; stuck = 0; } else stuck++;
      var want = Math.atan2(dy, dx);
      var diff = ((want - p.ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      key('ArrowLeft', diff < -0.05);
      key('ArrowRight', diff > 0.05);
      key('KeyW', Math.abs(diff) < 1.0);
      if ((stuck > 60 && d < 1.3) || n > 800) { release(); return true; }
      if (stuck > 45) {
        key('KeyD', true);
        await frame(); await frame();
        key('KeyD', false);
      }
      await frame();
    }
    release();
    return false;
  }

  async function walkTo(tx, ty, tol) {
    var p = G().player, z0 = G().zoneId;
    var path = bfs(p.x, p.y, tx, ty);
    if (!path) throw new Error('no path to ' + tx + ',' + ty + ' in ' + G().zoneId);
    var pts = path.map(function (c) { return [c[0] + 0.5, c[1] + 0.5]; });
    pts.push([tx, ty]);
    for (var i = 0; i < pts.length; i++) {
      if (G().zoneId !== z0) { release(); return; }
      var end = i === pts.length - 1 ? (tol || 0.4) : 0.33;
      var r = await driveTo(pts[i][0], pts[i][1], end);
      if (r === 'zone') { release(); return; }
      if (!r) throw new Error('stuck near ' + pts[i][0] + ',' + pts[i][1] + ' in ' + G().zoneId);
    }
    release();
  }

  async function faceTo(ang) {
    for (var n = 0; n < 400; n++) {
      var diff = ((ang - G().player.ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      if (Math.abs(diff) < 0.04) { release(); return; }
      key('ArrowLeft', diff < 0);
      key('ArrowRight', diff > 0);
      await frame();
    }
    release();
  }

  async function useAt(ox, oy, what) {
    var opts4 = [[-1, 0, 0], [1, 0, Math.PI], [0, -1, Math.PI / 2], [0, 1, -Math.PI / 2]];
    var done = false, why = [];
    for (var i = 0; i < 4 && !done; i++) {
      var sx = Math.floor(ox) + 0.5 + opts4[i][0];
      var sy = Math.floor(oy) + 0.5 + opts4[i][1];
      if (!walkable(sx, sy)) { why.push('wall@' + sx + ',' + sy); continue; }
      try { await walkTo(sx, sy, 0.28); } catch (e) { why.push('walk:' + e.message); continue; }
      await faceTo(opts4[i][2]);
      await frame();
      var t = A.Game._test.targets();
      if (!t) {
        var p = G().player;
        why.push('notarget p=' + p.x.toFixed(2) + ',' + p.y.toFixed(2) + ' ang=' + p.ang.toFixed(2) + ' mode=' + G().mode);
        continue;
      }
      press('KeyE');
      await frame(); await frame();
      done = true;
    }
    if (!done) throw new Error('could not use ' + what + ' at ' + ox + ',' + oy + ' in ' + G().zoneId + ' [' + why.join(' | ') + ']');
  }

  async function enterCode(code) {
    var Gs = G();
    if (Gs.mode !== 'keypad') throw new Error('keypad did not open (mode ' + Gs.mode + ')');
    var btns = document.querySelectorAll('#padKeys button');
    for (var i = 0; i < code.length; i++) {
      var hit = null;
      for (var b = 0; b < btns.length; b++) if (btns[b].textContent === code[i]) hit = btns[b];
      if (!hit) throw new Error('no key ' + code[i]);
      hit.click();
      await frame();
    }
    for (var w = 0; w < 90 && G().mode === 'keypad'; w++) await frame();
    if (G().mode === 'keypad') throw new Error('code rejected');
  }

  async function waitZone(id) {
    for (var n = 0; n < 400; n++) {
      if (G().zoneId === id && G().mode === 'play') return;
      await frame();
    }
    throw new Error('never reached zone ' + id + ' (now ' + G().zoneId + ')');
  }

  function snap(tag) {
    var s = G();
    log.push(tag + ' | zone=' + s.zoneId + ' hp=' + Math.round(s.player.health) +
      ' numb=' + Math.round(s.player.numbness) + ' tapes=' + s.tapes + ' calm=' + s.calm +
      ' mercy=' + s.mercy + ' ammo=' + s.player.ammo + '+' + s.player.reserve);
  }

  function calmUse(x, y) {
    return (async function () {
      await useAt(x, y, 'calm');
      press('KeyQ');
      await frame(); await frame();
    })();
  }

  var ROUTES = [
    { zone: 'lobby', steps: [
      { t: 'item', x: 8.5, y: 9.5 },
      { t: 'calm', x: 25.5, y: 11.5, onlyInject: true },
      { t: 'exit', x: 15.5, y: 3.5 }
    ] },
    { zone: 'eastwing', steps: [
      { t: 'item', x: 5.5, y: 8.5 },
      { t: 'door', x: 15.5, y: 15.5, ang: -Math.PI / 2 },
      { t: 'item', x: 26.5, y: 11.5 },
      { t: 'exit', x: 28.5, y: 19.5 }
    ] },
    { zone: 'greenhouse', steps: [
      { t: 'item', x: 12.5, y: 5.5 },
      { t: 'code', x: 9.5, y: 18.5, ang: 0, code: '419' },
      { t: 'item', x: 24.5, y: 20.5 },
      { t: 'calm', x: 18.5, y: 17.5, onlyInject: true },
      { t: 'exit', x: 29.5, y: 19.5 }
    ] },
    { zone: 'hydro', steps: [
      { t: 'item', x: 6.5, y: 5.5 },
      { t: 'item', x: 26.5, y: 6.5 },
      { t: 'item', x: 25.5, y: 17.5 },
      { t: 'item', x: 12.5, y: 18.5 },
      { t: 'prop', x: 27.5, y: 10.5 },
      { t: 'calm', x: 14.5, y: 12.5, onlyInject: true },
      { t: 'exit', x: 16.5, y: 23.5 }
    ] },
    { zone: 'chapel', steps: [
      { t: 'item', x: 25.5, y: 6.5 },
      { t: 'prop', x: 10.5, y: 10.5 },
      { t: 'prop', x: 16.5, y: 10.5 },
      { t: 'prop', x: 22.5, y: 10.5 },
      { t: 'calm', x: 24.5, y: 15.5, onlyInject: true },
      { t: 'exit', x: 16.5, y: 2.5 }
    ] }
  ];

  var CHOICE = { A: 'wren', B: 'evidence', C: 'wren', D: 'nora' };

  async function run() {
    snap('start');
    for (var r = 0; r < ROUTES.length; r++) {
      var R = ROUTES[r];
      await waitZone(R.zone);
      for (var s = 0; s < R.steps.length; s++) {
        var st = R.steps[s];
        if (st.onlyInject && !opts.inject) continue;
        if (st.t === 'item' || st.t === 'prop') await useAt(st.x, st.y, st.t);
        else if (st.t === 'calm') await calmUse(st.x, st.y);
        else if (st.t === 'door') {
          await walkTo(st.x, st.y, 0.3);
          await faceTo(st.ang);
          await frame();
          press('KeyE');
          await frame(); await frame();
        } else if (st.t === 'code') {
          await walkTo(st.x, st.y, 0.3);
          await faceTo(st.ang);
          await frame();
          press('KeyE');
          await frame(); await frame();
          await enterCode(st.code);
        } else if (st.t === 'exit') {
          await walkTo(st.x, st.y, 0.3);
        }
      }
      if (R.zone !== 'lobby') snap('after ' + R.zone);
    }
    await waitZone('sublevel');
    snap('sublevel');
    if (opts.inject) {
      await calmUse(20.5, 12.5);
      snap('injected');
    }
    var type = CHOICE[opts.scheme];
    var pr = A.ZONES.sublevel.props.filter(function (p) { return p.type === type; })[0];
    await useAt(pr.x, pr.y, type);
    for (var n = 0; n < 120 && G().mode !== 'end'; n++) await frame();
    return {
      scheme: opts.scheme,
      mode: G().mode,
      ending: document.getElementById('endName').textContent,
      numb: Math.round(G().player.numbness),
      tapes: G().tapes,
      mercy: G().mercy,
      hp: Math.round(G().player.health),
      log: log
    };
  }

  try {
    return await run();
  } catch (e) {
    release();
    return { scheme: opts.scheme, error: e.message, mode: G().mode, zone: G().zoneId, log: log };
  }
};
