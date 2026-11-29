// Lullock renderer: draws the night sky on the canvas — moon, rings,
// glowing motes, constellation lines for settled rings — and the dimming
// veil that deepens as rings settle.

(function () {
  'use strict';

  var W = 1280;
  var H = 800;
  var CX = 640;
  var CY = 410;

  var GOLD = '255, 217, 160';
  var BLUE = '168, 200, 255';

  function skyGradient(ctx) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1a2140');
    g.addColorStop(0.55, '#0d1226');
    g.addColorStop(1, '#05070f');
    return g;
  }

  function drawMoon(ctx, dim) {
    var glow = ctx.createRadialGradient(CX, CY, 8, CX, CY, 120);
    glow.addColorStop(0, 'rgba(242, 232, 201, ' + (0.5 - dim * 0.22) + ')');
    glow.addColorStop(1, 'rgba(242, 232, 201, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(CX, CY, 120, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(240, 230, 198, ' + (0.92 - dim * 0.25) + ')';
    ctx.beginPath();
    ctx.arc(CX, CY, 34, 0, Math.PI * 2);
    ctx.fill();

    // Two quiet craters, barely there.
    ctx.fillStyle = 'rgba(200, 190, 150, ' + (0.35 - dim * 0.1) + ')';
    ctx.beginPath();
    ctx.arc(CX - 10, CY - 8, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(CX + 12, CY + 10, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function ringPoint(ring, angleDeg, cx, cy) {
    var a = (angleDeg * Math.PI) / 180;
    return { x: cx + Math.cos(a) * ring.radius, y: cy + Math.sin(a) * ring.radius };
  }

  function drawRing(ctx, ring, selected, dim) {
    var base = selected ? 0.5 : 0.22;
    ctx.strokeStyle = 'rgba(143, 163, 217, ' + (base - dim * 0.08) + ')';
    ctx.lineWidth = selected ? 2 : 1;
    ctx.beginPath();
    ctx.arc(CX, CY, ring.radius, 0, Math.PI * 2);
    ctx.stroke();

    if (ring.settled) drawConstellation(ctx, ring, dim);
  }

  function drawConstellation(ctx, ring, dim) {
    ctx.strokeStyle = 'rgba(190, 210, 255, ' + (0.5 - dim * 0.15) + ')';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var i = 0; i <= ring.motes.length; i++) {
      var p = ringPoint(ring, window.LullockMotes.moteAngleDeg(ring, ring.motes[i % ring.motes.length]), CX, CY);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }

  function drawMote(ctx, x, y, settled, dim, gold) {
    var r = settled ? 7 : 5.5;
    var color = gold ? GOLD : BLUE;
    var glow = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
    glow.addColorStop(0, 'rgba(' + color + ', ' + (settled ? 0.9 : 0.65 - dim * 0.15) + ')');
    glow.addColorStop(1, 'rgba(' + color + ', 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, r * 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(' + color + ', ' + (settled ? 1 : 0.85 - dim * 0.15) + ')';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawScene(ctx, puzzle, selectedRing, dim) {
    ctx.fillStyle = skyGradient(ctx);
    ctx.fillRect(0, 0, W, H);

    // A few fixed background stars, faint and still.
    ctx.fillStyle = 'rgba(220, 230, 255, 0.5)';
    var stars = [
      [120, 90], [300, 60], [980, 110], [1150, 200], [90, 420],
      [1120, 480], [240, 700], [1050, 700], [520, 120], [760, 90],
    ];
    for (var s = 0; s < stars.length; s++) {
      ctx.beginPath();
      ctx.arc(stars[s][0], stars[s][1], 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    drawMoon(ctx, dim);

    for (var i = 0; i < puzzle.rings.length; i++) {
      drawRing(ctx, puzzle.rings[i], i === selectedRing, dim);
    }
    for (var j = 0; j < puzzle.rings.length; j++) {
      var ring = puzzle.rings[j];
      for (var m = 0; m < ring.motes.length; m++) {
        var p = ringPoint(ring, window.LullockMotes.moteAngleDeg(ring, ring.motes[m]), CX, CY);
        drawMote(ctx, p.x, p.y, ring.settled, dim, m % 2 === 0);
      }
    }
  }

  // Which ring is closest to a point on the canvas, for click-to-select.
  function ringNearPoint(puzzle, x, y) {
    var dx = x - CX;
    var dy = y - CY;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var best = -1;
    var bestGap = 26;
    for (var i = 0; i < puzzle.rings.length; i++) {
      var gap = Math.abs(dist - puzzle.rings[i].radius);
      if (gap < bestGap) {
        bestGap = gap;
        best = i;
      }
    }
    return best;
  }

  // Pointer angle around the moon, in degrees, for drag rotation.
  function pointerAngleDeg(x, y) {
    return (Math.atan2(y - CY, x - CX) * 180) / Math.PI;
  }

  window.LullockRender = {
    W: W,
    H: H,
    CX: CX,
    CY: CY,
    drawScene: drawScene,
    ringNearPoint: ringNearPoint,
    pointerAngleDeg: pointerAngleDeg,
  };
})();
