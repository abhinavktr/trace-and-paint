// Builds src/ → www/ (what Capacitor copies into the Android app).
import { build } from 'esbuild';
import { mkdirSync, copyFileSync } from 'node:fs';

mkdirSync('www/fonts', { recursive: true });
copyFileSync('src/index.html', 'www/index.html');
for (const w of ['700', '800']) {
  copyFileSync(`node_modules/@fontsource/baloo-2/files/baloo-2-latin-${w}-normal.woff2`, `www/fonts/baloo-2-${w}.woff2`);
}
await build({ entryPoints: ['src/game.js'], bundle: true, minify: true, format: 'iife', target: 'chrome90', outfile: 'www/game.js' });
console.log('Built www/');
