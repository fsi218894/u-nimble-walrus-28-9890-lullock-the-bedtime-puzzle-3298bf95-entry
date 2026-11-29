// Lullock ring model: five concentric rings of glowing motes around a moon.
// Each ring turns as one piece. A ring settles when its turn lands within a
// small window of its home angle; settled rings lock and never move again.

(function () {
  'use strict';

  var RING_COUNT = 5;
  var MOTES_PER_RING = 6;
  var SETTLE_WINDOW_DEG = 3.5;

  // Home angles the rings must reach, and where each ring starts.
  // Fixed on purpose: every session opens the same way, no luck involved.
  var HOME_DEG = [-35, 20, -65, 50, -10];
  var START_DEG = [110, -80, 75, -125, 40];

  var RING_RADII = [96, 146, 196, 246, 296];

  // Mote offsets around a ring, in degrees. Six motes, evenly spaced,
  // with each ring's pattern turned a little so the rings read differently.
  function moteOffsets(ringIndex) {
    var offsets = [];
    var shift = ringIndex * 23;
    for (var i = 0; i < MOTES_PER_RING; i++) {
      offsets.push(shift + i * (360 / MOTES_PER_RING));
    }
    return offsets;
  }

  function makeRing(index) {
    return {
      index: index,
      radius: RING_RADII[index],
      home: HOME_DEG[index],
      turn: START_DEG[index],
      settled: false,
      motes: moteOffsets(index),
    };
  }

  function wrapDeg(deg) {
    var d = deg % 360;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return d;
  }

  function makePuzzle() {
    var rings = [];
    for (var i = 0; i < RING_COUNT; i++) rings.push(makeRing(i));
    return {
      rings: rings,
      settledCount: 0,
      done: false,
    };
  }

  // Turn a ring by a delta in degrees. Settled rings do not move.
  // Returns true when this turn settles the ring.
  function turnRing(puzzle, ringIndex, deltaDeg) {
    var ring = puzzle.rings[ringIndex];
    if (!ring || ring.settled) return false;
    ring.turn = wrapDeg(ring.turn + deltaDeg);
    return checkSettled(puzzle, ring);
  }

  // Snap a ring straight to an angle (used for the dimmed/breath states).
  function setRingTurn(puzzle, ringIndex, deg) {
    var ring = puzzle.rings[ringIndex];
    if (!ring) return false;
    ring.turn = wrapDeg(deg);
    return checkSettled(puzzle, ring);
  }

  function checkSettled(puzzle, ring) {
    if (ring.settled) return false;
    if (Math.abs(wrapDeg(ring.turn - ring.home)) <= SETTLE_WINDOW_DEG) {
      ring.turn = ring.home;
      ring.settled = true;
      puzzle.settledCount += 1;
      if (puzzle.settledCount === RING_COUNT) puzzle.done = true;
      return true;
    }
    return false;
  }

  function resetPuzzle(puzzle) {
    for (var i = 0; i < puzzle.rings.length; i++) {
      var ring = puzzle.rings[i];
      ring.turn = START_DEG[i];
      ring.settled = false;
    }
    puzzle.settledCount = 0;
    puzzle.done = false;
  }

  // The angle of one mote on the page, in degrees, for drawing.
  function moteAngleDeg(ring, moteOffset) {
    return wrapDeg(ring.turn + moteOffset);
  }

  window.LullockMotes = {
    RING_COUNT: RING_COUNT,
    makePuzzle: makePuzzle,
    turnRing: turnRing,
    setRingTurn: setRingTurn,
    resetPuzzle: resetPuzzle,
    moteAngleDeg: moteAngleDeg,
    wrapDeg: wrapDeg,
  };
})();
