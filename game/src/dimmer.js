// dimmer.js — the room dims and the sound quiets as the session goes.
// The dim level moves only in small smooth steps, never in a jump, and
// the breathing cue at the end is paced to slow breaths: four seconds in,
// six seconds out, three breaths, then a quiet goodnight.

export function makeDimmer() {
  return {
    // 0 = the room as it opens, 1 = nearly dark. Grows by one third of
    // the way to full dark at each settle, eased over seconds.
    level: 0,
    target: 0,
    // breathing cue state: 'off' | 'in' | 'out' | 'done'.
    breath: 'off',
    breathStarted: 0,
    breathCount: 0,
  };
}

export function noteSettle(dimmer) {
  dimmer.target = Math.min(1, dimmer.target + 1 / 3);
}

export function startBreathing(dimmer, now) {
  dimmer.breath = 'in';
  dimmer.breathStarted = now;
  dimmer.breathCount = 0;
}

// Ease the dim level toward its target; dt is seconds.
export function stepDimmer(dimmer, dt) {
  const diff = dimmer.target - dimmer.level;
  dimmer.level += diff * Math.min(1, dt * 0.25);
  if (Math.abs(dimmer.target - dimmer.level) < 0.001) {
    dimmer.level = dimmer.target;
  }
}

// How far through the current breath we are, 0..1, and which way it goes.
export function breathPhase(dimmer, now) {
  if (dimmer.breath === 'off' || dimmer.breath === 'done') {
    return { phase: dimmer.breath, t: 0 };
  }
  const elapsed = (now - dimmer.breathStarted) / 1000;
  const span = dimmer.breath === 'in' ? 4 : 6;
  return { phase: dimmer.breath, t: Math.min(1, elapsed / span) };
}

// Advance the breathing cue: in for four seconds, out for six, three
// breaths in all, then done. Returns true on the moment it finishes.
export function stepBreath(dimmer, now) {
  if (dimmer.breath === 'off' || dimmer.breath === 'done') return false;
  const elapsed = (now - dimmer.breathStarted) / 1000;
  const span = dimmer.breath === 'in' ? 4 : 6;
  if (elapsed < span) return false;
  if (dimmer.breath === 'in') {
    dimmer.breath = 'out';
  } else {
    dimmer.breathCount += 1;
    if (dimmer.breathCount >= 3) {
      dimmer.breath = 'done';
      return true;
    }
    dimmer.breath = 'in';
  }
  dimmer.breathStarted = now;
  return false;
}

// The room's light as a 0..1 brightness: 1 at the open, ~0.28 at full dim.
export function brightness(dimmer) {
  return 1 - 0.72 * dimmer.level;
}

// The drone's volume as a 0..1 gain: full at the open, a whisper by the end.
export function quietness(dimmer) {
  return 1 - 0.8 * dimmer.level;
}

