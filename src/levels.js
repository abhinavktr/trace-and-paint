// Shapes live in a 400×400 box, listed easy → hard. Add a level by adding a closed SVG path.
// fx / fy nudge the smiley face away from the shape's centre; fs scales it; p = pack number.
const poly = (f, n = 140) => {
  let d = '';
  for (let i = 0; i < n; i++) { const [x, y] = f(i / n * Math.PI * 2); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
  return d + 'Z';
};
// Star / sun outline: `pts` points alternating between outer and inner radius.
const star = (pts = 5, outer = 155, inner = 68, cy = 215) => {
  let d = '';
  for (let i = 0; i < pts * 2; i++) {
    const a = -Math.PI / 2 + i * Math.PI / pts, r = i % 2 ? inner : outer;
    d += (i ? 'L' : 'M') + (200 + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1);
  }
  return d + 'Z';
};

export const LEVELS = [
  { n: 'Circle', c: '#ffd23f', d: 'M200 80 A120 120 0 1 1 199.9 80 Z' },
  { n: 'Heart', c: '#ff4f9a', d: 'M200 340 C 60 250 40 150 110 110 C 160 85 195 120 200 150 C 205 120 240 85 290 110 C 360 150 340 250 200 340 Z', fy: 10 },
  { n: 'Triangle', c: '#7bd88f', d: 'M200 85 L335 320 L65 320 Z', fy: 45 },
  { n: 'Balloon', c: '#ff4757', d: 'M200 330 C 80 280 75 65 200 65 C 325 65 320 280 200 330 Z', fy: -5 },
  { n: 'Diamond', c: '#6ec3ff', d: 'M200 65 L325 200 L200 335 L75 200 Z' },
  { n: 'House', c: '#ff9f43', d: 'M95 330 L95 190 L200 95 L305 190 L305 330 Z', fy: 40 },
  { n: 'Apple', c: '#ff4757', d: 'M200 135 C 240 100 335 110 335 210 C 335 300 262 345 200 312 C 138 345 65 300 65 210 C 65 110 160 100 200 135 Z' },
  { n: 'Cloud', c: '#6ec3ff', d: 'M115 285 A58 58 0 0 1 108 170 A72 72 0 0 1 222 122 A68 68 0 0 1 312 172 A56 56 0 0 1 300 285 Z', fy: 20 },
  { n: 'Star', c: '#ffd23f', d: star(), fy: 25 },
  { n: 'Fish', c: '#ff9f43', d: 'M70 200 C 120 115 245 115 285 200 L345 148 L332 200 L345 252 L285 200 C 245 285 120 285 70 200 Z', fx: -40, fy: 0 },
  { n: 'Moon', c: '#ffd23f', d: 'M235 75 A130 130 0 1 0 330 285 A105 105 0 1 1 235 75 Z', fx: -55, fy: 10 },
  { n: 'Flower', c: '#c77dff', d: poly(t => { const r = 105 + 38 * Math.cos(6 * t); return [200 + r * Math.cos(t - Math.PI / 2), 205 + r * Math.sin(t - Math.PI / 2)]; }) },
  // ---- Pack 2: More fun ----
  { n: 'Square', c: '#7bd88f', d: 'M95 95 L305 95 L305 305 L95 305 Z', p: 2 },
  { n: 'Egg', c: '#ffd23f', d: 'M200 65 C 290 65 322 225 302 280 C 282 332 242 345 200 345 C 158 345 118 332 98 280 C 78 225 110 65 200 65 Z', fy: 30, p: 2 },
  { n: 'Raindrop', c: '#6ec3ff', d: 'M200 55 C 232 130 310 195 310 250 A110 110 0 0 1 90 250 C 90 195 168 130 200 55 Z', fy: 45, p: 2 },
  { n: 'Leaf', c: '#7bd88f', d: 'M75 325 C 75 160 200 80 335 70 C 325 205 240 325 75 325 Z', fs: 0.75, p: 2 },
  { n: 'Sun', c: '#ffd23f', d: star(12, 158, 118, 200), fs: 0.85, p: 2 },
  { n: 'Ice cream', c: '#ff4f9a', d: 'M95 195 A105 105 0 0 1 305 195 Q296 222 270 210 L200 355 L130 210 Q104 222 95 195 Z', fy: -60, fs: 0.8, p: 2 },
  { n: 'Crown', c: '#ffd23f', d: 'M75 305 L75 135 L140 210 L200 100 L260 210 L325 135 L325 305 Z', fy: 45, p: 2 },
  { n: 'Mushroom', c: '#ff4757', d: 'M65 225 C 65 95 335 95 335 225 L250 225 L250 320 C 250 345 150 345 150 320 L150 225 Z', fy: -65, fs: 0.8, p: 2 },
  { n: 'Tree', c: '#7bd88f', d: 'M200 45 L292 165 L250 165 L325 270 L225 270 L225 350 L175 350 L175 270 L75 270 L150 165 L108 165 Z', fy: 15, fs: 0.7, p: 2 },
  { n: 'Rocket', c: '#6ec3ff', d: 'M200 45 C 262 100 268 200 256 262 L305 325 L250 312 L232 345 L168 345 L150 312 L95 325 L144 262 C 132 200 138 100 200 45 Z', fy: -25, fs: 0.6, p: 2 },
  { n: 'Butterfly', c: '#c77dff', d: poly(t => { const r = 52 + 125 * Math.pow(Math.abs(Math.sin(2 * t)), 0.8); return [200 + r * Math.cos(t), 205 + r * Math.sin(t) * 0.85]; }, 160), fs: 0.7, p: 2 },
  { n: 'Kitty', c: '#ff9f43', d: 'M100 330 C 58 282 68 200 94 168 L88 68 L165 124 C 186 118 214 118 235 124 L312 68 L306 168 C 332 200 342 282 300 330 C 258 362 142 362 100 330 Z', fy: 25, p: 2 },
];

export const PACKS = [{ n: 'First shapes', from: 0 }, { n: 'More fun', from: 12 }];

export const COLORS = ['#ff4f9a', '#ff4757', '#ff9f43', '#ffd23f', '#7bd88f', '#6ec3ff', '#c77dff', '#8d6e63'];
