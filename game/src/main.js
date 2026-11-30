// main.js — wires the session together: the canvas loop, the drag and
// arrow-key turning, the settle → dim → quiet chain, and the breathing
// cue that closes the night. It also reads ?shot= so the maker can take
// honest screenshots of each part of the session (start, dimmed, breathe).

import { makePuzzle, turn, step, SETTLES_NEEDED } from './puzzle.js';
import { makeDimmer, noteSettle, startBreathing, stepDimmer, stepBreath } from './dimmer.js';
import { makeAudio, startAudio, setDroneLevel, chime } from './audio.js';
import { draw } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const hint = document.getElementById('hint');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot') || '';

const puzzle = makePuzzle(seed);
const dimmer = makeDimmer();
const audio = makeAudio();

// Jump straight to a part of the session for a screenshot: start is the
// opening, dim is after two settles, breathe is the closing cue.
function applyShot() {
  if (shot === 'dim') {
    puzzle.settles = 2;
    // Park the ring a little off the moon so the frame does not settle it
    // again on its own: this shot is the dimmed room, mid-turn.
    puzzle.angle = puzzle.target + 0.5;
    dimmer.target = 2 / 3;
    dimmer.level = 2 / 3;
  } else if (shot === 'breathe') {
    puzzle.settles = SETTLES_NEEDED;
    puzzle.angle = puzzle.target;
    dimmer.target = 1;
    dimmer.level = 1;
    startBreathing(dimmer, performance.now());
  }
}
applyShot();

let last = performance.now();
let announced = '';

function say(text) {
  if (text === announced) return;
  announced = text;
  status.textContent = text;
}

// Jump straight to a part of the session for a screenshot: start is the
// opening, dim is after two settles, breathe is the closing cue.
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener('resize', resize);
resize();

// Turning: drag around the centre, or the left/right arrows for a nudge.
let dragging = false;
let lastAngle = 0;
function pointerAngle(e) {
  const r = canvas.getBoundingClientRect();
  return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
}
canvas.addEventListener('pointerdown', (e) => {
  dragging = true;
  lastAngle = pointerAngle(e);
  canvas.classList.add('dragging');
  startAudio(audio);
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const a = pointerAngle(e);
  let d = a - lastAngle;
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  lastAngle = a;
  turn(puzzle, d);
});
function endDrag() {
  dragging = false;
  canvas.classList.remove('dragging');
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') { turn(puzzle, -0.06); startAudio(audio); }
  if (e.key === 'ArrowRight') { turn(puzzle, 0.06); startAudio(audio); }
  if ((e.key === 'r' || e.key === 'R') && dimmer.breath === 'done') location.reload();
});

// The loop: step the puzzle, the dimmer and the breath, then draw.
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const settled = step(puzzle, now, dt);
  if (settled) {
    noteSettle(dimmer);
    chime(audio);
    if (puzzle.settles >= SETTLES_NEEDED) {
      startBreathing(dimmer, now);
      say('The puzzle is settled. Breathe in, breathe out.');
    } else {
      say(`Settled. ${SETTLES_NEEDED - puzzle.settles} quiet turns left.`);
    }
  }
  stepDimmer(dimmer, dt);
  if (dimmer.breath !== 'off') {
    if (stepBreath(dimmer, now)) say('Goodnight. The room is dark and quiet now.');
  }
  setDroneLevel(audio, 1 - 0.8 * dimmer.level);
  if (hint) hint.style.opacity = String(Math.max(0, 0.9 - dimmer.level));
  draw(ctx, innerWidth, innerHeight, { puzzle, dimmer, now });
  requestAnimationFrame(frame);
}
say('Turn the bright piece up to the moon. Slowly.');
requestAnimationFrame(frame);

