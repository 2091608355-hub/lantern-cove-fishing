// Tiny synthesized sound kit: plops, nibbles, reel clicks and a catch chime.
// No audio files — every sound is a few oscillators shaped by envelopes.

let ctx = null;
let muted = false;

export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, gain = 0.08, freq = 900) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  cast() { noiseBurst(0.25, 0.05, 1600); tone(500, 0.2, 'sine', 0.04, 900); },
  plop() { tone(320, 0.18, 'sine', 0.14, 90); noiseBurst(0.12, 0.06, 700); },
  nibble() { tone(880, 0.07, 'triangle', 0.07); tone(880, 0.07, 'triangle', 0.07, null, 0.11); },
  bite() { tone(1180, 0.12, 'square', 0.05); tone(1560, 0.16, 'square', 0.05, null, 0.1); },
  hook() { noiseBurst(0.15, 0.09, 2000); tone(240, 0.2, 'sawtooth', 0.05, 520); },
  click() { tone(1900, 0.03, 'square', 0.025); },
  snap() { noiseBurst(0.2, 0.14, 2600); tone(700, 0.3, 'sawtooth', 0.07, 140); },
  escape() { tone(520, 0.35, 'triangle', 0.09, 220); },
  coin() { tone(1320, 0.09, 'triangle', 0.08); tone(1760, 0.14, 'triangle', 0.08, null, 0.08); },
  caught(rarity = 1) {
    const base = [523, 659, 784, 1047];
    base.forEach((f, i) => tone(f, 0.28, 'triangle', 0.1, null, i * 0.11));
    if (rarity >= 3) [1319, 1568].forEach((f, i) => tone(f, 0.4, 'sine', 0.1, null, 0.45 + i * 0.14));
  },
  quest() { [784, 988, 1175].forEach((f, i) => tone(f, 0.22, 'sine', 0.09, null, i * 0.1)); },
};
