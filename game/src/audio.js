// audio.js — tiny procedural WebAudio sounds for Paper Koi & Neon Rain.
// No audio files: every chime, thud and fanfare is synthesized on the fly.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function setMuted(value) { muted = value; }
function isMuted() { return muted; }

// One soft sine/triangle note with a gentle decay envelope.
function tone(freq, { at = 0, dur = 0.28, type = 'sine', gain = 0.16 } = {}) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.018);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// Rising two-note chime; pitch climbs with the player's streak.
function playFind(streak = 0) {
  const base = 660 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, { dur: 0.22, type: 'triangle', gain: 0.18 });
  tone(base * 1.5, { at: 0.07, dur: 0.34, type: 'sine', gain: 0.16 });
  tone(base * 2, { at: 0.14, dur: 0.3, type: 'sine', gain: 0.07 });
}

// Low wooden thud for a wrong click.
function playMiss() {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, t0);
  osc.frequency.exponentialRampToValueAtTime(72, t0 + 0.18);
  amp.gain.setValueAtTime(0.22, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + 0.26);
}

// Sparkly hint shimmer: three quick high notes.
function playHint() {
  tone(1180, { dur: 0.16, gain: 0.08 });
  tone(1560, { at: 0.08, dur: 0.16, gain: 0.08 });
  tone(2090, { at: 0.16, dur: 0.26, gain: 0.07 });
}

// Scene-complete fanfare: a little pentatonic run with a warm chord.
function playFanfare() {
  const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  notes.forEach((f, i) => tone(f, { at: i * 0.11, dur: 0.42, type: 'triangle', gain: 0.15 }));
  tone(523.25, { at: 0.68, dur: 0.8, gain: 0.12 });
  tone(659.25, { at: 0.68, dur: 0.8, gain: 0.1 });
  tone(783.99, { at: 0.68, dur: 0.8, gain: 0.1 });
}

// Out-of-time descending sigh.
function playTimeUp() {
  tone(392, { dur: 0.3, type: 'triangle', gain: 0.14 });
  tone(329.63, { at: 0.22, dur: 0.34, type: 'triangle', gain: 0.14 });
  tone(261.63, { at: 0.46, dur: 0.55, type: 'triangle', gain: 0.14 });
}

// Soft UI click for buttons and scene changes.
function playClick() {
  tone(880, { dur: 0.09, type: 'triangle', gain: 0.06 });
}
