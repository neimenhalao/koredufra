// Simulering for dialekttesten. Bruk: node tools/test-sim.mjs [sti til en annen test.mjs for å sammenligne]
// 1) Typiske talere skal få riktig område øverst.
// 2) Tilfeldige talere: 400 per område, der hvert svar trekkes etter vektene i testen og 12 % av svarene er tilfeldige.
//    Det måler hvor godt spørsmålene skiller områdene fra hverandre, ikke om vektene er riktige.
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { OMRADER } from '../data/omrader-def.mjs';
import { scores } from '../site/js/test-regn.js';
const { SPORSMAL: SP } = await import(pathToFileURL(path.resolve(process.argv[2] || 'data/test.mjs')).href);
const SL = OMRADER.map((o) => o.slug);
const har = (id) => SP.some((q) => q.id === id);
let feil = 0;

function run(navn, fasit, ans) {
  const svar = SP.map((q) => {
    const t = ans[q.id]; if (t == null) return null;
    const v = q.valg.findIndex((x) => x.t.includes(t));
    if (v < 0) throw new Error(`${navn}: fant ikke ${t} i ${q.id}`);
    return v;
  });
  const r = scores(SP, svar, SL), ok = r[0].s === fasit;
  if (!ok) feil++;
  console.log(ok ? 'ok  ' : 'FEIL', navn.padEnd(14), r.slice(0, 4).map(({ s, p }) => `${s} ${Math.round(p * 100)}`).join(', '));
}
const felles = { skarre: 'Nei', blote: 'Nei', dl: '«alle»', stein: '«stein»', presens: '«… kjøper', dativ: 'Nei', korg: '«elg»', tonelag: 'Nei', baot: 'Nei' };
const ost = { ...felles, tjukkl: 'Ja', palatal: 'Rett', vi: '«vi»', tone: 'lavt', flertall: '«båter»', kommer: 'med r', sola: '«sola»', flaske: '«ei flaske»' };
const nord = { ...felles, tjukkl: 'Nei', palatal: 'mannj', de: '«dæm»', vi: '«vi»', tone: 'høyt', flertall: '«båta»', bestemt: '«båtan»', kommer: '«kjæm»', sola: '«sola»' };
const vest = { ...felles, jeg: '«eg»', ikke: '«ikkje»', tjukkl: 'Nei', palatal: 'Rett', de: '«dei»', vi: '«me»', tone: 'høyt' };
run('Bergen', 'bergen', { ...vest, infinitiv: 'kastæ', vi: '«vi»', skarre: 'Ja', flertall: '«båtar»', bestemt: '«båtene»', kommer: '«kommar»', sola: '«solen»', flaske: '«ei flaske»' });
run('Bergen, ung', 'bergen', { ...vest, infinitiv: 'begge på -e', vi: '«vi»', de: '«de», som', skarre: 'Ja', flertall: '«båter»', bestemt: '«båtene»', kommer: 'med r', sola: '«solen»', flaske: '«ei flaske»' });
run('Stavanger', 'stavanger-jaeren', { ...vest, infinitiv: 'begge på -a', skarre: 'Ja', blote: 'Ja', flertall: '«båtar»', bestemt: '«båtane»', kommer: 'uten r', sola: '«sola»', flaske: '«ei flaska»' });
run('Stavanger, ung', 'stavanger-jaeren', { ...vest, infinitiv: 'begge på -e', skarre: 'Ja', flertall: '«båtar»', bestemt: '«båtane»', kommer: 'uten r', sola: '«sola»', flaske: '«ei flaska»' });
run('Sunnmøre', 'sunnmore', { ...vest, jeg: '«i»', infinitiv: 'begge på -e', palatal: 'mannj', vi: '«vi»', flertall: har('bestemt') ? '«båta»' : '«båter»', dativ: 'Ja', kommer: '«kjæme»', sola: '«sola»', flaske: '«ei flaske»' });
run('Kristiansand', 'sorlandet', { ...felles, jeg: '«e»', ikke: '«ikke»', infinitiv: 'begge på -e', tjukkl: 'Nei', palatal: 'Rett', de: '«dei»', vi: '«vi»', skarre: 'Ja', blote: 'Ja', tone: 'høyt', flertall: '«båter»', bestemt: '«båtane»', kommer: 'med r', sola: '«sola»', flaske: '«ei flaske»' });
run('Oslo', 'oslo', { ...ost, jeg: '«jæ»', ikke: '«ikke»', infinitiv: 'begge på -e', de: '«dom»', bestemt: '«båta»' });
run('Oslo vest', 'oslo', { ...ost, jeg: '«jeg», som', ikke: '«ikke»', infinitiv: 'begge på -e', tjukkl: 'Nei', de: '«de», som', bestemt: '«båtene»', sola: '«solen»' });
run('Romerike', 'akershus', { ...ost, jeg: '«je»', ikke: '«ikke»', infinitiv: 'men «å lesa»', de: '«dom»', bestemt: '«båta»', korg: 'kørj' });
run('Hamar', 'innlandet', { ...ost, jeg: '«je»', ikke: '«ikke»', infinitiv: 'men «å lesa»', palatal: 'glidelyd', de: '«dom»', dl: 'æille', korg: 'kørj', bestemt: '«båta»', kommer: '«kjæm»' });
run('Sarpsborg', 'ostfold', { ...ost, jeg: '«jæ»', ikke: '«ente»', infinitiv: 'begge på -e', de: '«dom»', stein: '«sten»', flertall: '«båtær»', bestemt: '«båtane»' });
run('Sarpsborg, ung', 'ostfold', { ...ost, jeg: '«jæ»', ikke: '«ikke»', infinitiv: 'begge på -e', de: '«dom»', stein: '«sten»', bestemt: '«båtane»' });
run('Tønsberg', 'vestfold-telemark', { ...ost, jeg: '«jæ»', ikke: '«ikke»', infinitiv: 'begge på -e', de: '«dæm»', flertall: '«båtær»', bestemt: '«båtane»' });
run('Trondheim', 'trondheim', { ...ost, jeg: '«æ»', ikke: '«itj»', infinitiv: 'uten ending', palatal: 'mannj', de: '«dæm»', stein: '«sten»', flertall: har('bestemt') ? '«båta»' : '«båter»', bestemt: '«båtan»', kommer: '«kjæm»', flaske: '«ei flask»' });
run('Tromsø', 'troms', { ...nord, jeg: '«æ»', ikke: '«ikkje»', infinitiv: 'begge på -e', presens: 'uten r', flaske: '«ei flaska»' });
run('Bodø', 'salten', { ...nord, jeg: '«æ»', ikke: '«ikke»', infinitiv: 'uten ending', flaske: '«ei flaske»' });
run('Henningsvær', 'ofoten-vesteralen-lofoten', { ...nord, jeg: '«eg»', ikke: '«ikkje»', infinitiv: 'uten ending', de: '«di»', flaske: '«ei flaska»' });
run('Mosjøen', 'helgeland', { ...nord, jeg: '«e»', ikke: '«ikkje»', tjukkl: 'Ja', infinitiv: 'kastæ', de: '«di»', flaske: 'flaskæ' });
run('Vadsø', 'finnmark', { ...nord, jeg: '«æ»', ikke: '«ikke»', infinitiv: 'begge på -e', palatal: 'Rett', flertall: '«båter»', kommer: 'med r', tonelag: 'Ja', flaske: '«ei flaske»' });

