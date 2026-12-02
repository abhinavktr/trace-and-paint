// Renders the source artwork in assets/ that `npm run icons` turns into Android launcher icons and splash screens.
import sharp from 'sharp';
const heart='M200 340 C 60 250 40 150 110 110 C 160 85 195 120 200 150 C 205 120 240 85 290 110 C 360 150 340 250 200 340 Z';
// Foreground art kept inside the adaptive-icon safe zone (centre 66%).
const fg=(scale)=>`<g transform="translate(512 512) scale(${scale}) translate(-200 -215)">
  <path d="${heart}" fill="#ff4f9a" stroke="#1a1a2e" stroke-width="16" stroke-linejoin="round"/>
  <circle cx="165" cy="200" r="15" fill="#1a1a2e"/><circle cx="235" cy="200" r="15" fill="#1a1a2e"/>
  <circle cx="170" cy="195" r="5" fill="#fff"/><circle cx="240" cy="195" r="5" fill="#fff"/>
  <path d="M182 228 Q200 248 218 228" fill="none" stroke="#1a1a2e" stroke-width="8" stroke-linecap="round"/>
  <g transform="translate(300 250) rotate(35)"><rect x="-16" y="-78" width="32" height="80" rx="5" fill="#ffd23f" stroke="#1a1a2e" stroke-width="7"/>
  <rect x="-16" y="-78" width="32" height="18" rx="5" fill="#ff8fbf" stroke="#1a1a2e" stroke-width="7"/>
  <path d="M-16 2 L0 34 L16 2 Z" fill="#ffe2b8" stroke="#1a1a2e" stroke-width="7" stroke-linejoin="round"/></g>
  <path d="M60 330 Q120 360 170 345" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="1 22" stroke-linecap="round"/></g>`;
const bg=`<defs><radialGradient id="g" cx=".3" cy=".2" r=".9"><stop offset="0" stop-color="#9ad6ff"/><stop offset=".7" stop-color="#6ec3ff"/></radialGradient></defs><rect width="1024" height="1024" fill="url(#g)"/>`;
const svg=(body,w=1024,h=1024)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`);
await sharp(svg(bg+fg(2.2))).png().toFile('assets/icon-only.png');
await sharp(svg(fg(1.55))).png().toFile('assets/icon-foreground.png');
await sharp(svg(bg)).png().toFile('assets/icon-background.png');
await sharp(svg(bg+fg(1.15))).resize(2732,2732,{fit:'contain',background:'#6ec3ff'}).flatten({background:'#6ec3ff'}).png().toFile('assets/splash.png');
// Play Store listing icon: 512×512, no transparency
await sharp(svg(bg+fg(2.2))).resize(512,512).flatten({background:'#6ec3ff'}).png().toFile('assets/play-store-icon-512.png');
console.log('icons rendered');
