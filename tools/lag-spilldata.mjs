// Lager data/spill/*.json til de små spillene. Kjøres for hånd når kildene i data/raw/spill/ er hentet på nytt (se DRIFT.md).
// Kilder: SSB 06913 (folketall), Kartverket (kommuner, stedsnavn, høydedata), Wikidata (fjell, øyer), Språkrådet (innbyggjarnamn),
// Ordbøkene (dialektord) og bilder fra Tidsbilde som er falt i det fri.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { project } from './proj.mjs';
import { STEDER } from '../site/js/steder.js';
import { ORD, FOLK, OPPDIKTET, EKTE, FJELL, OYER } from '../data/spill-lister.mjs';

const RAW = 'data/raw/spill/';
const json = async (f) => JSON.parse(await readFile(f, 'utf8'));
const csv = async (f) => new Map((await readFile(RAW + f, 'utf8')).trim().split(/\r?\n/).slice(1).map((l) => l.match(/^[^,]*,([^,]*),([\d.]+),/)).filter(Boolean).map((m) => [m[1], +m[2]]));
await mkdir('data/spill', { recursive: true });
const ut = async (navn, data) => { const s = JSON.stringify(data); await writeFile(`data/spill/${navn}.json`, s); console.log(navn.padEnd(22), String((data.rader || data).length).padStart(4), 'rader', Math.round(s.length / 1024), 'kB'); };
const feil = []; const krev = (ok, m) => { if (!ok) feil.push(m); };

// ---------- kommuner ----------
const FYLKE = { '03': 'Oslo', 11: 'Rogaland', 15: 'Møre og Romsdal', 18: 'Nordland', 31: 'Østfold', 32: 'Akershus', 33: 'Buskerud', 34: 'Innlandet', 39: 'Vestfold', 40: 'Telemark', 42: 'Agder', 46: 'Vestland', 50: 'Trøndelag', 55: 'Troms', 56: 'Finnmark' };
const SAMISK = /Rosse|Deatnu|Guovdageaidnu|Kárášjohka|Unjárga|Porsáŋgu|Porsanki|Gáivuotna|Kaivuono|Omasvuo|Ráisa|Raisi|Loabák|Raarvihke|Snåase|Aarborte|Hábmer|Fuossko|Fuosko|Evenášši|Dielddanuorri|Stjørdale|Nååmesje|Raane|Álaheadju|Alattio|Romsa|Hárstták|Oslove|Bådåddjo|Divttasvuodna|Rossla|Ráissa/;
const folk = await json(RAW + 'folk.json'), fi = folk.dimension.Region.category.index;
const geo = await json(RAW + 'kommuner.geojson');
const kom = geo.features.map((f) => {
  const deler = f.properties.name.split(' - '), navn = deler.length === 1 ? deler[0] : deler.find((d) => !SAMISK.test(d)) || deler[0];
  return { nr: f.properties.id, navn, raa: f.properties.name, folk: folk.value[fi[f.properties.id]], fylke: FYLKE[f.properties.id.slice(0, 2)], g: f.geometry };
});
console.log('Tospråklige:', kom.filter((k) => k.raa !== k.navn).map((k) => `${k.raa} → ${k.navn}`).join(', '));
krev(kom.length === 357, 'antall kommuner'); krev(kom.every((k) => k.folk > 0 && k.fylke), 'folketall/fylke mangler');
const sum = kom.reduce((a, k) => a + k.folk, 0); krev(Math.abs(sum - folk.value[fi['0']]) < 50, `sum folketall ${sum}`);
const unik = kom.filter((k) => kom.filter((x) => x.navn === k.navn).length === 1).sort((a, b) => b.folk - a.folk);
await ut('flest', unik.filter((k) => k.folk >= 3000).map((k) => [k.navn, k.folk]));
await ut('fylke', unik.filter((k) => k.folk >= 2500 && k.navn !== 'Oslo').map((k) => [k.navn, k.fylke]));

// omriss: projisert, forenklet, skalert til 100 × 100
function forenkle(p, tol) {
  const behold = new Uint8Array(p.length); behold[0] = behold[p.length - 1] = 1; const st = [[0, p.length - 1]];
  while (st.length) { const [a, b] = st.pop(), [ax, ay] = p[a], [bx, by] = p[b], dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy); let m = 0, k = -1;
    for (let i = a + 1; i < b; i++) { const d = len < 1e-9 ? Math.hypot(p[i][0] - ax, p[i][1] - ay) : Math.abs(dy * p[i][0] - dx * p[i][1] + bx * ay - by * ax) / len; if (d > m) { m = d; k = i; } }
    if (m > tol) { behold[k] = 1; st.push([a, k], [k, b]); } }
  return p.filter((_, i) => behold[i]);
}
const areal = (r) => Math.abs(r.reduce((s, [x, y], i) => { const [a, b] = r[(i + 1) % r.length]; return s + x * b - a * y; }, 0) / 2);
const omriss = (g) => {
  let ringer = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).map((p) => p[0].map(([lo, la]) => project(lo, la)));
  const storst = Math.max(...ringer.map(areal)); ringer = ringer.filter((r) => areal(r) > storst * 0.004);
  const a = ringer.flat(), x0 = Math.min(...a.map((p) => p[0])), x1 = Math.max(...a.map((p) => p[0])), y0 = Math.min(...a.map((p) => p[1])), y1 = Math.max(...a.map((p) => p[1]));
  const s = 96 / Math.max(x1 - x0, y1 - y0), ox = 50 - (x0 + x1) / 2 * s, oy = 50 - (y0 + y1) / 2 * s;
  return ringer.map((r) => forenkle(r.map(([x, y]) => [x * s + ox, y * s + oy]), 0.35)).filter((r) => r.length > 3).map((r) => 'M' + r.slice(0, -1).map(([x, y]) => `${+x.toFixed(1)} ${+y.toFixed(1)}`).join('L') + 'Z').join('');
};
await ut('kommuner', unik.filter((k) => k.folk >= 6000).map((k) => [k.navn, k.fylke, omriss(k.g)]));