let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const N = 400, t1 = {}, forveksl = {};
let sum1 = 0, sum3 = 0, sumLand = 0;
const land = Object.fromEntries(OMRADER.map((o) => [o.slug, o.land]));
for (const s of SL) {
  let a = 0;
  for (let k = 0; k < N; k++) {
    const svar = SP.map((q) => {
      const w = q.valg.map((v) => v.o[s] ?? 0), tot = w.reduce((x, y) => x + y, 0);
      if (!tot || rnd() < 0.12) return Math.floor(rnd() * q.valg.length);
      let r = rnd() * tot;
      for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; }
      return w.length - 1;
    });
    const r = scores(SP, svar, SL);
    if (r[0].s === s) a++; else { const key = `${s} → ${r[0].s}`; forveksl[key] = (forveksl[key] || 0) + 1; }
    if (r.slice(0, 3).some((x) => x.s === s)) sum3++;
    if (land[r[0].s] === land[s]) sumLand++;
  }
  t1[s] = Math.round((a / N) * 100); sum1 += a;
}
const tot = N * SL.length, pst = (x) => Math.round((x / tot) * 100);
console.log(`\n${SP.length} spørsmål. Tilfeldige talere: riktig øverst ${pst(sum1)} %, blant de tre øverste ${pst(sum3)} %, riktig landsdel ${pst(sumLand)} %`);
console.log(Object.entries(t1).map(([s, p]) => `${s} ${p}`).join(', '));
console.log('Oftest forvekslet:', Object.entries(forveksl).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${Math.round((v / N) * 100)} %`).join(', '));
if (feil) { console.log(`\n${feil} typiske talere fikk feil område øverst.`); process.exitCode = 1; }
