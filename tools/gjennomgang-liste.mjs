// Lager en liste over kandidatklipp som ikke er vurdert ennå (topp N per taler), for manuell gjennomgang.
// Bruk: node tools/gjennomgang-liste.mjs [N=2]
//   → data/raw/gjennomgang.txt (én linje per klipp: id [område/kommune] transkripsjon) og data/raw/gjennomgang.json
// Etter gjennomlesing: legg til linjer «<id> ja» eller «<id> nei» i data/raw/vurdert.txt, og kjør tools/lag-klipp.mjs.
import { readFile, writeFile, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { OMRADER, NAVNEFIKS } from '../data/omrader-def.mjs';
const exists = (p) => access(p).then(() => true, () => false);
const N = Number(process.argv[2]) || 2;
const sha = (s) => createHash('sha1').update('koredufra:' + s).digest('hex');
const kand = JSON.parse(await readFile('data/raw/kandidater.json', 'utf8'));
const kom = JSON.parse(await readFile('data/kommuner.json', 'utf8'));
const vurdert = new Map();
if (await exists('data/raw/vurdert.txt')) for (const l of (await readFile('data/raw/vurdert.txt', 'utf8')).split('\n')) { const [id, v] = l.trim().split(/\s+/); if (id && !id.startsWith('#')) vurdert.set(id, v); }
const omr = new Map(OMRADER.map((o) => [o.slug, o]));
const list = [], lines = [];
for (const s of kand) {
  const k = NAVNEFIKS[s.kommune] || s.kommune;
  const info = kom[k];
  if (!info) { console.log('ukjent kommune', s.kommune); continue; }
  if (!omr.get(info.omr).grupper.includes(s.group)) continue; // kommune passer ikke med NB Tale-gruppen
  for (const c of s.clips.slice(0, N)) {
    const id = sha(`${s.speaker}@${c.start}`).slice(0, 10);
    list.push({ id, speaker: s.speaker, kommune: k, omr: info.omr, start: c.start, end: c.end, dur: c.dur, text: c.text });
    if (!vurdert.has(id)) lines.push(`${id} [${info.omr}/${k}] ${c.text}`);
  }
}
await writeFile('data/raw/gjennomgang.json', JSON.stringify(list, null, 1));
await writeFile('data/raw/gjennomgang.txt', lines.join('\n') + '\n');
console.log(`${list.length} kandidater (topp ${N} per taler), ${lines.length} ikke vurdert ennå → data/raw/gjennomgang.txt`);
