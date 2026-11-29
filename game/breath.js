// Lullock breathing cue: after the last ring settles, a slow circle
// breathes in and out three times, then the session closes on good night.
// Each half-breath lasts four seconds; nothing here can be failed.

(function () {
  'use strict';

  var HALF_BREATH_MS = 4000;
  var BREATHS = 3;

  var circle = null;
  var word = null;
  var count = null;
  var box = null;
  var timer = null;
  var breathIndex = 0;
  var breathingIn = true;
  var onDone = null;
  var running = false;

  function bind() {
    box = document.getElementById('breath');
    circle = document.getElementById('breath-circle');
    word = document.getElementById('breath-word');
    count = document.getElementById('breath-count');
  }

  function showHalf() {
    if (!running) return;
    if (breathIndex >= BREATHS) {
      stop();
      if (onDone) onDone();
      return;
    }
    if (breathingIn) {
      word.textContent = 'breathe in';
      circle.style.transform = 'scale(1.55)';
      circle.style.opacity = '1';
    } else {
      word.textContent = 'breathe out';
      circle.style.transform = 'scale(0.75)';
      circle.style.opacity = '0.55';
    }
    count.textContent = 'breath ' + (breathIndex + 1) + ' of ' + BREATHS;
    timer = window.setTimeout(function () {
      if (breathingIn) {
        breathingIn = false;
      } else {
        breathingIn = true;
        breathIndex += 1;
      }
      showHalf();
    }, HALF_BREATH_MS);
  }

  function start(done) {
    if (running) return;
    bind();
    onDone = done || null;
    running = true;
    breathIndex = 0;
    breathingIn = true;
    box.hidden = false;
    circle.style.transform = 'scale(0.75)';
    circle.style.opacity = '0.55';
    showHalf();
  }

  function stop() {
    running = false;
    if (timer) {
      window.clearTimeout(timer);
      timer = null;
    }
    if (box) box.hidden = true;
  }

  // Jump straight into the middle of a breath (for the closing screenshot).
  function preview() {
    bind();
    box.hidden = false;
    circle.style.transform = 'scale(1.3)';
    circle.style.opacity = '0.9';
    word.textContent = 'breathe in';
    count.textContent = 'breath 2 of 3';
  }

  window.LullockBreath = {
    start: start,
    stop: stop,
    preview: preview,
  };
})();
