# Lullock

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A bedtime puzzle game that dims you to sleep. One slow session: turn five
concentric rings of glowing motes around the moon until each ring's stars
line up into a constellation. Every ring that settles dims the sky one
step and quiets the soft pad one step. When all five rings are settled,
a slow breathing cue closes the night — breathe in, breathe out, three
times — and the session ends on good night.

There is no score, no timer, no fail state and no fast action. The whole
point is a calm wind down.

## How to play

Serve `game/` with any static server and open `index.html` in desktop
Chrome. No install, no network.

- **Drag a ring** with the mouse or touch to turn it.
- **Click a ring** to select it, or press keys **1–5**.
- **← →** turn the selected ring a little at a time.
- A ring locks when it lands within a few degrees of its home angle.
- After the fifth ring settles, breathe with the circle, then rest.

## Files

- `game/index.html` — the page: canvas, veil, breathing overlay.
- `game/lullock.css` — the night styling.
- `game/motes.js` — the ring model: turns, homes, settling.
- `game/render.js` — the canvas drawing: moon, rings, motes, constellations.
- `game/sound.js` — the WebAudio pad and the settling chime.
- `game/breath.js` — the closing breathing cue.
- `game/session.js` — input, dimming steps, and the session flow.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/`
  into the output folder and writes `dossier.json`.
- `screenshots/` — three real renders: the bright start, the dimmed
  middle, and the closing breathing cue.

Built for the make.fun bounty "Lullock: the bedtime puzzle that dims
you to sleep".
