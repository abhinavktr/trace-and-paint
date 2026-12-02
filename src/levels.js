// Shapes live in a 400×400 box, listed easy → hard. Add a level by adding a closed SVG path.
// fx / fy nudge the smiley face away from the shape's centre.
const poly = (f, n = 140) => {
  let d = '';
  for (let i = 0; i < n; i++) { const [x, y] = f(i / n * Math.PI * 2); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
  return d + 'Z';
};
const star = () => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 68 : 155;
    d += (i ? 'L' : 'M') + (200 + r * Math.cos(a)).toFixed(1) + ' ' + (215 + r * Math.sin(a)).toFixed(1);
  }
  return d + 'Z';
};

export const LEVELS = [
  { n: 'Circle', c: '#ffd23f', d: 'M200 80 A120 120 0 1 1 199.9 80 Z' },
  { n: 'Heart', c: '#ff4f9a', d: 'M200 340 C 60 250 40 150 110 110 C 160 85 195 120 200 150 C 205 120 240 85 290 110 C 360 150 340 250 200 340 Z', fy: 10 },
  { n: 'Triangle', c: '#7bd88f', d: 'M200 85 L335 320 L65 320 Z', fy: 45 },
  { n: 'Balloon', c: '#ff6b5b', d: 'M200 310 C 105 265 105 85 200 85 C 295 85 295 265 200 310 Z' },
  { n: 'Diamond', c: '#6ec3ff', d: 'M200 65 L325 200 L200 335 L75 200 Z' },
  { n: 'House', c: '#ff9f43', d: 'M95 330 L95 190 L200 95 L305 190 L305 330 Z', fy: 40 },
  { n: 'Apple', c: '#ff4757', d: 'M200 135 C 240 100 335 110 335 210 C 335 300 262 345 200 312 C 138 345 65 300 65 210 C 65 110 160 100 200 135 Z' },
  { n: 'Cloud', c: '#a8e0ff', d: 'M115 285 A58 58 0 0 1 108 170 A72 72 0 0 1 222 122 A68 68 0 0 1 312 172 A56 56 0 0 1 300 285 Z', fy: 20 },
  { n: 'Star', c: '#ffd23f', d: star(), fy: 25 },
  { n: 'Fish', c: '#ff9f43', d: 'M70 200 C 120 115 245 115 285 200 L345 148 L332 200 L345 252 L285 200 C 245 285 120 285 70 200 Z', fx: -40, fy: 0 },
  { n: 'Moon', c: '#ffe066', d: 'M235 75 A130 130 0 1 0 330 285 A105 105 0 1 1 235 75 Z', fx: -55, fy: 10 },
  { n: 'Flower', c: '#c77dff', d: poly(t => { const r = 105 + 38 * Math.cos(6 * t); return [200 + r * Math.cos(t - Math.PI / 2), 205 + r * Math.sin(t - Math.PI / 2)]; }) },
];

export const COLORS = ['#ff4f9a', '#ff4757', '#ff9f43', '#ffd23f', '#7bd88f', '#6ec3ff', '#c77dff', '#8d6e63'];
