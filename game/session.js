// Lullock session: wires the rings, the renderer, the sound and the
// breathing cue together, and handles mouse, touch and keyboard input.
// One slow session: turn rings until they settle, the sky dims and the
// pad quiets, then breathe and the night closes.

(function () {
  'use strict';

  var DIM_PER_RING = 0.1;
  var KEY_STEP_DEG = 1.5;

  var puzzle = window.LullockMotes.makePuzzle();
  var selectedRing = 0;
  var canvas = null;
  var ctx = null;
  var veil = null;
  var progress = null;
  var goodnight = null;
  var dragging = false;
  var lastPointerAngle = 0;
  var breathing = false;

  function canvasPoint(evt) {
    var rect = canvas.getBoundingClientRect();
    var x = ((evt.clientX - rect.left) / rect.width) * window.LullockRender.W;
    var y = ((evt.clientY - rect.top) / rect.height) * window.LullockRender.H;
    return { x: x, y: y };
  }

  function draw() {
    var dim = puzzle.settledCount * DIM_PER_RING;
    window.LullockRender.drawScene(ctx, puzzle, selectedRing, dim);
    veil.style.opacity = String(dim);
    progress.textContent = puzzle.settledCount + ' of 5 rings settled';
  }

  function frame() {
    draw();
    window.requestAnimationFrame(frame);
  }

  function onRingSettled() {
    window.LullockSound.quietOneStep();
    window.LullockSound.chime();
    if (puzzle.done && !breathing) {
      breathing = true;
      window.LullockBreath.start(function () {
        goodnight.hidden = false;
      });
    }
  }

  function turnSelected(deltaDeg) {
    window.LullockSound.startPad();
    var settled = window.LullockMotes.turnRing(puzzle, selectedRing, deltaDeg);
    if (settled) onRingSettled();
  }

  function bindPointer() {
    canvas.addEventListener('pointerdown', function (evt) {
      window.LullockSound.startPad();
      var p = canvasPoint(evt);
      var near = window.LullockRender.ringNearPoint(puzzle, p.x, p.y);
      if (near >= 0) selectedRing = near;
      dragging = true;
      lastPointerAngle = window.LullockRender.pointerAngleDeg(p.x, p.y);
      canvas.setPointerCapture(evt.pointerId);
    });
    canvas.addEventListener('pointermove', function (evt) {
      if (!dragging) return;
      var p = canvasPoint(evt);
      var angle = window.LullockRender.pointerAngleDeg(p.x, p.y);
      var delta = window.LullockMotes.wrapDeg(angle - lastPointerAngle);
      lastPointerAngle = angle;
      if (delta !== 0) turnSelected(delta);
    });
    canvas.addEventListener('pointerup', function () {
      dragging = false;
    });
    canvas.addEventListener('pointercancel', function () {
      dragging = false;
    });
  }

  function bindKeys() {
    document.addEventListener('keydown', function (evt) {
      if (evt.key >= '1' && evt.key <= '5') {
        selectedRing = Number(evt.key) - 1;
        return;
      }
      if (evt.key === 'ArrowLeft') {
        turnSelected(-KEY_STEP_DEG);
        evt.preventDefault();
      } else if (evt.key === 'ArrowRight') {
        turnSelected(KEY_STEP_DEG);
        evt.preventDefault();
      }
    });
  }

  function applyShotState(state) {
    // Screenshot states: the same settled states a player reaches,
    // entered directly so the renders are steady.
    if (state === 'dimmed') {
      for (var i = 0; i < 3; i++) {
        window.LullockMotes.setRingTurn(puzzle, i, puzzle.rings[i].home);
      }
    } else if (state === 'breath') {
      for (var j = 0; j < puzzle.rings.length; j++) {
        window.LullockMotes.setRingTurn(puzzle, j, puzzle.rings[j].home);
      }
      breathing = true;
      window.LullockBreath.preview();
    }
  }

  function bindAgain() {
    document.getElementById('again').addEventListener('click', function () {
      window.LullockBreath.stop();
      window.LullockMotes.resetPuzzle(puzzle);
      window.LullockSound.resetSound();
      goodnight.hidden = true;
      breathing = false;
      selectedRing = 0;
    });
  }

  function start() {
    canvas = document.getElementById('sky');
    ctx = canvas.getContext('2d');
    veil = document.getElementById('veil');
    progress = document.getElementById('progress');
    goodnight = document.getElementById('goodnight');
    bindPointer();
    bindKeys();
    bindAgain();
    var params = new URLSearchParams(window.location.search);
    applyShotState(params.get('state'));
    draw();
    window.__shotReady = true;
    window.requestAnimationFrame(frame);
  }

  document.addEventListener('DOMContentLoaded', start);
})();
