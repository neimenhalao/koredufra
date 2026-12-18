// Lager site/og/<spill>.png (delingsbilder for de små spillene, 1200 × 630).
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { VIEWBOX, FYLKER } from '../site/js/norge.js';
import { SMASPILL } from './sider/flerspill.mjs';
const [vx, vy, vw, vh] = VIEWBOX, s = 560 / vh, w = vw * s, land = FYLKER.map((f) => `<path d="${f.d}"/>`).join('');
await mkdir('site/og', { recursive: true });
const bryt = (t, maks) => t.split(' ').reduce((l, o) => { if ((l.at(-1) + ' ' + o).length > maks) l.push(o); else l[l.length - 1] = `${l.at(-1)} ${o}`.trim(); return l; }, ['']);
const F = 'font-family="Segoe UI, Arial, sans-serif"';
await Promise.all(SMASPILL.map((g) => {
  const l = bryt(g.navn, 15), y = 250 - (l.length - 1) * 50;
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#0f4c5c"/><g transform="translate(${1170 - w},35) scale(${s}) translate(${-vx},${-vy})" fill="#16687c" stroke="#2b7f92" stroke-width="${1 / s}">${land}</g>
${l.map((t, i) => `<text x="80" y="${y + i * 106}" ${F} font-weight="800" font-size="96" fill="#fff">${t}</text>`).join('')}<text x="80" y="${y + l.length * 106 - 22}" ${F} font-size="38" fill="#d8eef2">${g.oppfordring}</text>
<rect x="80" y="490" width="330" height="76" rx="38" fill="#ffc23d"/><text x="245" y="541" text-anchor="middle" ${F} font-weight="800" font-size="40" fill="#3b2a00">koredufra.no</text></svg>`)).png({ palette: true, quality: 80 }).toFile(`site/og/${g.slug}.png`);
}));
