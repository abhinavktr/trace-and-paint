// Trace & Paint — kids' trace-then-colour game.
// Runs in the Capacitor Android WebView; native plugins are optional so it also runs in a plain browser.
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { LEVELS, COLORS } from './levels.js';

const native = Capacitor.isNativePlatform();
const $ = id => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- settings & progress (device-only, nothing leaves the phone) ----------
let save = { stars: [], sound: true };
try { save = { ...save, ...JSON.parse(localStorage.getItem('tracePaint') || '{}') }; } catch (e) {}
const store = () => { try { localStorage.setItem('tracePaint', JSON.stringify(save)); } catch (e) {} };

// ---------- feedback ----------
let actx = null;
function beep(f, t = 0.08, type = 'triangle') {
  if (!save.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.12, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + t);
    o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + t);
  } catch (e) {}
}
function buzz(style = ImpactStyle.Light) { if (native) Haptics.impact({ style }).catch(() => {}); }

const soundIcon = on => `<svg viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#fff"/>${on ? '<path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`;
const starSvg = on => `<svg viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.1l1.5-7L2 9.3l7-.8z" fill="${on ? '#ffd23f' : '#e3e3ee'}" stroke="${on ? '#d9a400' : '#c9c9d6'}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

// ---------- game state ----------
const pad = $('pad'), probe = $('probe');
let cur = 0, samples = [], hit = [], mode = 'trace', drawn = 0, off = 0, stroke = null, last = null, painted = false, hintRun = 0;
const progress = () => hit.filter(Boolean).length / hit.length;

export function load(i) {
  cur = i; mode = 'trace'; painted = false; drawn = 0; off = 0; stroke = null;
  const L = LEVELS[i];
  $('lvl').textContent = 'Level ' + (i + 1);
  $('name').textContent = L.n;
  $('chipIcon').innerHTML = `<path d="${L.d}" fill="${L.c}" stroke="#1a1a2e" stroke-width="22" stroke-linejoin="round"/>`;
  ['dots', 'done', 'fill', 'probe'].forEach(k => $(k).setAttribute('d', L.d));
  $('dots').style.opacity = 1; $('done').style.opacity = 0; $('fill').style.fill = 'transparent';
  $('ink').innerHTML = ''; $('ink').style.opacity = 1; $('face').style.opacity = 0;

  const len = probe.getTotalLength(), N = Math.max(90, Math.round(len / 9));
  samples = [];
  for (let k = 0; k < N; k++) { const p = probe.getPointAtLength(k / N * len); samples.push([p.x, p.y]); }
  hit = samples.map(() => false);

  const s = samples[0];
  $('start').innerHTML = `<g transform="translate(${s[0]} ${s[1]})"><circle r="20" fill="#ff4f9a"/><path d="M-8 -8L8 8M8 -8L-8 8" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`;

  const b = probe.getBBox(), sc = Math.min(1, b.width / 240);
  const fx = b.x + b.width / 2 + (L.fx || 0), fy = b.y + b.height / 2 + (L.fy || 6);
  $('face').innerHTML = `<g transform="translate(${fx} ${fy}) scale(${sc})"><circle cx="-34" cy="-10" r="15" fill="#1a1a2e"/><circle cx="34" cy="-10" r="15" fill="#1a1a2e"/><circle cx="-29" cy="-15" r="5" fill="#fff"/><circle cx="39" cy="-15" r="5" fill="#fff"/><circle cx="-56" cy="16" r="11" fill="#ff8fbf" opacity=".7"/><circle cx="56" cy="16" r="11" fill="#ff8fbf" opacity=".7"/><path d="M-16 14 Q0 32 16 14" fill="none" stroke="#1a1a2e" stroke-width="7" stroke-linecap="round"/></g>`;

  $('tray').innerHTML = `<div class="say" id="say">Trace the dots from the pink X!</div><div class="meter"><i id="bar"></i></div><button class="btn white" id="bHint" aria-label="Show me how"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffd23f"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5V14" fill="none" stroke="#1a1a2e" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.5" r="1.4" fill="#1a1a2e"/></svg></button>`;
  $('bHint').onclick = hint;
  hint();
}

