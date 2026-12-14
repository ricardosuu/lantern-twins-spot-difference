// Tiny WebAudio synth for Lantern Twins — no audio files, everything is
// a few oscillators shaped by gain envelopes. The context is created lazily
// on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

function ensure() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

// One note: frequency glides from f0 to f1 over dur seconds.
function tone(f0, f1, dur, type = 'sine', gain = 0.16, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f0, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A bright two-note chime; pitch climbs with the streak.
export function playFound(streak = 1) {
  const lift = Math.min(streak - 1, 8) * 40;
  tone(880 + lift, 880 + lift, 0.16, 'sine', 0.18);
  tone(1318 + lift, 1318 + lift, 0.26, 'sine', 0.16, 0.09);
  tone(2637 + lift, 2637 + lift, 0.18, 'triangle', 0.05, 0.09);
}

// A low, soft thud for a wrong tap.
export function playWrong() {
  tone(196, 130, 0.24, 'triangle', 0.2);
  tone(98, 82, 0.28, 'sine', 0.16, 0.02);
}

// A questioning little blip for the hint.
export function playHint() {
  tone(659, 988, 0.18, 'sine', 0.12);
  tone(988, 1318, 0.22, 'sine', 0.1, 0.13);
}

export function playClick() {
  tone(587, 587, 0.07, 'triangle', 0.08);
}

// A short fanfare arpeggio for clearing a scene, longer for the whole game.
export function playClear(final = false) {
  const notes = final
    ? [523, 659, 784, 1046, 784, 1046, 1318, 1568]
    : [523, 659, 784, 1046];
  notes.forEach((f, i) => {
    tone(f, f, 0.34, 'triangle', 0.16, i * 0.13);
    tone(f * 2, f * 2, 0.22, 'sine', 0.05, i * 0.13);
  });
  if (final) tone(2093, 2093, 0.7, 'sine', 0.08, notes.length * 0.13);
}
