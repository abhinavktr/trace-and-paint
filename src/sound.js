// All sounds are synthesised with Web Audio — no audio files, works offline, tiny app size.
// Modes: 'all' (effects + music), 'sfx' (effects only), 'off'.
let ctx = null, master, sfx, music, noiseBuf, mode = 'all', scrib = null, musicTimer = null, nextNoteAt = 0, step = 0;

function init() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return true; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.connect(ctx.destination);
    sfx = ctx.createGain(); sfx.connect(master);
    music = ctx.createGain(); music.gain.value = 0.32; music.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyMode();
    return true;
  } catch (e) { return false; }
}
function applyMode() {
  if (!ctx) return;
  sfx.gain.value = mode === 'off' ? 0 : 1;
  if (mode === 'all') startMusic(); else stopMusic();
}
export function setMode(m) { mode = m; if (m !== 'off') init(); applyMode(); }
export const getMode = () => mode;
export function suspend() { if (ctx) ctx.suspend().catch(() => {}); }
export function resume() { if (ctx && mode !== 'off') ctx.resume().catch(() => {}); }
// Call from the first user tap: browsers only start audio after a gesture.
export function unlock() { if (mode !== 'off') init(); }

const on = () => mode !== 'off' && init();
const now = () => ctx.currentTime;

// A soft bell: sine + quiet octave partial with a quick attack and long fade.
function bell(freq, t = now(), dur = 0.6, vol = 0.18, dest = sfx) {
  [[1, 1], [2, 0.25], [3, 0.08]].forEach(([m, v]) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq * m;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * v, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(dest); o.start(t); o.stop(t + dur + 0.05);
  });
}
function noise(t, dur, { type = 'bandpass', f = 1500, q = 1, vol = 0.2, f2 } = {}) {
  const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl).connect(g).connect(sfx); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
}
function sweep(f1, f2, dur, type = 'sine', vol = 0.15, t = now()) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(sfx); o.start(t); o.stop(t + dur + 0.05);
}

// Pentatonic scale: every note sounds nice next to every other one.
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1568, 1760];

// ---------- pencil scribble (continuous while the finger moves) ----------
export function scribbleStart() {
  if (!on() || scrib) return;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.8; g.gain.value = 0;
  s.connect(f).connect(g).connect(sfx); s.start();
  scrib = { s, f, g };
}
export function scribbleSpeed(px) { // px = distance moved since last event
  if (!scrib) return;
  const t = now(), v = Math.min(0.09, px / 300);
  scrib.g.gain.cancelScheduledValues(t); scrib.g.gain.setTargetAtTime(v, t, 0.02); scrib.g.gain.setTargetAtTime(0, t + 0.06, 0.05);
  scrib.f.frequency.setTargetAtTime(1800 + Math.random() * 1400, t, 0.03);
}
export function scribbleStop() {
  if (!scrib) return;
  const { s, g } = scrib; scrib = null;
  g.gain.setTargetAtTime(0, now(), 0.03); s.stop(now() + 0.2);
}

// ---------- effects ----------
export function progressNote(i) { if (on()) bell(PENTA[Math.min(i, PENTA.length - 1)], now(), 0.5, 0.14); }
export function stray() { if (on()) { sweep(320, 180, 0.22, 'triangle', 0.08); } }
export function tap() { if (on()) noise(now(), 0.04, { f: 3000, q: 4, vol: 0.25 }); }
export function pop() { if (on()) { sweep(900, 260, 0.12, 'sine', 0.22); } }
export function traced() { if (!on()) return; const t = now(); [0, 2, 4, 5].forEach((n, i) => bell(PENTA[n], t + i * 0.09, 0.7, 0.16)); }
export function splash() {
  if (!on()) return; const t = now();
  noise(t, 0.35, { type: 'lowpass', f: 3000, f2: 300, vol: 0.25 });
  sweep(200, 700, 0.18, 'sine', 0.12, t);
  [5, 7].forEach((n, i) => bell(PENTA[n], t + 0.08 + i * 0.07, 0.6, 0.12));
}
export function fanfare() {
  if (!on()) return; const t = now();
  [0, 2, 3, 5].forEach((n, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), tt = t + i * 0.13;
    o.type = 'square'; o.frequency.value = PENTA[n] / 2;
    g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(0.07, tt + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, tt + (i === 3 ? 0.9 : 0.15));
    o.connect(g).connect(sfx); o.start(tt); o.stop(tt + 1);
  });
  [5, 7, 9].forEach(n => bell(PENTA[n], t + 0.52, 1.4, 0.1));
  for (let i = 0; i < 70; i++) noise(t + 0.4 + Math.random() * 1.4, 0.03 + Math.random() * 0.04, { f: 1200 + Math.random() * 2500, q: 2, vol: 0.12 * Math.random() + 0.03 });
}
export function star(i) { if (on()) bell(PENTA[4 + i * 2], now(), 0.8, 0.18); }
export function whoosh() { if (on()) noise(now(), 0.35, { f: 400, f2: 3000, q: 1.5, vol: 0.18 }); }

// ---------- background music: a gentle original music-box loop ----------
// Notes as scale degrees of PENTA (-1 = rest), eighth notes at ~96 bpm.
const TUNE = [0, 2, 4, 2, 5, 4, 2, -1, 0, 2, 4, 5, 7, 5, 4, -1, 4, 5, 7, 5, 4, 2, 0, -1, 2, 4, 2, 1, 0, -1, -1, -1];
const BASS = [130.81, 130.81, 174.61, 196];
function startMusic() {
  if (musicTimer || !ctx) return;
  nextNoteAt = now() + 0.1;
  musicTimer = setInterval(() => {
    while (nextNoteAt < now() + 0.3) {
      const n = TUNE[step % TUNE.length];
      if (n >= 0) bell(PENTA[n], nextNoteAt, 0.9, 0.09, music);
      if (step % 8 === 0) bell(BASS[(step / 8 | 0) % BASS.length], nextNoteAt, 1.6, 0.07, music);
      nextNoteAt += 0.31; step++;
    }
  }, 100);
}
function stopMusic() { clearInterval(musicTimer); musicTimer = null; }