function hint() {
  if (reduced()) return;
  const id = ++hintRun, dot = $('hintDot'), len = probe.getTotalLength(), t0 = performance.now(), D = 2600;
  const step = t => {
    if (id !== hintRun || mode !== 'trace') { dot.setAttribute('opacity', 0); return; }
    const k = Math.min(1, (t - t0) / D), p = probe.getPointAtLength(k * len);
    dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y); dot.setAttribute('opacity', k < 1 ? 0.85 : 0);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- tracing ----------
const toSvg = e => { const pt = pad.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(pad.getScreenCTM().inverse()); return [p.x, p.y]; };
const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; let t = l ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
function movePencil(e) { const r = $('board').getBoundingClientRect(), pc = $('pencil'); pc.style.left = (e.clientX - r.left) + 'px'; pc.style.top = (e.clientY - r.top) + 'px'; }

pad.addEventListener('pointerdown', e => {
  if (mode === 'paint') { paint(); return; }
  if (mode !== 'trace' || stroke) return;
  hintRun++;
  try { pad.setPointerCapture(e.pointerId); } catch (_) {}
  last = toSvg(e);
  stroke = document.createElementNS(NS, 'polyline');
  stroke.setAttribute('points', last.join(','));
  $('ink').appendChild(stroke);
  $('pencil').style.opacity = 1; movePencil(e); mark(last, last);
});
pad.addEventListener('pointermove', e => {
  if (!stroke) return;
  movePencil(e);
  const p = toSvg(e);
  if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 3) return;
  stroke.setAttribute('points', stroke.getAttribute('points') + ' ' + p.join(','));
  mark(last, p); last = p;
});
const up = () => { if (!stroke) return; stroke = null; $('pencil').style.opacity = 0; check(true); };
pad.addEventListener('pointerup', up);
pad.addEventListener('pointercancel', up);

// Mark path samples the finger passed near; count ink that strays far from the path.
export function mark(a, b) {
  if (mode !== 'trace') return;
  let near = Infinity, newly = 0;
  samples.forEach((s, i) => { const d = segDist(s, a, b); if (d < near) near = d; if (d < 24 && !hit[i]) { hit[i] = true; newly++; } });
  drawn++; if (near > 34) off++;
  if (newly && Math.random() < 0.35) beep(440 + progress() * 500, 0.05);
  $('bar').style.width = (progress() * 100) + '%';
  if (progress() >= 0.94) check(false);
}
function check(lifted) {
  if (mode !== 'trace') return;
  const p = progress();
  if (p >= 0.94) { mode = 'paint'; stroke = null; $('pencil').style.opacity = 0; finishTrace(); return; }
  if (lifted && p > 0.05) $('say').textContent = p > 0.6 ? 'Almost there, keep going!' : 'Nice! Follow the dots all the way round.';
}

