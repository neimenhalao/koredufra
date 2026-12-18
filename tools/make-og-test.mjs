// Lager delingsbildene til dialekttesten (1200×630): site/og-test.png og site/og/test/<område>.png. Bruk: node tools/make-og-test.mjs
// Kjøres lokalt og legges i git, for bygget på GitHub installerer ikke sharp.
import sharp from 'sharp';
import { mkdir, readFile, stat } from 'node:fs/promises';
import { VIEWBOX, FYLKER } from '../site/js/norge.js';
import { OMRADER } from '../data/omrader-def.mjs';
import { SPORSMAL } from '../data/test.mjs';
import { project } from './proj.mjs';

const klipp = JSON.parse(await readFile('data/klipp.json', 'utf8'));
const steder = new Map(klipp.map((k) => [k.kommune, { omr: k.omr, xy: project(k.lon, k.lat) }]));
const [vx, vy, vw, vh] = VIEWBOX, h = 570, s = h / vh, w = vw * s;
const land = FYLKER.map((f) => `<path d="${f.d}"/>`).join('');
const esc = (t) => t.replace(/&/g, '&amp;');
const FONT = 'font-family="Segoe UI, Arial, sans-serif"';

// del et langt navn på to linjer ved et mellomrom
function linjer(navn, maks = 15) {
  if (navn.length <= maks) return [navn];
  const ord = navn.split(' '), ut = [''];
  for (const o of ord) { if (ut.at(-1) && (ut.at(-1) + ' ' + o).length > maks) ut.push(o); else ut[ut.length - 1] = (ut.at(-1) + ' ' + o).trim(); }
  return ut;
}

function bilde(slug, over, tittel, under) {
  const prikk = (valgt) => [...steder.values()].filter((p) => !slug || (p.omr === slug) === valgt).map(({ xy: [x, y] }) => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(valgt ? (slug ? 13 : 7) : 4) / s}"/>`).join('');
  const l = linjer(tittel), str = l.length > 2 ? 74 : Math.min(104, Math.floor(640 / (Math.max(...l.map((x) => x.length)) * 0.56)));
  const y0 = 300 - ((l.length - 1) * str * 1.05) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#0f4c5c"/>
<g transform="translate(${1185 - w},30) scale(${s}) translate(${-vx},${-vy})"><g fill="#16687c" stroke="#5fb6c8" stroke-width="${1.2 / s}">${land}</g>${slug ? `<g fill="#5fb6c8">${prikk(false)}</g>` : ''}<g fill="#ffc23d"${slug ? ` stroke="#0f4c5c" stroke-width="${3 / s}"` : ''}>${prikk(true)}</g></g>
<text x="70" y="${y0 - str - 20}" ${FONT} font-size="38" fill="#d8eef2">${over}</text>
${l.map((t, i) => `<text x="70" y="${y0 + i * str * 1.05}" ${FONT} font-weight="800" font-size="${str}" fill="${slug ? '#ffc23d' : '#ffffff'}">${esc(t)}</text>`).join('')}
<text x="70" y="${y0 + (l.length - 1) * str * 1.05 + 75}" ${FONT} font-size="42" font-weight="600" fill="#ffffff">${under}</text>
<text x="70" y="572" ${FONT} font-size="32" font-weight="700" fill="#d8eef2">koredufra.no</text>
</svg>`;
}
const lagre = async (svg, fil) => { await sharp(Buffer.from(svg)).png({ palette: true, colours: 64, compressionLevel: 9, effort: 10 }).toFile(fil); return (await stat(fil)).size; };

await mkdir('site/og/test', { recursive: true });
let sum = await lagre(bilde(null, 'Hvor kommer du fra?', 'Dialekttesten', `${SPORSMAL.length} spørsmål om hvordan du snakker`), 'site/og-test.png');
for (const o of OMRADER) sum += await lagre(bilde(o.slug, 'Dialekttesten tror jeg kommer fra', o.navn, 'Hva tror den om deg?'), `site/og/test/${o.slug}.png`);
console.log(`${OMRADER.length + 1} bilder, ${Math.round(sum / 1024)} KB til sammen`);
