// render.js — draws the room: a deep indigo sky, a small moon at the top,
// the slow ring of eight soft pieces around a dark centre, and the words
// that guide the session. Everything is drawn with canvas paths, no
// images; the palette stays low-contrast and readable as it darkens.

import { SEGMENTS } from './puzzle.js';
import { brightness, breathPhase } from './dimmer.js';

// Soft palette, kept calm at every dim level.
const SKY_TOP = [16, 19, 44];
const SKY_BOTTOM = [34, 30, 66];
const MOON = [232, 228, 196];
const PIECE = [104, 116, 168];
const BRIGHT = [238, 222, 158];
const TEXT = [196, 200, 224];

function shade(rgb, f) {
  return `rgb(${Math.round(rgb[0] * f)}, ${Math.round(rgb[1] * f)}, ${Math.round(rgb[2] * f)})`;
}

function star(ctx, cx, cy, r, points, f) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = shade(BRIGHT, f);
  ctx.fill();
}

export function draw(ctx, w, h, state) {
  const { puzzle, dimmer, now } = state;
  const b = brightness(dimmer);
  const cx = w / 2;
  const cy = h / 2 - 10;
  const R = Math.min(w, h) * 0.32;

  // Sky: a vertical gradient that darkens with the room.
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, shade(SKY_TOP, b));
  sky.addColorStop(1, shade(SKY_BOTTOM, b));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // A few faint stars, only while the room is still fairly bright.
  if (b > 0.45) {
    for (let i = 0; i < 26; i++) {
      const sx = ((i * 173) % 1000) / 1000 * w;
      const sy = ((i * 311) % 1000) / 1000 * (h * 0.45);
      const sr = 0.8 + ((i * 7) % 3) * 0.5;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fillStyle = shade(TEXT, b * (0.25 + ((i * 13) % 10) / 28));
      ctx.fill();
    }
  }

  // The moon, small and still, at the top: the piece's home.
  const my = cy - R - 74;
  ctx.beginPath();
  ctx.arc(cx, my, 26, 0, Math.PI * 2);
  ctx.fillStyle = shade(MOON, 0.35 + 0.65 * b);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx - 9, my - 6, 20, 0, Math.PI * 2);
  ctx.fillStyle = shade(SKY_TOP, b);
  ctx.fill();

  // The ring: eight soft arc pieces, the bright one glowing a little.
  const angles = [];
  for (let i = 0; i < SEGMENTS; i++) {
    angles.push(puzzle.angle + (i * 2 * Math.PI) / SEGMENTS - Math.PI / 2);
  }
  for (let i = 0; i < SEGMENTS; i++) {
    const a0 = angles[i];
    const a1 = a0 + (2 * Math.PI) / SEGMENTS;
    ctx.beginPath();
    ctx.arc(cx, cy, R, a0 + 0.035, a1 - 0.035);
    ctx.arc(cx, cy, R * 0.62, a1 - 0.035, a0 + 0.035, true);
    ctx.closePath();
    const bright = i === puzzle.bright;
    ctx.fillStyle = bright ? shade(BRIGHT, 0.4 + 0.6 * b) : shade(PIECE, b);
    ctx.fill();
    // A small star on each piece so the ring reads as a puzzle, not a dial.
    const mid = (a0 + a1) / 2;
    const sx = cx + Math.cos(mid) * R * 0.81;
    const sy = cy + Math.sin(mid) * R * 0.81;
    star(ctx, sx, sy, 9, 5, bright ? 0.9 : 0.45 * b);
  }
  // The dark centre: a quiet circle that holds the session's words.
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.55, 0, Math.PI * 2);
  ctx.fillStyle = shade([10, 12, 30], 0.4 + 0.6 * b);
  ctx.fill();

  drawWords(ctx, w, h, cx, cy, R, state);
}

function drawWords(ctx, w, h, cx, cy, R, state) {
  const { puzzle, dimmer, now } = state;
  const b = brightness(dimmer);
  ctx.textAlign = 'center';
  ctx.fillStyle = shade(TEXT, b);
  const phase = breathPhase(dimmer, now);
  if (phase.phase === 'off') {
    ctx.font = `600 ${Math.round(R * 0.16)}px Georgia, serif`;
    ctx.fillText('Lullock', cx, cy - R * 0.14);
    ctx.font = `${Math.round(R * 0.08)}px Georgia, serif`;
    const left = 3 - puzzle.settles;
    const line = puzzle.settles === 0
      ? 'turn the bright piece'
      : left > 0
        ? `${left} more quiet turn${left === 1 ? '' : 's'}`
        : 'the puzzle is settled';
    const line2 = puzzle.settles === 0
      ? 'up to the moon'
      : left > 0
        ? 'until rest'
        : '';
    ctx.fillText(line, cx, cy + R * 0.08);
    if (line2) ctx.fillText(line2, cx, cy + R * 0.24);
    ctx.font = `${Math.round(R * 0.065)}px Georgia, serif`;
    ctx.fillStyle = shade(TEXT, b * 0.7);
    ctx.fillText('no score · no timer · nothing to win', cx, cy + R * 0.42);
  } else if (phase.phase === 'done') {
    ctx.font = `600 ${Math.round(R * 0.16)}px Georgia, serif`;
    ctx.fillText('goodnight', cx, cy - R * 0.05);
    ctx.font = `${Math.round(R * 0.085)}px Georgia, serif`;
    ctx.fillText('the room is dark and quiet now', cx, cy + R * 0.16);
    ctx.fillText('press R to begin again, or just rest', cx, cy + R * 0.3);
  } else {
    // The breathing cue: one circle, swelling in and shrinking out.
    const grow = phase.phase === 'in' ? phase.t : 1 - phase.t;
    const rr = R * (0.28 + 0.24 * grow);
    ctx.beginPath();
    ctx.arc(cx, cy, rr, 0, Math.PI * 2);
    ctx.fillStyle = shade(BRIGHT, 0.25 + 0.55 * grow);
    ctx.fill();
    ctx.font = `600 ${Math.round(R * 0.14)}px Georgia, serif`;
    ctx.fillStyle = shade(TEXT, b);
    ctx.fillText(phase.phase === 'in' ? 'breathe in…' : 'breathe out…', cx, cy + R * 1.18);
    ctx.font = `${Math.round(R * 0.075)}px Georgia, serif`;
    ctx.fillStyle = shade(TEXT, b * 0.7);
    ctx.fillText(`breath ${dimmer.breathCount + 1} of 3`, cx, cy + R * 1.34);
  }
}

