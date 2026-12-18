// audio.js — tiny WebAudio sea sounds, synthesized live, no audio files.
let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  try {
    const a = ac(), t = a.currentTime + delay;
    const osc = a.createOscillator(), g = a.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(a.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* sound is decoration; never break the game */ }
}
export const sfx = {
  select: () => tone(660, 0.09, "triangle", 0.08),
  play:   () => { tone(300, 0.16, "sine", 0.16, 120); tone(880, 0.1, "triangle", 0.07, null, 0.05); },
  chain:  () => [523, 659, 784].forEach((f, i) => tone(f, 0.14, "triangle", 0.1, null, i * 0.07)),
  foe:    () => tone(140, 0.3, "sawtooth", 0.07, 80),
  win:    () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, "triangle", 0.13, null, i * 0.13)),
  lose:   () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, "sine", 0.13, null, i * 0.16)),
  error:  () => tone(180, 0.14, "square", 0.06),
};
