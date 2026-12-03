// Paper sounds, made in the browser (no audio files).
//   open  — a sheet lifted and laid down (clicks that open something)
//   slide — a long sweep of paper (the cover sliding off, turning to the next case)
//   hover — a soft rustle when the tracing paper appears over a project
//   brush — tiny crackles while the cursor moves over a project
// Browsers allow sound only after the first click or tap on a page. On iPhones the
// silent switch mutes it too. The on/off choice is remembered in this browser.
export type Kind = 'open' | 'slide' | 'hover' | 'brush' | 'tap';
let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let pending: { kind: Kind; at: number } | null = null;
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
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    // paper noise: white noise with random crackles
    let burst = 0;
    for (let i = 0; i < d.length; i++) {
      if (Math.random() < 0.0015) burst = 0.5 + Math.random();
      burst *= 0.9992;
      d[i] = (Math.random() * 2 - 1) * (0.3 + burst);
    }
  }
  return ctx;
};

// one shaped burst of paper noise
const grain = (ac: AudioContext, at: number, o: { len: number; peak: number; attack: number; f0: number; f1?: number; q?: number; hp?: number }) => {
  const src = ac.createBufferSource();
  src.buffer = noise;
  const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = o.hp ?? 500;
  const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = o.q ?? 0.8;
  bp.frequency.setValueAtTime(o.f0, at);
  if (o.f1) bp.frequency.exponentialRampToValueAtTime(o.f1, at + o.len);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(o.peak, at + o.attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + o.len);
  src.connect(hp).connect(bp).connect(g).connect(ac.destination);
  src.start(at, Math.random() * 1.2, o.len + 0.05);
};

const play = (ac: AudioContext, kind: Kind) => {
  const t = ac.currentTime + 0.005;
  if (kind === 'slide') {
    grain(ac, t, { len: 0.8, peak: 0.12, attack: 0.14, f0: 900, f1: 3600 });
  } else if (kind === 'open' || kind === 'tap') {
    // lift: a quick bright crinkle, then the sheet settles with a softer, lower one
    grain(ac, t, { len: 0.16, peak: 0.13, attack: 0.006, f0: 3800, f1: 2600, q: 1.1, hp: 1200 });
    grain(ac, t + 0.11, { len: 0.32, peak: 0.08, attack: 0.03, f0: 1500, f1: 900, q: 0.7 });
  } else if (kind === 'hover') {
    grain(ac, t, { len: 0.28, peak: 0.045, attack: 0.05, f0: 2200, f1: 1600, q: 0.6 });
  } else if (kind === 'brush') {
    grain(ac, t, { len: 0.07, peak: 0.018, attack: 0.01, f0: 3000 + Math.random() * 1500, q: 1.4, hp: 1500 });
  }
};

export const paper = (kind: Kind = 'open') => {
  if (!soundOn()) return;
  const ac = audio();
  if (!ac || !noise) return;
  if (ac.state === 'running') return play(ac, kind);
  if (kind === 'hover' || kind === 'brush') return; // not worth keeping for later
  // not allowed yet: try, and keep it for the next tap (a swipe on a phone)
  pending = { kind, at: performance.now() };
  ac.resume().then(() => { if (pending && performance.now() - pending.at < 900) { play(ac, pending.kind); pending = null; } }).catch(() => {});
};

// Unlock on every gesture that browsers count (taps end on touchend / pointerup)
const unlock = () => {
  if (!soundOn()) return;
  const ac = audio();
  if (!ac) return;
  if (ac.state !== 'running') ac.resume().then(() => {
    if (pending && performance.now() - pending.at < 900) { play(ac, pending.kind); }
    pending = null;
  }).catch(() => {});
};
['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((ev) => addEventListener(ev, unlock, { capture: true, passive: true }));
(window as any).paperSound = paper;
