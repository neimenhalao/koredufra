// Lager site/js/steder.js: stedsnavn på kartet, viktigste først. Kilde: Wikidata (CC0).
// Bruk: node tools/lag-steder.mjs   (leser data/raw/steder/*.csv, spørringene står i DRIFT.md)
import { readFile, writeFile } from 'node:fs/promises';
import { project, distanceKm } from './proj.mjs';
import { fylkeVed } from '../site/js/sted.js';

const les = async (f) => (await readFile(`data/raw/steder/${f}.csv`, 'utf8')).trim().split(/\r?\n/).slice(1).map((l) => l.split(',')).filter((x) => x.length === 4);
const FORST = ['Oslo', 'Bergen', 'Trondheim', 'Tromsø', 'Stavanger', 'Kristiansand', 'Bodø', 'Ålesund', 'Alta', 'Lillehammer', 'Kirkenes', 'Narvik', 'Hammerfest', 'Førde', 'Røros', 'Mo i Rana', 'Namsos', 'Molde', 'Haugesund', 'Arendal', 'Skien', 'Hamar', 'Svolvær', 'Vadsø', 'Karasjok', 'Kautokeino', 'Geilo', 'Fredrikstad', 'Sogndalsfjøra', 'Brønnøysund', 'Steinkjer', 'Harstad', 'Voss', 'Kongsvinger', 'Florø', 'Kristiansund', 'Odda', 'Oppdal', 'Honningsvåg', 'Lakselv', 'Mosjøen', 'Fagernes', 'Otta', 'Tynset', 'Flekkefjord', 'Larvik'];
const NYTT = { 'Drammen tettsted': 'Drammen', 'Fetsund-Østersund': 'Fetsund', Vossevangen: 'Voss', Sogndalsfjøra: 'Sogndal' };
const TAK = { Sandvika: 15000, Straume: 9000 };
// små kommunesentre får kommunenavnet, som flest kjenner (Trøym → Hemsedal)
const visKommune = (s) => s.kommune && !s.by && s.pop < 2000 && !FORST.includes(s.navn) && !s.kommune.includes(' - ');
const punkt = (s) => s.match(/Point\(([\d.-]+) ([\d.-]+)\)/).slice(1).map(Number);

const m = new Map();
for (const t of ['Q515', 'Q3957', 'Q15092344', 'Q486972']) for (const [id, navn, pop, c] of await les(t)) {
  const o = m.get(id); if (!o || +pop > o.pop) m.set(id, { navn, pop: +pop, c, by: o?.by || t === 'Q515' || t === 'Q3957' });
}
for (const [id, navn, kommune, c] of await les('adm')) { const o = m.get(id); o ? Object.assign(o, { adm: true, kommune }) : m.set(id, { navn, kommune, pop: 1500, c, adm: true }); }
let l = [...m.values()].map((s) => ({ ...s, navn: NYTT[s.navn] || (visKommune(s) ? s.kommune : s.navn) })).filter((s) => !s.navn.includes('/') && !/^Q\d+$/.test(s.navn) && (s.adm || s.by || s.pop >= 600));
for (const s of l) {
  [s.lon, s.lat] = punkt(s.c); [s.x, s.y] = project(s.lon, s.lat);
  s.vekt = Math.min(s.pop, TAK[s.navn] || Infinity) * (s.by ? 3 : 1) * (s.adm ? 2.5 : 1);
}
const ute = l.filter((s) => ![[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].some(([a, b]) => fylkeVed(s.x + a, s.y + b)));
if (ute.length) console.log('Utenfor fylkesgrensene, hoppet over:', ute.map((s) => s.navn).join(', '));
l = l.filter((s) => !ute.includes(s)).sort((a, b) => b.vekt - a.vekt);
const ferdig = [];
for (const s of l) if (!ferdig.some((o) => o.navn === s.navn && distanceKm(o.lat, o.lon, s.lat, s.lon) < 25)) ferdig.push(s);
const plass = (s) => { const i = FORST.map((n) => NYTT[n] || n).indexOf(s.navn); return i < 0 || ferdig.find((o) => o.navn === s.navn) !== s ? 999 : i; };
ferdig.sort((a, b) => plass(a) - plass(b) || b.vekt - a.vekt);
const mangler = FORST.map((n) => NYTT[n] || n).filter((n) => !ferdig.some((s) => s.navn === n)); if (mangler.length) console.log('FORST mangler:', mangler.join(', '));
await writeFile('site/js/steder.js', `// Generert av tools/lag-steder.mjs. Stedsnavn og koordinater: Wikidata (CC0).\n// [navn, lengdegrad, breddegrad], viktigste først.\nexport const STEDER = ${JSON.stringify(ferdig.map((s) => [s.navn, +s.lon.toFixed(3), +s.lat.toFixed(3)])).replace(/\],\[/g, '],\n[')};\n`);
console.log(`${ferdig.length} steder`, ferdig.slice(0, 80).map((s) => s.navn).join(', '));
