import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const sites = {
  her: { bg: '#BE185D', fg: '#FFF1F5', glyph: (s) => `<circle cx="${s / 2}" cy="${s * 0.46}" r="${s * 0.17}" fill="#FDE68A"/><path d="M${s * 0.2} ${s * 0.66} q${s * 0.075} -${s * 0.06} ${s * 0.15} 0 t${s * 0.15} 0 t${s * 0.15} 0 t${s * 0.15} 0" stroke="#fff" stroke-width="${s * 0.035}" fill="none" stroke-linecap="round"/><path d="M${s * 0.25} ${s * 0.76} q${s * 0.075} -${s * 0.06} ${s * 0.15} 0 t${s * 0.15} 0 t${s * 0.15} 0" stroke="#fff" stroke-width="${s * 0.035}" fill="none" stroke-linecap="round" opacity=".7"/>` },
  trip: { bg: '#C2410C', fg: '#FFF7ED', glyph: (s) => `<path d="M${s * 0.2} ${s * 0.68} L${s * 0.5} ${s * 0.28} L${s * 0.8} ${s * 0.68} Z" fill="#fff"/><circle cx="${s * 0.5}" cy="${s * 0.5}" r="${s * 0.05}" fill="#C2410C"/><rect x="${s * 0.2}" y="${s * 0.72}" width="${s * 0.6}" height="${s * 0.05}" rx="${s * 0.025}" fill="#FDBA74"/>` }
};
const svg = (c, s, pad) => {
  const g = c.glyph(s);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><rect width="${s}" height="${s}" fill="${c.bg}"/><g transform="translate(${s * pad} ${s * pad}) scale(${1 - pad * 2})">${g}</g></svg>`;
};
for (const [k, c] of Object.entries(sites)) {
  for (const [name, size, pad] of [['icon-180.png', 180, 0.04], ['icon-192.png', 192, 0.04], ['icon-512.png', 512, 0.04], ['icon-maskable-512.png', 512, 0.14]]) {
    await sharp(Buffer.from(svg(c, size, pad))).png().toFile(join(root, 'public', k, name));
  }
}
console.log('icons done');
