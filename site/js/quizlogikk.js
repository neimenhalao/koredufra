// Ren logikk for de små spillene (testes med «npm test»). Samme frø gir samme spørsmål, så en utfordring er rettferdig.
import { fmt, stokk } from './logikk.js';
import { distanceKm } from './proj.js';

export function tilfeldig(fro) { // mulberry32
  let a = (fro * 2654435761) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const FRO = 46656; // 36³, tre tegn i lenken
export const nyttFro = () => Math.floor(Math.random() * FRO);
// #u=k3x.8.41 → frø, poeng og (valgfritt) sekunder
export const lagUtfordring = (fro, poeng, sek) => `#u=${fro.toString(36)}.${poeng}${sek == null ? '' : `.${sek}`}`;
export function lesQuizUtfordring(hash, maks) {
  const m = /^#u=([0-9a-z]{1,3})\.(0|[1-9][0-9]{0,4})(?:\.(0|[1-9][0-9]{0,3}))?$/.exec(typeof hash === 'string' ? hash : '');
  return m && +m[2] <= maks ? { fro: parseInt(m[1], 36), poeng: +m[2], sek: m[3] == null ? null : +m[3] } : null;
}

const velg = (a, rnd) => a[Math.floor(rnd() * a.length)];
const mellom = (a, b, t) => a + (b - a) * Math.min(1, t);

// ---------- to alternativer, vanskeligere for hvert spørsmål ----------
// avstand: forskjellen som må til. fra/til: [minst, størst] i første og i tiende spørsmål. Aldri under «til» sin minste.
const PAR = {
  flest: { q: 'Hvor bor det flest?', verdi: (v) => `${fmt(v)} innbyggere`, forhold: true, fra: [3, 9], til: [1.15, 1.5], flest: true },
  fjell: { q: 'Hvilket fjell er høyest?', verdi: (v) => `${fmt(v)} moh.`, forhold: true, fra: [1.5, 4], til: [1.04, 1.15] },
  oyer: { q: 'Hvilken øy er størst?', verdi: (v) => `${fmt(v)} km²`, forhold: true, fra: [2.2, 8], til: [1.18, 1.6] },
  nord: { q: 'Hva ligger lengst nord?', verdi: () => '', forhold: false, fra: [3, 8], til: [0.4, 1.1] },
};
// hvor stor figuren skal bli, 0–1. Flatene til folk og øyer skal stemme, ikke høyden.
const andel = (type, x, storst) => Math.round(100 * (type === 'nord' ? (x - 57.5) / 14 : type === 'fjell' ? x / storst : Math.sqrt(x / storst))) / 100;
const avstand = (p, a, b) => (p.forhold ? Math.max(a[1], b[1]) / Math.min(a[1], b[1]) : Math.abs(a[1] - b[1]));
function parSporsmaal(type, rader, i, brukt, rnd) {
  const p = PAR[type], t = i / 9, lo = mellom(p.fra[0], p.til[0], t), hi = mellom(p.fra[1], p.til[1], t);
  const pool = rader.slice(0, Math.max(20, Math.round(rader.length * mellom(0.3, 1, t))));
  for (const [liste, min, maks] of [[pool.filter((r) => !brukt.has(r[0])), lo, hi], [pool, lo, hi], [rader, p.til[0], Infinity]]) {
    for (const a of stokk(liste, rnd)) {
      const mulige = liste.filter((b) => { const d = avstand(p, a, b); return b !== a && d >= min && d <= maks; });
      if (!mulige.length) continue;
      const to = rnd() < 0.5 ? [a, velg(mulige, rnd)] : [velg(mulige, rnd), a];
      to.forEach((r) => brukt.add(r[0]));
      const riktig = to[0][1] > to[1][1] ? 0 : 1, [v, n] = [to[riktig], to[1 - riktig]];
      const fakta = type === 'nord' ? `${v[0]} ligger ${fmt(Math.max(10, Math.round((v[1] - n[1]) * 11.12) * 10))} km lenger nord enn ${n[0]}.`
        : type === 'flest' ? `${v[0]} har ${fmt(v[1] - n[1])} flere innbyggere enn ${n[0]}.`
        : type === 'fjell' ? `${v[0]} er ${fmt(v[1] - n[1])} meter høyere enn ${n[0]}.`
        : `${v[0]} er ${(v[1] / n[1]).toLocaleString('nb-NO', { maximumFractionDigits: 1 })} ganger så stor som ${n[0]}.`;
      return { q: p.q, alt: to.map((r) => r[0]), verdier: to.map((r) => p.verdi(r[1])), andel: to.map((r) => andel(type, r[1], v[1])), riktig, fakta };
    }
  }
}

// ---------- flere alternativer ----------
const NABO = {
  Finnmark: ['Troms', 'Nordland'], Troms: ['Finnmark', 'Nordland', 'Trøndelag'], Nordland: ['Troms', 'Trøndelag', 'Finnmark'], Trøndelag: ['Nordland', 'Møre og Romsdal', 'Innlandet'],
  'Møre og Romsdal': ['Trøndelag', 'Vestland', 'Innlandet'], Vestland: ['Møre og Romsdal', 'Rogaland', 'Buskerud', 'Innlandet'], Rogaland: ['Vestland', 'Agder', 'Telemark'], Agder: ['Rogaland', 'Telemark', 'Vestfold'],
  Telemark: ['Agder', 'Vestfold', 'Buskerud'], Vestfold: ['Telemark', 'Buskerud', 'Østfold'], Buskerud: ['Vestfold', 'Telemark', 'Innlandet', 'Akershus'], Akershus: ['Østfold', 'Buskerud', 'Innlandet'], Østfold: ['Akershus', 'Vestfold', 'Innlandet'], Innlandet: ['Buskerud', 'Akershus', 'Trøndelag', 'Vestland'],
};
const medSvar = (riktig, gale, rnd) => { const alt = stokk([riktig, ...gale], rnd); return { alt, riktig: alt.indexOf(riktig) }; };
const ledig = (rader, brukt, rnd, andel = 1) => { const p = rader.slice(0, Math.max(20, Math.round(rader.length * andel))); const r = velg(p.filter((x) => !brukt.has(x[0])), rnd) || velg(p, rnd); brukt.add(r[0]); return r; };
const FLERE = {
  fylke(d, i, brukt, rnd) {
    const [navn, fylke] = ledig(d, brukt, rnd, mellom(0.35, 1, i / 9)), alle = Object.keys(NABO).filter((f) => f !== fylke);
    const gale = i < 3 ? stokk(alle, rnd).slice(0, 3) : [...new Set([...stokk(NABO[fylke], rnd), ...stokk(alle, rnd)])].slice(0, 3);
    return { q: `Hvilket fylke ligger ${navn} i?`, stor: ['Hvilket fylke ligger', navn, 'i?', 'brikke'], ...medSvar(fylke, gale, rnd), fakta: `${navn} ligger i ${fylke}.` };
  },
  kommuner(d, i, brukt, rnd) {
    const [navn, fylke, form] = ledig(d, brukt, rnd, mellom(0.3, 1, i / 9)), andre = d.filter((k) => k[0] !== navn);
    const gale = [...new Set([...stokk(i < 3 ? andre : andre.filter((k) => k[1] === fylke), rnd), ...stokk(andre, rnd)])].slice(0, 3).map((k) => k[0]);
    return { q: 'Hvilken kommune er dette?', form, ...medSvar(navn, gale, rnd), fakta: `${navn} ligger i ${fylke}.` };
  },
  ord(d, i, brukt, rnd) { const [ord, r, ...f] = ledig(d, brukt, rnd); return { q: `Hva betyr «${ord}»?`, stor: ['Hva betyr', ord, '', 'prat'], ...medSvar(r, f, rnd), fakta: `${ord[0].toUpperCase()}${ord.slice(1)}: ${r}.` }; },
  folk(d, i, brukt, rnd) {
    const [navn, sted] = ledig(d, brukt, rnd), andre = stokk([...new Set(d.map((x) => x[1]))].filter((s) => s !== sted), rnd);
    const gale = [...andre.filter((s) => s[0] === sted[0]).slice(0, 2), ...andre.filter((s) => s[0] !== sted[0])].slice(0, 3);
    return { q: `Hvor er ${/kvinne$/.test(navn) ? 'ei' : 'en'} ${navn} fra?`, stor: [`Hvor er ${/kvinne$/.test(navn) ? 'ei' : 'en'}`, navn, 'fra?', 'prat'], ...medSvar(sted, gale, rnd), fakta: `${['Land', 'Toten', 'Hardanger', 'Valdres', 'Solør', 'Fosen', 'Lista', 'Jæren', 'Sogn'].includes(sted) ? 'En som er fra' : 'En fra'} ${sted} kalles ${navn}.` };
  },
  ekte(d, i, brukt, rnd, fasit) {
    const [navn, ekte, fakta] = ledig(d.filter((x) => x[1] === fasit[i % fasit.length]), brukt, rnd);
    return { q: `Finnes stedet «${navn}»?`, stor: ['Finnes dette stedet?', navn, '', 'skilt'], alt: ['Ekte', 'Oppdiktet'], riktig: ekte ? 0 : 1, fakta: fakta || `${navn} har vi funnet på.` };
  },
};
export function lagSporsmaal(type, rader, n, rnd) {
  const brukt = new Set(), fasit = stokk(Array.from({ length: 10 }, (_, i) => i % 2), rnd); // like mange ekte som oppdiktede
  return Array.from({ length: n }, (_, i) => (PAR[type] ? parSporsmaal(type, rader, i, brukt, rnd) : FLERE[type](rader, i, brukt, rnd, fasit)));
}
export const radFor = { nord: (steder) => steder.map(([n, , lat]) => [n, lat]) };

// ---------- nærmest: fem runder med nål eller tall ----------
export const steder = (d, rnd) => { const t = [[10, 45], [10, 70], [30, 120], [60, 190], [120, 260]], brukt = new Set(); return t.map(([a, b]) => { const r = velg(d.slice(a, b).filter((x) => !brukt.has(x[0])), rnd); brukt.add(r[0]); return { navn: r[0], lon: r[1], lat: r[2] }; }); };
export const bilder = (d, rnd) => stokk(d, rnd).slice(0, 5);
export function strekninger(d, rnd) {
  const pool = d.slice(0, 60), ut = [];
  while (ut.length < 5) {
    const a = velg(pool, rnd), b = velg(pool, rnd), km = Math.round(distanceKm(a[2], a[1], b[2], b[1]));
    if (km >= 70 && !ut.some((u) => [u.a, u.b].some((x) => x === a || x === b))) ut.push({ a, b, km });
  }
  return ut;
}
export const aarPoeng = (bom) => Math.max(0, 5000 - 200 * bom);
export const kmPoeng = (bom, km) => Math.max(0, Math.round(5000 * (1 - 1.5 * (bom / km))));

// ---------- titler ----------
const TITLER = [[1, 'Fullt hus!', 'Nå kan du ta med deg premien og gå. Eller prøve en gang til.'], [0.8, 'Lommekjent', 'Du trenger ikke kart. Kartet trenger deg.'], [0.6, 'Godt reist', 'Du har visst sett ut av bilvinduet.'], [0.4, 'Halvveis framme', 'Det er ikke målet som teller, men turen.'], [0.2, 'På bærtur', 'Det finnes i det minste bær der.'], [0, 'Helt på jordet', 'Pent jorde, da.']];
export const quizTittel = (andel) => { const [, navn, under] = TITLER.find(([m]) => andel >= m) || TITLER.at(-1); return { navn, under }; };
// Utfordring: flest poeng vinner, og raskest ved likt
export function quizDuell(min, deres) {
  const d = min.poeng - deres.poeng || (min.sek != null && deres.sek != null ? deres.sek - min.sek : 0);
  return d > 0 ? { seier: true, tekst: min.poeng === deres.poeng ? 'Likt, men du var raskest!' : 'Du slo utfordringen!' } : { seier: d === 0 ? null : false, tekst: d === 0 ? 'Helt likt!' : min.poeng === deres.poeng ? 'Likt, men du brukte lengst tid.' : 'Ikke helt denne gangen.' };
}
