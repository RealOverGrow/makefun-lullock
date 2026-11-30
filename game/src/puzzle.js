// puzzle.js — the slow moon dial: one ring, eight soft pieces, one bright
// piece. The player turns the ring (drag, or arrow keys) until the bright
// piece rests under the moon at the top. When it settles, the ring locks
// for a breath, a chime sounds, and the room dims one step. Three settles
// finish the puzzle; there is no score, no timer and no fail state.

export const SEGMENTS = 8;
export const SETTLES_NEEDED = 3;

// The bright piece starts at a different segment each session so the
// first turn is always a real one, never a no-op.
export function makePuzzle(seed) {
  let s = (seed >>> 0) || 1;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const bright = 1 + Math.floor(rnd() * (SEGMENTS - 1));
  return {
    // angle of the ring in radians; 0 puts segment 0 at the top.
    angle: 0,
    // which segment is bright this session.
    bright,
    // target angle that puts the bright piece under the moon.
    target: (-bright * 2 * Math.PI) / SEGMENTS,
    // angular velocity, eased toward zero; the ring never spins fast.
    spin: 0,
    // settles completed so far.
    settles: 0,
    // true while the ring is locked after a settle.
    locked: false,
    lockUntil: 0,
    // the bright piece's current offset from the moon, in radians.
    offset(now) {
      let d = (this.target - this.angle) % (2 * Math.PI);
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      return d;
    },
  };
}

// Nudge the ring by a small angle, clamped so a flick can never spin it.
export function turn(puzzle, delta) {
  if (puzzle.locked) return;
  const clamped = Math.max(-0.22, Math.min(0.22, delta));
  puzzle.spin = clamped * 0.9;
}

// Advance the ring one frame: ease the spin down, drift gently toward
// the nearest rest, and report whether the bright piece just settled.
export function step(puzzle, now, dt) {
  if (puzzle.locked) {
    if (now >= puzzle.lockUntil) puzzle.locked = false;
    return false;
  }
  puzzle.angle += puzzle.spin * dt * 60 * 0.016;
  puzzle.spin *= 0.94;
  if (Math.abs(puzzle.spin) < 0.0004) puzzle.spin = 0;
  const off = puzzle.offset(now);
  // A settle needs the piece close and the ring nearly still: slow on
  // purpose, so a tired hand cannot overshoot it by accident.
  if (Math.abs(off) < 0.045 && Math.abs(puzzle.spin) < 0.012) {
    puzzle.angle = puzzle.target;
    puzzle.spin = 0;
    puzzle.settles += 1;
    puzzle.locked = true;
    puzzle.lockUntil = now + 1400;
    return true;
  }
  return false;
}

// Where each segment's centre sits on the ring, for drawing.
export function segmentAngles(puzzle) {
  const out = [];
  for (let i = 0; i < SEGMENTS; i++) {
    out.push(puzzle.angle + (i * 2 * Math.PI) / SEGMENTS - Math.PI / 2);
  }
  return out;
}

