/** Web Audio 효과음 — 외부 파일 없이 합성 */

let ctx = null;
let muted = false;

try {
  muted = localStorage.getItem('sgz-mute') === '1';
} catch {
  /* ignore */
}

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone({
  freq = 440,
  freqEnd = null,
  type = 'sine',
  duration = 0.12,
  gain = 0.08,
  delay = 0,
  attack = 0.01,
  release = 0.08,
}) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;

  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freqEnd != null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 1), t0 + duration);
  }
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration + release);
}

function noiseBurst({ duration = 0.08, gain = 0.05, delay = 0, filterFreq = 1200 }) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;

  const len = Math.floor(ac.sampleRate * duration);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  }

  const t0 = ac.currentTime + delay;
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.8;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  src.connect(filter);
  filter.connect(g);
  g.connect(ac.destination);
  src.start(t0);
  src.stop(t0 + duration + 0.02);
}

export const SFX = {
  unlock() {
    ensureCtx();
  },

  isMuted() {
    return muted;
  },

  setMuted(v) {
    muted = !!v;
    try {
      localStorage.setItem('sgz-mute', muted ? '1' : '0');
    } catch {
      /* ignore */
    }
    if (!muted) ensureCtx();
  },

  toggleMute() {
    this.setMuted(!muted);
    return muted;
  },

  click() {
    tone({ freq: 620, freqEnd: 480, type: 'triangle', duration: 0.06, gain: 0.045 });
  },

  nav() {
    tone({ freq: 380, type: 'sine', duration: 0.07, gain: 0.04 });
    tone({ freq: 520, type: 'sine', duration: 0.08, gain: 0.03, delay: 0.04 });
  },

  open() {
    tone({ freq: 280, freqEnd: 520, type: 'sine', duration: 0.14, gain: 0.05 });
  },

  close() {
    tone({ freq: 420, freqEnd: 220, type: 'sine', duration: 0.1, gain: 0.04 });
  },

  select() {
    tone({ freq: 440, type: 'triangle', duration: 0.08, gain: 0.05 });
    tone({ freq: 660, type: 'triangle', duration: 0.1, gain: 0.04, delay: 0.06 });
  },

  start() {
    [392, 494, 587, 784].forEach((f, i) => {
      tone({ freq: f, type: 'triangle', duration: 0.16, gain: 0.055, delay: i * 0.09 });
    });
  },

  develop() {
    tone({ freq: 520, type: 'sine', duration: 0.08, gain: 0.045 });
    tone({ freq: 780, type: 'sine', duration: 0.12, gain: 0.04, delay: 0.07 });
  },

  conscript() {
    tone({ freq: 300, type: 'square', duration: 0.05, gain: 0.03 });
    tone({ freq: 300, type: 'square', duration: 0.05, gain: 0.025, delay: 0.08 });
    tone({ freq: 450, type: 'square', duration: 0.08, gain: 0.03, delay: 0.16 });
  },

  recruit() {
    tone({ freq: 523, type: 'triangle', duration: 0.1, gain: 0.05 });
    tone({ freq: 659, type: 'triangle', duration: 0.1, gain: 0.045, delay: 0.08 });
    tone({ freq: 784, type: 'triangle', duration: 0.14, gain: 0.04, delay: 0.16 });
  },

  buy() {
    tone({ freq: 880, type: 'sine', duration: 0.06, gain: 0.04 });
    tone({ freq: 1175, type: 'sine', duration: 0.1, gain: 0.035, delay: 0.05 });
  },

  useItem() {
    tone({ freq: 400, freqEnd: 900, type: 'sine', duration: 0.18, gain: 0.05 });
    noiseBurst({ duration: 0.06, gain: 0.025, delay: 0.05, filterFreq: 2000 });
  },

  march() {
    tone({ freq: 220, type: 'square', duration: 0.06, gain: 0.03 });
    tone({ freq: 220, type: 'square', duration: 0.06, gain: 0.025, delay: 0.1 });
    tone({ freq: 330, type: 'triangle', duration: 0.12, gain: 0.04, delay: 0.2 });
  },

  battleHit() {
    noiseBurst({ duration: 0.07, gain: 0.055, filterFreq: 900 });
    tone({ freq: 180, freqEnd: 90, type: 'sawtooth', duration: 0.09, gain: 0.04 });
  },

  skill(type = 'default') {
    if (type === 'fire_attack') {
      noiseBurst({ duration: 0.14, gain: 0.06, filterFreq: 700 });
      tone({ freq: 240, freqEnd: 160, type: 'sawtooth', duration: 0.18, gain: 0.05 });
    } else if (type === 'water_strategy') {
      tone({ freq: 520, freqEnd: 280, type: 'sine', duration: 0.22, gain: 0.05 });
      tone({ freq: 360, freqEnd: 180, type: 'triangle', duration: 0.2, gain: 0.03, delay: 0.04 });
    } else if (type === 'arrow_rain') {
      [880, 720, 640, 540].forEach((f, i) => {
        tone({ freq: f, freqEnd: f - 200, type: 'square', duration: 0.06, gain: 0.03, delay: i * 0.05 });
      });
    } else if (type === 'fierce_charge') {
      tone({ freq: 140, freqEnd: 420, type: 'sawtooth', duration: 0.16, gain: 0.05 });
      noiseBurst({ duration: 0.1, gain: 0.05, filterFreq: 1100 });
    } else if (type === 'ambush') {
      tone({ freq: 90, type: 'sine', duration: 0.12, gain: 0.05 });
      noiseBurst({ duration: 0.08, gain: 0.05, delay: 0.08, filterFreq: 500 });
    } else if (type === 'trap') {
      tone({ freq: 200, freqEnd: 80, type: 'square', duration: 0.14, gain: 0.045 });
    } else {
      tone({ freq: 480, freqEnd: 720, type: 'triangle', duration: 0.14, gain: 0.045 });
    }
  },

  duelStart() {
    tone({ freq: 220, type: 'sawtooth', duration: 0.12, gain: 0.04 });
    tone({ freq: 330, type: 'triangle', duration: 0.14, gain: 0.045, delay: 0.08 });
    tone({ freq: 440, type: 'triangle', duration: 0.16, gain: 0.04, delay: 0.16 });
  },

  duelHit() {
    noiseBurst({ duration: 0.05, gain: 0.06, filterFreq: 1400 });
    tone({ freq: 520, freqEnd: 180, type: 'square', duration: 0.08, gain: 0.035 });
  },

  battleWin() {
    [523, 659, 784, 1047].forEach((f, i) => {
      tone({ freq: f, type: 'triangle', duration: 0.18, gain: 0.05, delay: i * 0.1 });
    });
  },

  battleLose() {
    tone({ freq: 400, freqEnd: 120, type: 'sawtooth', duration: 0.35, gain: 0.045 });
    tone({ freq: 300, freqEnd: 90, type: 'triangle', duration: 0.4, gain: 0.03, delay: 0.05 });
  },

  capture() {
    [440, 554, 659, 880].forEach((f, i) => {
      tone({ freq: f, type: 'triangle', duration: 0.14, gain: 0.05, delay: i * 0.08 });
    });
    noiseBurst({ duration: 0.12, gain: 0.03, delay: 0.28, filterFreq: 1500 });
  },

  turn() {
    tone({ freq: 349, type: 'sine', duration: 0.1, gain: 0.045 });
    tone({ freq: 440, type: 'sine', duration: 0.12, gain: 0.04, delay: 0.1 });
  },

  story() {
    tone({ freq: 330, type: 'sine', duration: 0.16, gain: 0.04 });
    tone({ freq: 415, type: 'sine', duration: 0.2, gain: 0.035, delay: 0.12 });
  },

  victory() {
    [392, 523, 659, 784, 1047].forEach((f, i) => {
      tone({ freq: f, type: 'triangle', duration: 0.22, gain: 0.055, delay: i * 0.11 });
    });
  },

  defeat() {
    tone({ freq: 350, freqEnd: 80, type: 'sawtooth', duration: 0.55, gain: 0.05 });
    tone({ freq: 280, freqEnd: 60, type: 'triangle', duration: 0.6, gain: 0.035, delay: 0.08 });
  },

  error() {
    tone({ freq: 180, type: 'square', duration: 0.1, gain: 0.035 });
    tone({ freq: 140, type: 'square', duration: 0.12, gain: 0.03, delay: 0.08 });
  },

  toast() {
    tone({ freq: 700, type: 'sine', duration: 0.05, gain: 0.03 });
  },
};
