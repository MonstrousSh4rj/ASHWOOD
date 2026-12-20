/* Validate ASHWOOD zone data: node tools/check-maps.js */
global.window = {};
require('../js/maps.js');
var ASH = global.window.ASH;
var W = ASH.MAP_W, H = ASH.MAP_H;
var fails = [];
var doors = 'DKC';

function tile(map, x, y) {
  if (x < 0 || y < 0 || x >= W || y >= H) return '#';
  return map[y].charAt(x);
}
function walkable(map, x, y) {
  return ASH.WALK[tile(map, x, y)] === 1;
}
function checkFloor(zone, x, y, what) {
  if (!walkable(zone.map, x, y)) fails.push(zone.id + ': ' + what + ' at ' + x + ',' + y + ' is not walkable (' + tile(zone.map, x, y) + ')');
}

Object.keys(ASH.ZONES).forEach(function (id) {
  var z = ASH.ZONES[id];
  if (z.map.length !== H) fails.push(id + ': map has ' + z.map.length + ' rows, need ' + H);
  z.map.forEach(function (r, y) {
    if (r.length !== W) fails.push(id + ': row ' + y + ' has ' + r.length + ' chars, need ' + W);
  });

  // spawn
  checkFloor(z, Math.floor(z.spawn.x), Math.floor(z.spawn.y), 'spawn');

  // doors need two walkable sides
  for (var y = 0; y < H; y++) {
    for (var x = 0; x < W; x++) {
      if (doors.indexOf(tile(z.map, x, y)) >= 0) {
        var horiz = walkable(z.map, x - 1, y) && walkable(z.map, x + 1, y);
        var vert = walkable(z.map, x, y - 1) && walkable(z.map, x, y + 1);
        if (!horiz && !vert) fails.push(id + ': door at ' + x + ',' + y + ' does not join two walkable tiles');
      }
    }
  }

  // interior must not be empty
  var floors = 0;
  for (var yy = 0; yy < H; yy++) for (var xx = 0; xx < W; xx++) if (walkable(z.map, xx, yy)) floors++;
  if (floors < 40) fails.push(id + ': only ' + floors + ' walkable tiles');

  // all points
  ['items', 'notes', 'props', 'lights', 'saves', 'enemies'].forEach(function (k) {
    (z[k] || []).forEach(function (p, i) {
      checkFloor(z, Math.floor(p.x), Math.floor(p.y), k + '[' + i + ']');
    });
  });

  // flood fill from spawn, doors passable
  var seen = {}, q = [[Math.floor(z.spawn.x), Math.floor(z.spawn.y)]];
  seen[q[0][0] + ',' + q[0][1]] = 1;
  while (q.length) {
    var c = q.shift();
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
      var nx = c[0] + d[0], ny = c[1] + d[1], k = nx + ',' + ny;
      if (seen[k]) return;
      if (!walkable(z.map, nx, ny)) return;
      seen[k] = 1; q.push([nx, ny]);
    });
  }
  ['items', 'notes', 'props', 'saves', 'enemies', 'exits'].forEach(function (k) {
    (z[k] || []).forEach(function (p, i) {
      var kk = Math.floor(p.x) + ',' + Math.floor(p.y);
      if (!seen[kk]) fails.push(id + ': ' + k + '[' + i + '] at ' + Math.floor(p.x) + ',' + Math.floor(p.y) + ' is not reachable');
    });
  });

  // exits
  (z.exits || []).forEach(function (e, i) {
    if (!ASH.ZONES[e.to]) { fails.push(id + ': exit ' + i + ' points to unknown zone ' + e.to); return; }
    var t = ASH.ZONES[e.to];
    checkFloor(t, Math.floor(e.spawn.x), Math.floor(e.spawn.y), 'exit ' + i + ' arrival in ' + e.to);
  });
});

if (fails.length) {
  console.log('FAILURES (' + fails.length + '):');
  fails.forEach(function (f) { console.log('  - ' + f); });
  process.exit(1);
}
console.log('ALL MAPS OK - ' + Object.keys(ASH.ZONES).length + ' zones');
