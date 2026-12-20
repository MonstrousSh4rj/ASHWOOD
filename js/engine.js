/* ASHWOOD - raycaster renderer (Canvas 2D, no dependencies) */
(function () {
  var A = window.ASH = window.ASH || {};
  var W = 640, H = 360;
  var cv, ctx, zBuf = new Float32Array(W);
  var tex = {}, grain = [], gradCache = {};
  /* Textures and sprites are painted in 128-unit space and drawn at 2x size,
     so every wall, floor and prop gets twice the detail without changing the art code. */
  var FOV = 0.58, TEX = 256, SPR_W = 256, SPR_H = 512;

  function mk(fn, w, h) {
    var c = document.createElement('canvas');
    c.width = w || TEX; c.height = h || w || TEX;
    var x = c.getContext('2d');
    x.scale(c.width / 128, c.width / 128);
    fn(x);
    return c;
  }

  /* Textures and sprites come from ASH.GFX (js/gfx-*.js). */
  function makeTex(name) {
    if (tex[name]) return tex[name];
    var G = A.GFX && A.GFX.tex, v = 0, base = name;
    if (G && !G[name] && /_b$/.test(name)) { base = name.slice(0, -2); v = 1; }
    var fn = G && G[base];
    return (tex[name] = fn ? mk(function (x) { fn(x, v); }) : mk(function (x) { x.fillStyle = 'rgb(40,52,46)'; x.fillRect(0, 0, TEX, TEX); }));
  }

  function makeSprite(name, col) {
    var key = name + (col || '');
    if (tex[key]) return tex[key];
    var GS = A.GFX && A.GFX.sprite, fn = GS && GS[name];
    return (tex[key] = fn ? mk(function (x) { x.imageSmoothingEnabled = true; fn(x, col); }, SPR_W, SPR_H)
      : mk(function (x) { x.fillStyle = col || 'rgb(120,120,120)'; x.fillRect(44, 120, 40, 120); }, SPR_W, SPR_H));
  }


  function tileAt(grid, mx, my) {
    if (my < 0 || mx < 0 || my >= grid.length || mx >= grid[0].length) return '#';
    return grid[my][mx];
  }

  function init(canvas) {
    cv = canvas;
    cv.width = W; cv.height = H;
    ctx = cv.getContext('2d', { alpha: false });
    ctx.imageSmoothingEnabled = true;
    for (var i = 0; i < 4; i++) {
      var g = document.createElement('canvas');
      g.width = 240; g.height = 135;
      var gx = g.getContext('2d');
      var img = gx.createImageData(240, 135);
      for (var p = 0; p < img.data.length; p += 4) {
        var v = Math.random() * 255 | 0;
        img.data[p] = v; img.data[p + 1] = v; img.data[p + 2] = v; img.data[p + 3] = 26;
      }
      gx.putImageData(img, 0, 0);
      grain.push(g);
    }
    // build every texture and sprite once now, so rooms do not stutter on first view
    var G = A.GFX;
    if (G) {
      if (G.tex) Object.keys(G.tex).forEach(function (k) { makeTex(k); makeTex(k + '_b'); });
      if (G.sprite) Object.keys(G.sprite).forEach(function (k) { makeSprite(k); });
    }
  }

  function grad(zone, key, y0, y1, c0, c1) {
    var k = zone.id + key + y0 + ':' + y1;
    if (gradCache[k]) return gradCache[k];
    var g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, c0); g.addColorStop(1, c1);
    gradCache[k] = g;
    return g;
  }

  /* ---- textured floor and ceiling ---- */
  var floorCv = null, floorCtx = null, floorImg = null, texPix = {};
  var FW = W >> 1, FH = H >> 1;

  function texData(name) {
    if (texPix[name]) return texPix[name];
    var c = makeTex(name);
    texPix[name] = c.getContext('2d').getImageData(0, 0, TEX, TEX).data;
    return texPix[name];
  }

  function drawPlane(g, dirX, dirY, planeX, planeY, horizon) {
    if (!floorCv) {
      floorCv = document.createElement('canvas');
      floorCv.width = FW; floorCv.height = FH;
      floorCtx = floorCv.getContext('2d');
      floorImg = floorCtx.createImageData(FW, FH);
    }
    var zone = g.zone, p = g.player;
    var CH = zone.ceilH || 1;
    var floorPix = texData('floor_' + (zone.floorTex || 'tile'));
    var ceilPix = texData('ceiling');
    var data = floorImg.data;
    var fog = zone.fog, fr = fog[0], fg = fog[1], fb = fog[2];
    var ctr = zone.ceil[0] / 44, ctg = zone.ceil[1] / 44, ctb = zone.ceil[2] / 44;
    var rayX0 = dirX - planeX, rayY0 = dirY - planeY;
    var rayX1 = dirX + planeX, rayY1 = dirY + planeY;
    var hz = horizon / 2;
    for (var y = 0; y < FH; y++) {
      var pRow = y - hz;
      var isFloor = pRow > 0;
      // the ceiling plane sits (CH - 0.5) above the eye; the floor sits 0.5 below it
      var off = isFloor ? 0.5 : (CH - 0.5);
      var dist = (off * FH) / Math.max(0.6, Math.abs(pRow));
      if (dist > 30) dist = 30;
      var stepX = dist * (rayX1 - rayX0) / FW;
      var stepY = dist * (rayY1 - rayY0) / FW;
      var fx = p.x + dist * rayX0, fy = p.y + dist * rayY0;
      var lit = 1 / (1 + dist * 0.085);
      var base = 0.34 + 0.7 * lit;
      var fd = Math.min(0.9, dist / 28), inv = 1 - fd;
      var rowOff = y * FW * 4;
      for (var x = 0; x < FW; x++) {
        var tx = (fx * TEX) & (TEX - 1), ty = (fy * TEX) & (TEX - 1);
        var si = ((ty * TEX) + tx) * 4;
        var r, gg, b;
        if (isFloor) {
          r = floorPix[si] * base; gg = floorPix[si + 1] * base; b = floorPix[si + 2] * base;
        } else {
          r = ceilPix[si] * base * ctr; gg = ceilPix[si + 1] * base * ctg; b = ceilPix[si + 2] * base * ctb;
        }
        var o = rowOff + x * 4;
        data[o] = r * inv + fr * fd;
        data[o + 1] = gg * inv + fg * fd;
        data[o + 2] = b * inv + fb * fd;
        data[o + 3] = 255;
        fx += stepX; fy += stepY;
      }
    }
    floorCtx.putImageData(floorImg, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(floorCv, 0, 0, W, H);
  }

  function draw(g) {
    var zone = g.zone, p = g.player, grid = g.grid;
    var dirX = Math.cos(p.ang), dirY = Math.sin(p.ang);
    var plane = FOV * (g.aiming ? 0.55 : 1);
    var planeX = -dirY * plane, planeY = dirX * plane;
    var pitch = g.pitch || 0;
    var horizon = H / 2 + pitch;
    var fog = zone.fog;

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    drawPlane(g, dirX, dirY, planeX, planeY, horizon);

    // walls (nearest-neighbour sampling keeps the texture glued to the geometry)
    ctx.imageSmoothingEnabled = false;
    for (var x = 0; x < W; x++) {
      var camX = 2 * x / W - 1;
      var rdx = dirX + planeX * camX, rdy = dirY + planeY * camX;
      var mx = p.x | 0, my = p.y | 0;
      var ddx = rdx === 0 ? 1e30 : Math.abs(1 / rdx), ddy = rdy === 0 ? 1e30 : Math.abs(1 / rdy);
      var stepX, stepY, sdx, sdy;
      if (rdx < 0) { stepX = -1; sdx = (p.x - mx) * ddx; } else { stepX = 1; sdx = (mx + 1 - p.x) * ddx; }
      if (rdy < 0) { stepY = -1; sdy = (p.y - my) * ddy; } else { stepY = 1; sdy = (my + 1 - p.y) * ddy; }
      var hit = 0, side = 0, ch = '#', guard = 0;
      while (!hit && guard++ < 72) {
        if (sdx < sdy) { sdx += ddx; mx += stepX; side = 0; }
        else { sdy += ddy; my += stepY; side = 1; }
        ch = tileAt(grid, mx, my);
        if (ch === '#' || ch === 'K' || ch === 'C' || ch === 'D') hit = 1;
      }
      var perp = Math.max(0.05, side === 0 ? sdx - ddx : sdy - ddy);
      zBuf[x] = perp;
      var CH = zone.ceilH || 1, EYE = 0.5;
      var pxPerUnit = H / perp;
      var lineH = Math.min(H * 5, pxPerUnit * CH);
      // wall top is (CH - EYE) above the eye; wall bottom is EYE below it
      var y0 = horizon - (CH - EYE) * pxPerUnit;
      var wx = side === 0 ? p.y + perp * rdy : p.x + perp * rdx;
      wx -= Math.floor(wx);
      var tx = wx * TEX;
      if ((side === 0 && rdx > 0) || (side === 1 && rdy < 0)) tx = TEX - tx;
      var isDoor = ch === 'D' || ch === 'K' || ch === 'C';
      var mat = ch === '#' ? zone.wall : 'door';
      if (ch === 'C') mat = 'metal';
      if (ch === 'K') mat = 'door_ward';
      if (ch === '#') {
        var hsh = Math.abs((mx * 73856093) ^ (my * 19349663)) % 7;
        if (hsh === 0) mat = zone.wall + '_b';
      }
      var t = makeTex(mat);
      var txf = Math.floor(tx);
      if (txf < 0) txf = 0; else if (txf >= TEX) txf = TEX - 1;
      if (isDoor && CH > 1.03) {
        // door keeps a real height; the wall carries on above it up to the tall ceiling
        var DH = 1.08;
        var doorH = pxPerUnit * DH;
        var doorTop = horizon + EYE * pxPerUnit - doorH;
        var segH = doorTop - y0;
        if (segH > 0.01) {
          var wt = makeTex(zone.wall);
          var vFrac = Math.max(0.001, 1 - DH / CH);
          ctx.drawImage(wt, txf, 0, 1, Math.max(1, TEX * vFrac), x, y0, 1, segH);
        }
        ctx.drawImage(t, txf, 0, 1, TEX, x, doorTop, 1, doorH);
      } else {
        ctx.drawImage(t, txf, 0, 1, TEX, x, y0, 1, lineH);
      }
      if (side === 1) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x, y0, 1, lineH); }
      // soft shadow where the wall meets the ceiling and the floor
      var ao = Math.min(22, lineH * 0.1);
      ctx.fillStyle = 'rgba(4,8,7,0.3)';
      ctx.fillRect(x, y0, 1, ao);
      ctx.fillRect(x, y0 + lineH - ao, 1, ao + 1);
      var fa = Math.min(0.58, perp / 26);
      if (fa > 0.02) {
        ctx.fillStyle = 'rgba(' + fog + ',' + (fa * 0.95).toFixed(2) + ')';
        ctx.fillRect(x, y0, 1, lineH);
      }
    }

    // sprites (far to near): round billboards, flat fixed-orientation cards, wall decor and figures
    ctx.imageSmoothingEnabled = false;
    var invDet = 1 / (planeX * dirY - dirX * planeY);
    var list = g.sprites.slice().sort(function (a, b) {
      return ((b.x - p.x) * (b.x - p.x) + (b.y - p.y) * (b.y - p.y)) - ((a.x - p.x) * (a.x - p.x) + (a.y - p.y) * (a.y - p.y));
    });
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (s.wall || s.flat) { drawFlatSprite(s, p, dirX, dirY, planeX, planeY, horizon, invDet); continue; }
      var sx = s.x - p.x, sy = s.y - p.y;
      var tX = invDet * (dirY * sx - dirX * sy);
      var tY = invDet * (-planeY * sx + planeX * sy);
      if (tY < 0.2) continue;
      var tex = s.tex, narrow = 1, flipped = false;
      if (typeof s.face === 'number') {
        // turn the figure away from the viewer: narrow the silhouette and show its back
        var d = s.face - Math.atan2(-sy, -sx);
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        if (Math.abs(d) > Math.PI / 2) { if (s.back) tex = s.back; }
        narrow = Math.max(0.34, Math.abs(Math.cos(d)));
        flipped = d > 0 && Math.abs(d) <= Math.PI / 2;
      }
      var scrX = (W / 2) * (1 + tX / tY);
      var sh = Math.abs(H / tY) * (s.scale || 1);
      var sw = sh * (s.wide || 0.55) * narrow;
      var top = horizon - sh / 2 + (s.yoff || 0) / tY * H;
      var img = makeSprite(tex, s.col);
      var x0 = Math.floor(scrX - sw / 2), x1 = Math.ceil(scrX + sw / 2);
      var fade = Math.max(0.08, 1 - Math.min(0.9, tY / 26));
      ctx.globalAlpha = fade;
      var iw = img.width, ih = img.height, span = Math.max(1, x1 - x0);
      for (var px = x0; px < x1; px++) {
        if (px < 0 || px >= W) continue;
        if (tY >= zBuf[px]) continue;
        var u = (px - x0 + 0.5) / span;
        var srcX = Math.floor((flipped ? 1 - u : u) * iw);
        if (srcX < 0) srcX = 0; else if (srcX >= iw) srcX = iw - 1;
        ctx.drawImage(img, srcX, 0, 1, ih, px, top, 1, sh);
      }
      ctx.globalAlpha = 1;
    }

    // darkness
    ctx.fillStyle = g.torch ? 'rgba(3,8,7,0.05)' : 'rgba(3,8,7,0.12)';
    ctx.fillRect(0, 0, W, H);

    // lamp glows (soft flicker)
    ctx.globalCompositeOperation = 'lighter';
    for (var li = 0; li < (zone.lights || []).length; li++) {
      var lf = 0.88 + 0.12 * Math.sin((g.frame || 0) * 0.19 + li * 1.7) * Math.sin((g.frame || 0) * 0.07 + li * 2.3);
      drawGlow(g, zone.lights[li].x, zone.lights[li].y, 150, 150, 120, 0.75 * lf);
    }
    // flashlight cone
    var cg = ctx.createRadialGradient(W / 2, H * 0.62, 8, W / 2, H * 0.62, H * (g.aiming ? 0.7 : 0.62));
    cg.addColorStop(0, 'rgba(255,242,206,' + (g.torch ? 0.26 : 0.07) + ')');
    cg.addColorStop(0.45, 'rgba(230,220,190,' + (g.torch ? 0.1 : 0.025) + ')');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';

    // vignette
    var vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    // numbness drains colour
    var numb = Math.min(100, Math.max(0, g.numbness || 0));
    if (numb > 2) {
      ctx.globalCompositeOperation = 'saturation';
      ctx.globalAlpha = Math.min(0.92, numb / 100 * 0.95);
      ctx.fillStyle = 'hsl(0,0%,50%)';
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    // damage
    if (g.hurt > 0) {
      ctx.fillStyle = 'rgba(120,10,10,' + Math.min(0.5, g.hurt * 0.5) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    // grain
    var gr = grain[(g.frame >> 2) % grain.length];
    ctx.globalAlpha = 0.16;
    ctx.drawImage(gr, -((g.frame * 7) % 40), -((g.frame * 13) % 30), W + 40, H + 30);
    ctx.globalAlpha = 1;

    drawWeapon(g);
    if (g.minimap) drawMap(g);
  }

  // first-person hand / weapon, drawn as shaded shapes
  function drawWeapon(g) {
    var t = g.frame;
    var bobX = Math.sin(t * 0.05) * 2.0 + Math.sin(t * 0.021) * 1.2;
    var bobY = Math.abs(Math.cos(t * 0.05)) * 1.8 + Math.cos(t * 0.019) * 0.8;
    var cx = W * 0.7 + bobX, cy = H + bobY;
    var sw = Math.max(0, Math.min(1, g.swing || 0));
    var prog = 1 - sw;
    var arc = Math.sin(prog * Math.PI);
    var dx = 0, dy = 0, rot = 0;
    if (g.weapon === 3) { dy = arc * 24; rot = arc * 0.28; }
    else if (g.weapon === 2) { dx = -arc * 22; dy = -arc * 6; rot = arc * 0.5; }
    else { dx = -arc * 58; dy = -arc * 24; rot = -arc * 0.42; }
    var idle = Math.sin(t * 0.028) * 0.025;
    // gloved-less fist: cuff, back of the hand, four fingers curled round, thumb and knuckle glints
    function drawFist(hx, hy, r) {
      ctx.save();
      ctx.translate(hx, hy); ctx.rotate(r);
      // coat cuff
      ctx.fillStyle = '#15171a';
      ctx.beginPath(); ctx.ellipse(0, 19, 20, 10, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#20241f';
      ctx.beginPath(); ctx.ellipse(0, 14, 16, 6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(150,165,150,0.14)';
      ctx.beginPath(); ctx.ellipse(0, 16, 16, 4, 0, 0, 7); ctx.fill();
      // back of the hand as one solid shape
      var hg = ctx.createLinearGradient(-16, -18, 14, 20);
      hg.addColorStop(0, '#a88c70'); hg.addColorStop(0.45, '#7e6550'); hg.addColorStop(1, '#392c22');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.ellipse(0, 0, 17, 21, 0, 0, 7); ctx.fill();
      // fingers wrapped over the grip: soft shaded bars joined to the hand
      for (var i = 0; i < 4; i++) {
        var fx = -11.2 + i * 7.5;
        var fg = ctx.createLinearGradient(0, -4, 0, 17);
        fg.addColorStop(0, 'rgba(206,180,150,0.42)');
        fg.addColorStop(0.5, 'rgba(150,122,96,0.26)');
        fg.addColorStop(1, 'rgba(50,36,26,0.55)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.ellipse(fx, 5, 4.1, 11.4, 0.06, 0, 7); ctx.fill();
      }
      // crease shadows between the fingers
      ctx.strokeStyle = 'rgba(38,26,20,0.55)'; ctx.lineWidth = 1.2;
      for (i = 0; i < 3; i++) {
        var gx = -7.5 + i * 7.5;
        ctx.beginPath(); ctx.moveTo(gx, -3); ctx.quadraticCurveTo(gx + 0.6, 6, gx, 15); ctx.stroke();
      }
      // knuckle highlights
      ctx.fillStyle = 'rgba(255,236,210,0.16)';
      for (i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(-10.6 + i * 7.2, -5, 3.2, 1.9, 0.1, 0, 7); ctx.fill(); }
      // thumb
      var tg = ctx.createLinearGradient(8, -16, 22, 2);
      tg.addColorStop(0, '#b4987c'); tg.addColorStop(1, '#5e4836');
      ctx.fillStyle = tg;
      ctx.beginPath(); ctx.ellipse(13.5, -7, 5.6, 12.5, 0.72, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(240,222,200,0.38)';
      ctx.beginPath(); ctx.ellipse(16.6, -10, 2.2, 3.2, 0.72, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath(); ctx.ellipse(0, 15, 14, 3.4, 0, 0, 7); ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.translate(cx + 26, cy - 78);
    ctx.rotate(rot + idle);
    ctx.translate(-(cx + 26) + dx, -(cy - 78) + dy);
    if (g.weapon === 3) {
      ctx.fillStyle = '#23251f';
      ctx.beginPath();
      ctx.moveTo(cx - 34, cy + 20); ctx.lineTo(cx + 18, cy - 96);
      ctx.lineTo(cx + 48, cy - 82); ctx.lineTo(cx + 2, cy + 34); ctx.closePath(); ctx.fill();
      // revolver: wooden grip, trigger guard, frame, cylinder, ribbed barrel, front sight
      ctx.save();
      ctx.translate(cx + 32, cy - 118); ctx.rotate(-0.16);
      var wg = ctx.createLinearGradient(-16, 0, 16, 0);
      wg.addColorStop(0, '#2a1a0e'); wg.addColorStop(0.35, '#8a5e36'); wg.addColorStop(0.62, '#6e4426'); wg.addColorStop(1, '#24160c');
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.moveTo(-13, 8); ctx.lineTo(11, 8); ctx.quadraticCurveTo(16, 30, 10, 46); ctx.lineTo(-10, 46); ctx.quadraticCurveTo(-16, 26, -13, 8); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,170,0.2)'; ctx.lineWidth = 1.4;
      for (var gi = 0; gi < 4; gi++) { ctx.beginPath(); ctx.moveTo(-9 + gi, 14 + gi * 3); ctx.lineTo(8 - gi, 20 + gi * 4); ctx.stroke(); }
      ctx.strokeStyle = '#303834'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-2, 10, 8, 0.15, Math.PI - 0.35); ctx.stroke();
      ctx.strokeStyle = '#8a948e'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(-2, 9, 8, 0.15, Math.PI - 0.35); ctx.stroke();
      var fmg = ctx.createLinearGradient(-18, 0, 22, 0);
      fmg.addColorStop(0, '#1f2524'); fmg.addColorStop(0.3, '#5e6864'); fmg.addColorStop(0.55, '#7e8884'); fmg.addColorStop(1, '#262e2c');
      ctx.fillStyle = fmg;
      ctx.beginPath(); ctx.moveTo(-17, -10); ctx.lineTo(20, -14); ctx.lineTo(22, 2); ctx.lineTo(8, 8); ctx.lineTo(-14, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath(); ctx.moveTo(-15, -9); ctx.lineTo(18, -12.6); ctx.lineTo(18, -10.4); ctx.lineTo(-15, -7); ctx.closePath(); ctx.fill();
      var cyd = ctx.createLinearGradient(0, -35, 0, -5);
      cyd.addColorStop(0, '#7a847e'); cyd.addColorStop(0.35, '#3a423e'); cyd.addColorStop(0.7, '#2a302e'); cyd.addColorStop(1, '#5a6460');
      ctx.fillStyle = cyd;
      ctx.beginPath(); ctx.ellipse(2, -20, 14.5, 15, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(14,18,16,0.75)'; ctx.lineWidth = 2;
      for (gi = 0; gi < 3; gi++) {
        var ca = -0.9 + gi * 0.9;
        ctx.beginPath(); ctx.ellipse(2 + Math.cos(ca) * 7, -20 + Math.sin(ca) * 1.5, 2.6, 10.5, 0.08, 0, 7); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(230,236,224,0.3)';
      ctx.beginPath(); ctx.ellipse(-4, -28, 4, 5, -0.4, 0, 7); ctx.fill();
      var brl = ctx.createLinearGradient(-10, 0, 12, 0);
      brl.addColorStop(0, '#2e3532'); brl.addColorStop(0.35, '#9aa39c'); brl.addColorStop(0.55, '#c8cec2'); brl.addColorStop(0.8, '#6a736e'); brl.addColorStop(1, '#272e2b');
      ctx.fillStyle = brl;
      ctx.beginPath(); ctx.moveTo(-8, -34); ctx.lineTo(10, -34); ctx.lineTo(9, -86); ctx.lineTo(-6, -88); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,250,0.4)';
      ctx.fillRect(-1, -84, 2.6, 48);
      ctx.fillStyle = '#2c3330';
      ctx.fillRect(-3, -93, 5, 7);
      ctx.fillStyle = '#0e1210';
      ctx.beginPath(); ctx.ellipse(1.5, -88.5, 5, 2.6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#3e4642';
      ctx.fillRect(-11, -32, 4, 20);
      ctx.restore();
      // hand wrapped round the wooden grip
      drawFist(cx + 34, cy - 86, -0.32);
      if (g.aiming) {
        ctx.fillStyle = 'rgba(255,240,200,0.9)';
        ctx.fillRect(W / 2 - 1, H / 2 - 1, 2, 2);
      }
    } else if (g.weapon === 1) {
      // forearm sleeve
      ctx.fillStyle = '#24261f';
      ctx.beginPath();
      ctx.moveTo(cx - 26, cy + 30); ctx.lineTo(cx + 14, cy - 80);
      ctx.lineTo(cx + 48, cy - 66); ctx.lineTo(cx + 10, cy + 40); ctx.closePath(); ctx.fill();
      // blade (behind the fist)
      var kg = ctx.createLinearGradient(cx + 30, cy - 110, cx + 126, cy - 208);
      kg.addColorStop(0, '#4d5551'); kg.addColorStop(0.35, '#9aa59d'); kg.addColorStop(0.6, '#7a847d'); kg.addColorStop(1, '#3f4743');
      ctx.fillStyle = kg;
      ctx.beginPath();
      ctx.moveTo(cx + 26, cy - 116); ctx.lineTo(cx + 38, cy - 130);
      ctx.lineTo(cx + 122, cy - 206); ctx.lineTo(cx + 128, cy - 194);
      ctx.lineTo(cx + 42, cy - 106); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,240,0.14)';
      ctx.beginPath();
      ctx.moveTo(cx + 40, cy - 128); ctx.lineTo(cx + 116, cy - 200); ctx.lineTo(cx + 120, cy - 196); ctx.lineTo(cx + 42, cy - 126); ctx.closePath(); ctx.fill();
      // guard
      ctx.fillStyle = '#3b352b';
      ctx.beginPath();
      ctx.moveTo(cx + 20, cy - 116); ctx.lineTo(cx + 44, cy - 126);
      ctx.lineTo(cx + 48, cy - 116); ctx.lineTo(cx + 24, cy - 106); ctx.closePath(); ctx.fill();
      // fist on the grip, with the thumb along the handle
      drawFist(cx + 30, cy - 92, -0.32);
    } else {
      // steel pipe held in two hands
      ctx.fillStyle = '#24261f';
      ctx.beginPath();
      ctx.moveTo(cx - 26, cy + 30); ctx.lineTo(cx + 16, cy - 74);
      ctx.lineTo(cx + 50, cy - 62); ctx.lineTo(cx + 10, cy + 40); ctx.closePath(); ctx.fill();
      // steel pipe with a rolled rim, coupling and rust at the hand
      ctx.save();
      ctx.translate(cx + 18, cy - 56); ctx.rotate(0.112);
      ctx.fillStyle = '#171b19';
      ctx.beginPath(); ctx.ellipse(-0.5, -152, 10, 4, -0.03, 0, 7); ctx.fill();
      var pg = ctx.createLinearGradient(-10, 0, 12, 0);
      pg.addColorStop(0, '#262d2a'); pg.addColorStop(0.25, '#7e8882'); pg.addColorStop(0.45, '#b8c0b8'); pg.addColorStop(0.68, '#68716c'); pg.addColorStop(1, '#202624');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.moveTo(-9, -154); ctx.lineTo(9, -154); ctx.lineTo(10, 10); ctx.lineTo(-10, 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,250,0.32)';
      ctx.fillRect(-3, -150, 2.6, 156);
      ctx.fillStyle = 'rgba(140,84,40,0.4)';
      ctx.beginPath(); ctx.ellipse(5, -96, 4, 12, 0.05, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-5, -18, 3, 9, 0.05, 0, 7); ctx.fill();
      ctx.fillStyle = '#8a938d';
      ctx.beginPath(); ctx.ellipse(0, -152, 10.5, 4.4, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#d6dcd4'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(0, -152, 8, 3, 0, Math.PI, Math.PI * 2); ctx.stroke();
      var cpg = ctx.createLinearGradient(-12, 0, 12, 0);
      cpg.addColorStop(0, '#2a302e'); cpg.addColorStop(0.4, '#9aa49e'); cpg.addColorStop(0.7, '#5e6864'); cpg.addColorStop(1, '#202624');
      ctx.fillStyle = cpg;
      ctx.fillRect(-11.5, -58, 23, 9);
      ctx.fillRect(-11.5, -126, 23, 6);
      ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(-10, -57, 20, 1.5); ctx.fillRect(-10, -125, 20, 1.2);
      ctx.restore();
      // two fists on the pipe
      drawFist(cx + 22, cy - 46, -0.28);
      drawFist(cx + 8, cy - 22, -0.24);
    }
    ctx.restore();
    if (g.weapon === 3 && sw > 0.72) {
      var ma = (sw - 0.72) / 0.28;
      var fx2 = cx + 34, fy2 = cy - 200;
      var mg = ctx.createRadialGradient(fx2, fy2, 2, fx2, fy2, 60 * ma);
      mg.addColorStop(0, 'rgba(255,250,220,' + (0.9 * ma) + ')');
      mg.addColorStop(0.4, 'rgba(255,190,90,' + (0.5 * ma) + ')');
      mg.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.arc(fx2, fy2, 60 * ma, 0, 7); ctx.fill();
    }
    if (g.weapon !== 3 && sw > 0.05 && sw < 0.96) {
      ctx.strokeStyle = 'rgba(235,245,238,' + (arc * 0.3) + ')';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx + 10, cy - 96, 96, -1.85, -0.35); ctx.stroke();
    }
  }

  /* Sprite that lives on a fixed plane in the world: wall decor (s.wall) or an object with a
     fixed facing (s.flat). It is projected column by column from its two world-space end points,
     so it stays where it is when the camera moves and never turns to face the player. */
  function drawFlatSprite(s, p, dirX, dirY, planeX, planeY, horizon, invDet) {
    var w = s.wall || s.flat, NEAR = 0.14;
    var rax = w.ax - p.x, ray = w.ay - p.y, rbx = w.qx - p.x, rby = w.qy - p.y;
    var aTX = invDet * (dirY * rax - dirX * ray), aTY = invDet * (-planeY * rax + planeX * ray);
    var bTX = invDet * (dirY * rbx - dirX * rby), bTY = invDet * (-planeY * rbx + planeX * rby);
    if (aTY < NEAR && bTY < NEAR) return;
    var u0 = 0, u1 = 1;
    if (aTY < NEAR) u0 = (NEAR - aTY) / (bTY - aTY);
    else if (bTY < NEAR) u1 = (NEAR - aTY) / (bTY - aTY);
    if (u1 - u0 < 0.001) return;
    var dTX = bTX - aTX, dTY = bTY - aTY;
    var t0X = aTX + dTX * u0, t0Y = aTY + dTY * u0, t1X = aTX + dTX * u1, t1Y = aTY + dTY * u1;
    var sxa = (W / 2) * (1 + t0X / t0Y), sxb = (W / 2) * (1 + t1X / t1Y);
    var xmin = Math.max(0, Math.floor(Math.min(sxa, sxb))), xmax = Math.min(W - 1, Math.ceil(Math.max(sxa, sxb)));
    if (xmax < xmin) return;
    var img = makeSprite(s.tex, s.col), iw = img.width, ih = img.height;
    if (xmax - xmin < 1) {
      // seen edge-on: draw a two-pixel sliver instead of letting the card vanish
      var mx = Math.round((sxa + sxb) / 2), md = (aTY + bTY) / 2;
      if (md >= NEAR && mx >= 0 && mx < W && md <= zBuf[mx] + 0.06) {
        var mh = Math.abs(H / md) * (s.scale || 1), mt = horizon - mh / 2 + (s.yoff || 0) / md * H;
        ctx.globalAlpha = Math.max(0.08, 1 - Math.min(0.9, md / 26));
        ctx.drawImage(img, iw >> 1, 0, 1, ih, mx, mt, 2, mh);
        ctx.globalAlpha = 1;
      }
      return;
    }
    for (var px = xmin; px <= xmax; px++) {
      var k = 2 * (px + 0.5) / W - 1;
      var den = dTX - k * dTY;
      if (Math.abs(den) < 1e-6) continue;
      var u = (k * aTY - aTX) / den;
      if (u < u0 - 0.001 || u > u1 + 0.001) continue;
      var depth = aTY + dTY * u;
      if (depth < NEAR) continue;
      if (depth > zBuf[px] + 0.06) continue;
      var sh = Math.abs(H / depth) * (s.scale || 1);
      var top = horizon - sh / 2 + (s.yoff || 0) / depth * H;
      var uu = w.flip ? 1 - u : u;
      var srcX = Math.floor(uu * iw);
      if (srcX < 0) srcX = 0; else if (srcX >= iw) srcX = iw - 1;
      ctx.globalAlpha = Math.max(0.08, 1 - Math.min(0.9, depth / 26));
      ctx.drawImage(img, srcX, 0, 1, ih, px, top, 1, sh);
    }
    ctx.globalAlpha = 1;
  }

  function drawGlow(g, wx, wy, r0, r1, r2, a) {
    var p = g.player;
    var dirX = Math.cos(p.ang), dirY = Math.sin(p.ang);
    var plane = FOV * (g.aiming ? 0.55 : 1);
    var planeX = -dirY * plane, planeY = dirX * plane;
    var sx = wx - p.x, sy = wy - p.y;
    var invDet = 1 / (planeX * dirY - dirX * planeY);
    var tX = invDet * (dirY * sx - dirX * sy);
    var tY = invDet * (-planeY * sx + planeX * sy);
    if (tY < 0.3) return;
    var scrX = (W / 2) * (1 + tX / tY);
    var scy = H / 2 + (g.pitch || 0) - (H / tY) * 0.18 * ((g.zone && g.zone.ceilH) || 1);
    var rad = Math.min(H * 1.3, (H / tY) * 0.5);
    if (rad < 6) return;
    var gr = ctx.createRadialGradient(scrX, scy, 0, scrX, scy, rad);
    gr.addColorStop(0, 'rgba(255,214,150,' + a + ')');
    gr.addColorStop(0.5, 'rgba(240,180,110,' + (a * 0.35) + ')');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(scrX, scy, rad, 0, 7); ctx.fill();
  }

  function drawMap(g) {
    var mw = 4, mh = 4, ox = W - 32 * mw - 8, oy = 8;
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = '#030807';
    ctx.fillRect(ox - 4, oy - 4, 32 * mw + 8, 24 * mh + 8);
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = '#7d9c8c';
    ctx.strokeRect(ox - 4.5, oy - 4.5, 32 * mw + 9, 24 * mh + 9);
    ctx.globalAlpha = 1;
    for (var y = 0; y < 24; y++) {
      for (var x = 0; x < 32; x++) {
        if (!g.seen[x + ',' + y]) continue;
        var ch = g.grid[y][x];
        ctx.fillStyle = ch === '#' ? 'rgba(86,120,106,0.5)' :
          (ch === 'D' || ch === 'K' || ch === 'C') ? 'rgba(232,200,138,0.9)' : 'rgba(26,42,35,0.85)';
        ctx.fillRect(ox + x * mw, oy + y * mh, mw, mh);
      }
    }
    var p = g.player;
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(ox + p.x * mw - 1, oy + p.y * mh - 1, 3, 3);
    ctx.strokeStyle = 'rgba(255,233,168,0.8)';
    ctx.beginPath();
    ctx.moveTo(ox + p.x * mw + 1, oy + p.y * mh + 1);
    ctx.lineTo(ox + p.x * mw + 1 + Math.cos(p.ang) * 7, oy + p.y * mh + 1 + Math.sin(p.ang) * 7);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  A.Engine = {
    init: init, draw: draw, W: W, H: H,
    sprite: makeSprite
  };
})();
