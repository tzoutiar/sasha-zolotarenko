// Paper sounds, made in the browser (no audio files): a soft rustle on clicks,
// a longer slide when a sheet of paper moves (the cover, the next case).
// Browsers only allow sound after the visitor has clicked or tapped once on the page.
// The choice (on/off) is remembered in this browser.
type Kind = 'tap' | 'slide' | 'turn';
let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
const KEY = 'sz-sound';
export const soundOn = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
export const setSound = (on: boolean) => {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch {}
  document.documentElement.dataset.sound = on ? 'on' : 'off';
};
const audio = () => {
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    noise = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
    const d = noise.getChannelData(0);
    // crackly paper noise: white noise with random little bursts
    let burst = 0;
    for (let i = 0; i < d.length; i++) {
      if (Math.random() < 0.0012) burst = 0.6 + Math.random() * 0.8;
      burst *= 0.9993;
      d[i] = (Math.random() * 2 - 1) * (0.35 + burst);
    }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
};
export const paper = (kind: Kind = 'tap') => {
  if (!soundOn()) return;
  const ac = audio();
  if (!ac || !noise || ac.state !== 'running') return;
  const t = ac.currentTime;
  const len = kind === 'tap' ? 0.14 : kind === 'slide' ? 0.75 : 0.5;
  const src = ac.createBufferSource();
  src.buffer = noise;
  const bp = ac.createBiquadFilter();
  bp.type = 'bandpass'; bp.Q.value = 0.8;
  const hp = ac.createBiquadFilter();
  hp.type = 'highpass'; hp.frequency.value = 600;
  const g = ac.createGain();
  const peak = kind === 'tap' ? 0.16 : 0.11;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + (kind === 'tap' ? 0.008 : 0.12));
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  if (kind === 'tap') bp.frequency.setValueAtTime(3200, t);
  else { bp.frequency.setValueAtTime(900, t); bp.frequency.exponentialRampToValueAtTime(3600, t + len); }
  src.connect(hp).connect(bp).connect(g).connect(ac.destination);
  src.start(t, Math.random() * 0.6, len + 0.05);
};
// unlock on the first gesture
const unlock = () => { if (soundOn()) audio(); };
addEventListener('pointerdown', unlock, { once: true, capture: true });
addEventListener('keydown', unlock, { once: true, capture: true });
(window as any).paperSound = paper;
