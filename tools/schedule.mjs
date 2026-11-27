// Fordeler ubrukte klipp på nye dager i data/schedule.json. Eksisterende dager endres aldri.
// Velger også ett fast lydeksempel per dialektområde (data/eksempler.json) som aldri brukes i spillet.
// Regler per dag: 5 klipp, fem ulike områder, maks 2 fra samme landsdel, ulike talere,
// helst ingen taler som var med de to siste dagene. Hvert område brukes i takt med hvor
// mange klipp det har, så både vanlige og sjeldne områder er spredt over hele perioden. Lettere områder først, vanskeligere til slutt.
// Bruk: node tools/schedule.mjs [maks antall nye dager]
import { readFile, writeFile, access } from 'node:fs/promises';
import { OMRADER } from '../data/omrader-def.mjs';

const exists = (p) => access(p).then(() => true, () => false);
const klipp = JSON.parse(await readFile('data/klipp.json', 'utf8'));
const sched = (await exists('data/schedule.json')) ? JSON.parse(await readFile('data/schedule.json', 'utf8')) : { days: [] };
const eksempler = (await exists('data/eksempler.json')) ? JSON.parse(await readFile('data/eksempler.json', 'utf8')) : {};
const PER = 5;
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const omr = new Map(OMRADER.map((o) => [o.slug, o]));

// lydeksempel per område: et klipp på 7–11 sekunder, helst fra en taler med flere klipp
for (const o of OMRADER) {
  if (eksempler[o.slug]) continue;
  const used = new Set(sched.days.flat());
  const c = klipp.filter((k) => k.omr === o.slug && !used.has(k.id)).sort((a, b) => Math.abs(a.sek - 9) - Math.abs(b.sek - 9) || hash(a.id) - hash(b.id));
  if (c.length) eksempler[o.slug] = c[0].id;
}
await writeFile('data/eksempler.json', JSON.stringify(eksempler, null, 1));

const used = new Set([...sched.days.flat(), ...Object.values(eksempler)]);
let pool = klipp.filter((k) => !used.has(k.id));
const byId = new Map(klipp.map((k) => [k.id, k]));
const maxNew = Number(process.argv[2]) || Infinity;
const total = new Map(); for (const k of klipp) if (!Object.values(eksempler).includes(k.id)) total.set(k.omr, (total.get(k.omr) || 0) + 1);
const totalAll = [...total.values()].reduce((a, b) => a + b, 0);
let added = 0;
while (added < maxNew) {
  const recent = new Set(sched.days.slice(-2).flat().map((id) => byId.get(id)?.taler));
  const left = new Map(); for (const k of pool) left.set(k.omr, (left.get(k.omr) || 0) + 1);
  if (left.size < PER) break;
  const n = sched.days.length + 1;
  // rettferdig fordeling: hvert område brukes i takt med hvor mange klipp det har totalt
  // (størst «underskudd» først), så de samme områdene ikke kommer hver dag
  const usedN = new Map(); for (const id of sched.days.flat()) { const k = byId.get(id); if (k) usedN.set(k.omr, (usedN.get(k.omr) || 0) + 1); }
  const deficit = (a) => (n * PER * total.get(a)) / totalAll - (usedN.get(a) || 0) + (hash(a + n) % 100) / 400;
  const areas = [...left.keys()].sort((a, b) => deficit(b) - deficit(a));
  const day = [];
  for (const strict of [2, 1, 0]) {
    for (const a of areas) {
      if (day.length >= PER) break;
      if (day.some((k) => k.omr === a)) continue;
      const land = omr.get(a).land;
      if (strict >= 1 && day.filter((k) => omr.get(k.omr).land === land).length >= 2) continue;
      const cands = pool.filter((k) => k.omr === a && !day.some((d) => d.taler === k.taler) && (strict < 2 || !recent.has(k.taler)))
        .sort((x, y) => hash(x.id + n) - hash(y.id + n));
      if (cands.length) day.push(cands[0]);
    }
    if (day.length >= PER) break;
  }
  if (day.length < PER) break;
  day.sort((a, b) => (omr.get(a.omr).vansk - omr.get(b.omr).vansk) || hash(a.id) - hash(b.id));
  sched.days.push(day.map((k) => k.id));
  pool = pool.filter((k) => !day.includes(k));
  added++;
}
await writeFile('data/schedule.json', JSON.stringify(sched, null, 1));
console.log(`schedule.json: ${sched.days.length} dager (${added} nye), ${pool.length} klipp til overs, ${Object.keys(eksempler).length} lydeksempler`);