// ---------- fjell og øyer ----------
const fv = await csv('fjell.csv'), sjekk = new Map((await json(RAW + 'fjell-sjekk.json')).map((f) => [f.navn, f]));
for (const n of FJELL) { const s = sjekk.get(n); krev(fv.has(n), `fjell ${n}`); krev(n === 'Galdhøpiggen' || (s?.kart && s.v - s.kart < 45 && s.v - s.kart > -12), `høyde ${n}`); }
await ut('fjell', FJELL.map((n) => [n, Math.round(fv.get(n))]));
await ut('oyer', OYER.map(([n, km]) => [n, km]));

// ---------- steder ----------
await ut('steder', STEDER.slice(0, 260));

// ---------- ekte eller oppdiktet ----------
const TYPE = { Bekk: 'en bekk', Elv: 'ei elv', Myr: 'ei myr', Gard: 'en gård', Bruk: 'et gårdsbruk', Tjern: 'et tjern', Pytt: 'en pytt', Vann: 'et vann', Hei: 'ei hei', Berg: 'et berg', Fjell: 'et fjell', Topp: 'en topp', Høyde: 'en høyde', Haug: 'en haug', Ås: 'en ås', Dal: 'en dal', Skog: 'en skog', Li: 'ei li', Stup: 'et stup', Stryk: 'et stryk', Stein: 'en stein', Nes: 'et nes', 'Nes i sjø': 'et nes', Holme: 'en holme', 'Holme i sjø': 'en holme', Øy: 'ei øy', 'Øy i sjø': 'ei øy', 'Skjær i sjø': 'et skjær', 'Grunne i sjø': 'en grunne', 'Sund i sjø': 'et sund', 'Vik i sjø': 'ei vik', 'Strand i sjø': 'ei strand', 'Seter/støl': 'en seter', Utmark: 'et utmarksområde', Tettsted: 'et tettsted', Jorde: 'et jorde' };
const sj = await json(RAW + 'navnsjekk.json'), ekte = [];
for (const n of EKTE) {
  const e = sj[n]?.ex?.find(([t, k]) => TYPE[t] && k); krev(e, `ekte ${n}`); if (!e) continue;
  const k = e[1].split(' - ').find((d) => !SAMISK.test(d)) || e[1], a = sj[n].n;
  ekte.push([n, 1, a > 1 ? `${n} finnes ${a >= 40 ? 'minst 40' : a} steder i Norge, blant annet som ${TYPE[e[0]]} i ${k}.` : `${n} er ${TYPE[e[0]]} i ${k}.`]);
}
for (const n of OPPDIKTET) krev(sj[n] && !sj[n].feil && sj[n].tot === 0, `oppdiktet ${n} (${sj[n]?.tot})`);
await ut('ekte', [...ekte, ...OPPDIKTET.map((n) => [n, 0])]);

// ---------- innbyggernavn og dialektord ----------
const liste = (await readFile(RAW + 'innb.txt', 'utf8')).split('\n').map((l) => l.split(';').map((x) => x.trim()));
for (const [navn, sted] of FOLK) krev(liste.some(([n, s]) => n.split('/')[0] === navn && s === sted), `innbyggernavn ${navn}=${sted}`);
await ut('folk', FOLK);
const ordsjekk = await readFile(RAW + 'ord.txt', 'utf8');
for (const [o, r, ...f] of ORD) { krev(new RegExp(`^${o} → (?!-)`, 'm').test(ordsjekk), `ord ${o}`); krev(f.length === 2 && new Set([r, ...f]).size === 3, `svar ${o}`); }
await ut('ord', ORD);

// ---------- bilder ----------
const plan = (await json('../tidsbilde/data/schedule.json')).days.slice(0, 20).flat();
const FRITT = ['Public domain', 'CC0', 'No restrictions'];
const bilder = (await json('../tidsbilde/data/photos.json')).filter((p) => plan.includes(p.id) && FRITT.includes(p.license) && !/\d{4}/.test(p.title));
await ut('bilder', bilder.map((p) => ({ id: p.id, aar: p.year, w: p.w, h: p.h, tittel: p.title, sted: p.place, foto: p.credit, kilde: p.source })));
if (process.argv.includes('--bilder')) {
  const sharp = (await import('sharp')).default; await mkdir('site/bilder', { recursive: true });
  await Promise.all(bilder.map((p) => sharp(`../tidsbilde/data/img/${p.id}.jpg`).resize(900, 900, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 72 }).toFile(`site/bilder/${p.id}.webp`)));
}
if (feil.length) { console.error('FEIL:\n' + feil.join('\n')); process.exit(1); }
