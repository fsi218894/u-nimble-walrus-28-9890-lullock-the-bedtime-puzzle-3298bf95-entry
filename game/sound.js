// Lullock sound: a soft WebAudio pad that starts on the player's first
// gesture and quiets one step each time a ring settles, plus a gentle
// chime when a ring locks into place. No audio before interaction.

(function () {
  'use strict';

  var PAD_START_GAIN = 0.045;
  var PAD_END_GAIN = 0.008;
  var STEPS = 5;

  var ctx = null;
  var padGain = null;
  var started = false;
  var settledSteps = 0;

  function ensureAudio() {
    if (ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    padGain = ctx.createGain();
    padGain.gain.value = 0;
    padGain.connect(ctx.destination);

    // Two slow detuned sines through a low pass: a warm, still hum.
    var filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.connect(padGain);

    var tones = [110, 164.81, 220.5];
    for (var i = 0; i < tones.length; i++) {
      var osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = tones[i];
      osc.detune.value = i === 1 ? 4 : -3;
      var g = ctx.createGain();
      g.gain.value = i === 2 ? 0.25 : 0.5;
      osc.connect(g);
      g.connect(filter);
      osc.start();
    }
    return true;
  }

  function startPad() {
    if (started) return;
    if (!ensureAudio()) return;
    if (ctx.state === 'suspended') ctx.resume();
    started = true;
    padGain.gain.linearRampToValueAtTime(PAD_START_GAIN, ctx.currentTime + 3);
  }

  // One step quieter per settled ring, easing down over two seconds.
  function quietOneStep() {
    if (!started || !padGain) return;
    settledSteps = Math.min(STEPS, settledSteps + 1);
    var target = PAD_START_GAIN + ((PAD_END_GAIN - PAD_START_GAIN) * settledSteps) / STEPS;
    padGain.gain.linearRampToValueAtTime(target, ctx.currentTime + 2);
  }

  function chime() {
    if (!started || !ctx) return;
    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 523.25;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.06, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 2.4);

    var fifth = ctx.createOscillator();
    fifth.type = 'sine';
    fifth.frequency.value = 783.99;
    var g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.0001, now + 0.15);
    g2.gain.exponentialRampToValueAtTime(0.035, now + 0.18);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    fifth.connect(g2);
    g2.connect(ctx.destination);
    fifth.start(now + 0.15);
    fifth.stop(now + 2.6);
  }

  function resetSound() {
    settledSteps = 0;
    if (started && padGain) {
      padGain.gain.linearRampToValueAtTime(PAD_START_GAIN, ctx.currentTime + 1);
    }
  }

  window.LullockSound = {
    startPad: startPad,
    quietOneStep: quietOneStep,
    chime: chime,
    resetSound: resetSound,
  };
})();
