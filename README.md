# makefun-lullock

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/RealOverGrow/makefun-lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/RealOverGrow/makefun-lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a slow bedtime puzzle: one moon dial, turned by hand, that
dims the room and quiets the drone as it settles, and ends on a short
breathing cue. No score, no timer, no fail state — the whole point is a
calm wind down for an adult who plays to switch off.

## How to open it

Serve `game/` with any static HTTP server and open `index.html` in
desktop Chrome. No install, no network, no build step:

```sh
node serve.ts
# open http://localhost:8080
```

Drag the ring, or use the left/right arrow keys, until the bright piece
rests under the moon. Settle it three times and the session closes on
three slow breaths (four seconds in, six seconds out), then goodnight.
Press R to begin again.

## What is inside

- `game/index.html` — the page: a canvas, a status line for screen
  readers, and a one-line hint. No images, no network.
- `game/src/main.js` — the session: the loop, the drag and arrow-key
  turning, the settle → dim → quiet chain, and the breathing cue.
- `game/src/puzzle.js` — the moon dial: eight soft pieces, one bright
  piece, a slow ring that settles only when it is nearly still.
- `game/src/dimmer.js` — the room: the dim level that eases down a
  third of the way at each settle, and the breathing cue's pacing.
- `game/src/audio.js` — the sound: two low sine voices and one soft
  chime, made with the WebAudio API, fading down as the room darkens.
- `game/src/render.js` — the look: indigo sky, moon, ring, and the
  words that guide the session, drawn with canvas paths.
- `main.ts` — hands the app in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json`.

Screenshots are real renders of the app in a browser: the bright opening,
the dimmed room after two settles, and the closing breathing cue.

