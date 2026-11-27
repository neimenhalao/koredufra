// Lager site/og.png og site/og-test.png (forhåndsvisningsbilder ved deling, 1200×630) med et forenklet Norgeskart.
import sharp from 'sharp';
import { VIEWBOX, FYLKER } from '../site/js/norge.js';
import { readFile } from 'node:fs/promises';
const kom = JSON.parse(await readFile('data/kommuner.json', 'utf8'));
import { project } from './proj.mjs';
const [vx, vy, vw, vh] = VIEWBOX, h = 560, s = h / vh, w = vw * s;
const land = FYLKER.map((f) => `<path d="${f.d}"/>`).join('');
const dots = Object.values(kom).map((k) => { const [x, y] = project(k.lon, k.lat); return `<circle cx="${x}" cy="${y}" r="${7 / s}"/>`; }).join('');
const bars = [40, 90, 60, 120, 80, 140, 70, 100, 50, 110, 65, 30].map((b, i) => `<rect x="${80 + i * 26}" y="${470 - b / 2}" width="14" height="${b}" rx="7"/>`).join('');
const lag = (l1, l2, l3, size = 96) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#0f4c5c"/>
<g transform="translate(${1170 - w},35) scale(${s}) translate(${-vx},${-vy})"><g fill="#16687c" stroke="#5fb6c8" stroke-width="${1.2 / s}">${land}</g><g fill="#ffc23d">${dots}</g></g>
<text x="80" y="200" font-family="Segoe UI, Arial, sans-serif" font-weight="800" font-size="${size}" fill="#ffffff">${l1}</text>
<text x="80" y="275" font-family="Segoe UI, Arial, sans-serif" font-size="40" fill="#d8eef2">${l2}</text>
<text x="80" y="330" font-family="Segoe UI, Arial, sans-serif" font-size="40" fill="#d8eef2">${l3}</text>
<g fill="#ffc23d">${bars}</g>
</svg>`;
await sharp(Buffer.from(lag('Kor e du frå?', 'Hør fem ekte nordmenn hver dag.', 'Gjett hvor i landet de kommer fra.'))).png().toFile('site/og.png');
await sharp(Buffer.from(lag('Dialekttesten', 'Hvor kommer du fra? 18 spørsmål', 'om hvordan du snakker.'))).png().toFile('site/og-test.png');
console.log('site/og.png, site/og-test.png');
