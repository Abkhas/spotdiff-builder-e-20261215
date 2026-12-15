// Small WebAudio synth: carriage clacks, a find chime pitched by tier,
// the porter's whistle when he claims, and a brake squeal. No audio files.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (ctx || muted) return ctx;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.08, when = 0, slideTo = null) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

export function playFind(tier) {
  const base = [523, 659, 784][tier - 1] || 523;
  tone(base, 0.16, "triangle", 0.10);
  tone(base * 1.5, 0.22, "sine", 0.07, 0.07);
}

export function playWrong() { tone(160, 0.25, "sawtooth", 0.05, 0, 90); }
export function playPorterClaim() { tone(1180, 0.14, "square", 0.03); tone(1180, 0.14, "square", 0.03, 0.18); }
export function playBrake() { tone(2400, 0.5, "sine", 0.04, 0, 900); }
export function playLantern() { tone(880, 0.12, "sine", 0.06); tone(1320, 0.18, "sine", 0.05, 0.08); }
export function playStake() { tone(392, 0.1, "triangle", 0.07); tone(587, 0.14, "triangle", 0.07, 0.06); }
export function playDepart() { tone(196, 0.7, "triangle", 0.10); tone(147, 0.9, "triangle", 0.10, 0.25); }
export function playClack() { tone(90, 0.05, "square", 0.015); tone(70, 0.05, "square", 0.015, 0.12); }
