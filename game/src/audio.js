// audio.js — a soft room tone and a single chime, made with the WebAudio
// API and nothing else: no audio files, no network. The drone is two low
// sine voices a fifth apart, barely there; the chime is one struck sine
// with a slow decay. Both stay quiet by design and only fade down.

export function makeAudio() {
  return {
    ctx: null,
    droneGain: null,
    started: false,
  };
}

// Start the drone on the first user gesture (browsers block sound before
// one). Safe to call more than once; it only starts once.
export function startAudio(audio) {
  if (audio.started) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0.0;
    master.connect(ctx.destination);
    // Two low voices, a fifth apart, through a slow tremolo so the tone
    // feels like breathing rather than a flat hum.
    const tremolo = ctx.createOscillator();
    tremolo.frequency.value = 0.08;
    const tremGain = ctx.createGain();
    tremGain.gain.value = 0.015;
    tremolo.connect(tremGain);
    tremGain.connect(master.gain);
    tremolo.start();
    for (const freq of [110, 164.81]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = 0.05;
      osc.connect(g);
      g.connect(master);
      osc.start();
    }
    master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 3);
    audio.ctx = ctx;
    audio.droneGain = master;
    audio.started = true;
  } catch {
    // No sound on this browser: the game is visual-first and plays on.
    audio.started = false;
  }
}

// Fade the drone toward a 0..1 level, over about two seconds.
export function setDroneLevel(audio, level) {
  if (!audio.started || !audio.ctx || !audio.droneGain) return;
  const t = audio.ctx.currentTime;
  audio.droneGain.gain.cancelScheduledValues(t);
  audio.droneGain.gain.setValueAtTime(audio.droneGain.gain.value, t);
  audio.droneGain.gain.linearRampToValueAtTime(0.5 * level, t + 2);
}

// One soft chime: a high sine struck once, decaying over four seconds.
export function chime(audio) {
  if (!audio.started || !audio.ctx) return;
  try {
    const ctx = audio.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 523.25;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.12, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 4);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 4.2);
  } catch {
    // A missed chime is not worth interrupting the session over.
  }
}