// ---------- painting ----------
function finishTrace() {
  buzz(ImpactStyle.Medium);
  [523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, 0.15), i * 110));
  $('dots').style.opacity = 0; $('start').innerHTML = ''; $('done').style.opacity = 1; $('ink').style.opacity = 0;
  const sel = LEVELS[cur].c;
  $('tray').innerHTML = `<div class="say">Pick a colour and tap your shape!</div>` +
    COLORS.map(c => `<button class="sw${c === sel ? ' on' : ''}" data-c="${c}" style="background:${c}" aria-label="Colour"></button>`).join('') +
    `<button class="go" id="bDone" style="display:none">Done!</button>`;
  $('tray').querySelectorAll('.sw').forEach(b => b.onclick = () => {
    $('tray').querySelectorAll('.sw').forEach(x => x.classList.remove('on'));
    b.classList.add('on'); beep(700, 0.06); buzz();
    if (painted) paint();
  });
}
function paint() {
  const on = $('tray').querySelector('.sw.on'); if (!on) return;
  $('fill').style.fill = on.dataset.c; $('face').style.opacity = 1;
  beep(880, 0.1, 'sine'); buzz();
  if (!painted) { painted = true; $('bDone').style.display = ''; $('bDone').onclick = win; }
}
function win() {
  mode = 'won';
  const acc = drawn ? 1 - off / drawn : 1, st = acc > 0.9 ? 3 : acc > 0.7 ? 2 : 1;
  save.stars[cur] = Math.max(save.stars[cur] || 0, st); store();
  $('winTitle').textContent = ['Good try!', 'Great job!', 'Super star!'][st - 1];
  $('winStars').innerHTML = [0, 1, 2].map(i => starSvg(i < st)).join('');
  $('bNext').textContent = cur < LEVELS.length - 1 ? 'Next shape' : 'Play again';
  $('vWin').classList.add('show');
  buzz(ImpactStyle.Heavy); confetti();
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.2, 'square'), i * 120));
}

// ---------- menus ----------
const unlocked = i => i === 0 || (save.stars[i - 1] || 0) > 0 || (save.stars[i] || 0) > 0;
function openLevels() {
  $('grid').innerHTML = LEVELS.map((L, i) => {
    const s = save.stars[i] || 0, u = unlocked(i);
    return `<button class="tile" data-i="${i}" ${u ? '' : 'disabled'} aria-label="${L.n}"><svg viewBox="0 0 400 400"><path d="${L.d}" fill="${s ? L.c : 'none'}" stroke="${u ? '#1a1a2e' : '#9aa'}" stroke-width="14" ${s ? '' : 'stroke-dasharray="2 22" stroke-linecap="round"'} stroke-linejoin="round"/></svg>${i + 1}. ${L.n}<div class="s">${s ? '★'.repeat(s) + '☆'.repeat(3 - s) : u ? '' : 'locked'}</div></button>`;
  }).join('');
  $('grid').querySelectorAll('.tile').forEach(b => b.onclick = () => { $('vLevels').classList.remove('show'); load(+b.dataset.i); });
  $('vLevels').classList.add('show');
}
$('bLevels').onclick = openLevels;
$('bClose').onclick = () => $('vLevels').classList.remove('show');
$('bNext').onclick = () => { $('vWin').classList.remove('show'); load((cur + 1) % LEVELS.length); };
$('bRestart').onclick = () => { buzz(); load(cur); };
const drawSound = () => { $('bSound').innerHTML = soundIcon(save.sound); };
$('bSound').onclick = () => { save.sound = !save.sound; store(); drawSound(); beep(660); };

// Android back button: close a popup first, otherwise leave the app.
if (native) {
  App.addListener('backButton', () => {
    const open = document.querySelector('.veil.show');
    if (open) open.classList.remove('show'); else App.exitApp();
  });
  App.addListener('pause', () => { if (actx) actx.suspend().catch(() => {}); });
  StatusBar.setStyle({ style: Style.Light }).catch(() => {});
}

// ---------- confetti ----------
function confetti() {
  if (reduced()) return;
  const cv = $('fx'), c = cv.getContext('2d'), dpr = devicePixelRatio || 1;
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; c.scale(dpr, dpr);
  const P = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight * 0.45, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4, r: Math.random() * 6 + 4, c: COLORS[Math.random() * COLORS.length | 0], a: Math.random() * 6 }));
  let f = 0;
  const wipe = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const tick = () => {
    wipe();
    P.forEach(p => { p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.a += 0.2; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); c.restore(); });
    if (++f < 150) requestAnimationFrame(tick); else wipe();
  };
  tick();
}

// ---------- start ----------
drawSound();
let first = 0;
while (first < LEVELS.length - 1 && save.stars[first]) first++;
load(first);
if (native) SplashScreen.hide().catch(() => {});
window.__game = { load, mark, get state() { return { cur, mode, progress: progress(), samples } } };
