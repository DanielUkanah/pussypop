// Tiny Web Audio helper. unlockAudio() must run inside a tap (iOS rule).
let ctx;

export function unlockAudio() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
  } catch {
    /* sound is optional */
  }
}

function tone(freq, start, dur, type = 'sine', gain = 0.25, slideTo) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(start);
  o.stop(start + dur + 0.02);
}

/** Rising swell, a fat "pop", then a sparkly chime. */
export function playBurst() {
  if (!ctx) return;
  const t = ctx.currentTime;
  tone(220, t, 0.7, 'triangle', 0.12, 660); // swell
  tone(160, t + 0.72, 0.18, 'sine', 0.5, 50); // pop
  [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, t + 0.8 + i * 0.07, 0.35, 'sine', 0.12));
}
