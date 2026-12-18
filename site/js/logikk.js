// Ren logikk uten nettleser (testes med «npm test»): utfordringer, titler, parvalg, statistikk, nedtelling.
import { square } from './dag.js';

export const MAKS = 25000;
export const LAND = {
  nord: { navn: 'Nord-Norge', i: 'i Nord-Norge' },
  midt: { navn: 'Trøndelag og Nordmøre', i: 'i Trøndelag og på Nordmøre' },
  vest: { navn: 'Vestlandet', i: 'på Vestlandet' },
  sor: { navn: 'Sørlandet', i: 'på Sørlandet' },
  ost: { navn: 'Østlandet', i: 'på Østlandet' },
};
export const fmt = (n) => n.toLocaleString('nb-NO');
export const sum = (guesses) => guesses.reduce((a, g) => a + g.p, 0);

// ---------- utfordring i fragmentet: #p=18340 (dagsrunden) og #r=7 (nord eller sør) ----------
const tallFra = (hash, felt, maks) => {
  const m = new RegExp(`^#${felt}=(0|[1-9][0-9]{0,4})$`).exec(typeof hash === 'string' ? hash : '');
  return m && Number(m[1]) <= maks ? Number(m[1]) : null;
};
export const lesUtfordring = (hash) => tallFra(hash, 'p', MAKS);
export const lesRadUtfordring = (hash) => tallFra(hash, 'r', 999) || null;
// /dag/N/ → spilladressen. En utfordring gjelder alltid dag N, også hvis klokka passerer midnatt underveis.
export function malForDag(n, today, hash, base = '') {
  const p = lesUtfordring(hash);
  if (n > today) return `${base}/`;
  if (p != null) return `${base}/?dag=${n}#p=${p}`;
  return n === today ? `${base}/` : `${base}/?dag=${n}`;
}
export function duell(mine, deres) {
  const d = mine - deres;
  if (d > 0) return { seier: true, tekst: `Du vant med ${fmt(d)} poeng!`, under: `${fmt(mine)} mot ${fmt(deres)}. Send utfordringen tilbake.` };
  if (d === 0) return { seier: null, tekst: 'Helt likt!', under: `Dere fikk ${fmt(mine)} poeng begge to.` };
  return { seier: false, tekst: `${fmt(-d)} poeng bak denne gangen.`, under: `${fmt(mine)} mot ${fmt(deres)}.` };
}

// ---------- titler ----------
const TITLER = [
  [23000, 'Omvandrende dialektkart', 'Du hører postnummeret før folk har sagt hei.'],
  [19000, 'Dialektdetektiv', 'Én setning, og du er på sporet.'],
  [15000, 'Har slekt i alle fylker', 'Du har visst et søskenbarn overalt.'],
  [10000, 'På rett side av fjellet', 'Som oftest, i hvert fall.'],
  [5000, 'Kjører uten GPS', 'Du kommer fram til slutt, og ser mye fint på veien.'],
  [0, 'Kartet lå visst opp ned', 'Det kan skje den beste.'],
];
const RADTITLER = [
  [13, 'Selveste Nordstjerna', 'Andre trenger kompass. Du trenger bare ører.'],
  [8, 'Levende kompass', 'Deg vil alle ha med på biltur.'],
  [4, 'Stø kurs', 'Nåla peker stort sett riktig vei.'],
  [1, 'Har funnet kompasset', 'God start. Ørene blir varmere for hver runde.'],
  [0, 'Kompasset må ristes litt', 'Det kan skje den beste. Prøv igjen.'],
];
const finnTittel = (liste, n) => { const [, navn, under] = liste.find(([min]) => n >= min) || liste.at(-1); return { navn, under }; };
export const tittel = (p) => finnTittel(TITLER, p);
export const radTittel = (n) => finnTittel(RADTITLER, n);

// ---------- delingstekst (røper aldri steder) ----------
export function delingstekst({ dag, guesses, url }) {
  const p = sum(guesses);
  return `Kor e du frå? #${dag}\n${fmt(p)} poeng: ${tittel(p).navn}\n${guesses.map((g) => square(g.p)).join('')}\nKlarer du å slå meg?\n${url}/dag/${dag}/#p=${p}`;
}
export const radTekst = ({ rad, url }) => `Nord eller sør?\n${rad} på rad: ${radTittel(rad).navn}\nHører du hvem som kommer lengst nord?\n${url}/nord-sor/${rad > 0 ? `#r=${rad}` : ''}`;

// ---------- nord eller sør: parvalg ----------
// Breddegrader mellom stemmene (1 grad ≈ 111 km). Aldri under 1 grad, så svaret alltid er tydelig på kartet.
export const MIN_GRADER = 1;
const TRINN = [[0, 5, 99], [2, 3.5, 8], [4, 2.4, 5.5], [7, 1.6, 3.5], [11, MIN_GRADER, 2.2]];
export const trinn = (rad) => { const t = TRINN.filter(([fra]) => rad >= fra).at(-1); return { min: t[1], maks: t[2] }; };
export function stokk(liste, rnd = Math.random) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function velgPar(klipp, rad, brukt = new Set(), rnd = Math.random) {
  const { min, maks } = trinn(rad);
  const ledige = klipp.filter((k) => !brukt.has(k.id));
  // først ubrukte klipp på riktig nivå, så gjenbruk på riktig nivå, til slutt et hvilket som helst tydelig par
  for (const [pool, lo, hi] of [[ledige, min, maks], [klipp, min, maks], [klipp, MIN_GRADER, 99]]) {
    for (const a of stokk(pool, rnd)) {
      const mulige = pool.filter((b) => { const d = Math.abs(a.lat - b.lat); return d >= lo && d <= hi; });
      if (mulige.length) { const b = mulige[Math.floor(rnd() * mulige.length)]; return rnd() < 0.5 ? [a, b] : [b, a]; }
    }
  }
  return null;
}
export const kmNord = (a, b) => Math.round(Math.abs(a.lat - b.lat) * 111.2);

// ---------- fritt spill: fem klipp, helst nye for spilleren ----------
export function velgFem(klipp, land, brukt = new Set(), rnd = Math.random, n = 5) {
  const pool = land === 'alle' ? klipp : klipp.filter((k) => k.land === land);
  if (pool.length < n) return null;
  return [...stokk(pool.filter((k) => !brukt.has(k.id)), rnd), ...stokk(pool.filter((k) => brukt.has(k.id)), rnd)].slice(0, n);
}
// Klipp spilleren kan få: aldri fra i dag eller senere, og ikke fra gårsdagen før den er spilt (ville røpt svarene).
export const spillbare = (klipp, today, gaarsdagenSpilt) => klipp.filter((k) => k.dag < today && (k.dag !== today - 1 || gaarsdagenSpilt));

// ---------- duell: to spillere, nærmest vinner ----------
export const duellVinner = (a, b) => (a === b ? null : a < b ? 0 : 1);
// Likt gir poeng til begge. Står det likt til slutt, vinner den som har bommet med færrest kilometer til sammen.
export function duellUtfall(res) {
  const poeng = [0, 0], km = [0, 0];
  for (const r of res) for (const s of [0, 1]) { km[s] += r.km[s]; if (r.vinner === s || r.vinner == null) poeng[s]++; }
  return { poeng, km, vinner: duellVinner(poeng[1], poeng[0]) ?? duellVinner(...km), paaKm: poeng[0] === poeng[1] && km[0] !== km[1] };
}
export function duellTittel({ poeng, km, vinner: v, paaKm }, navn, enhet = 'km') {
  if (v == null) return { navn: 'Helt uavgjort!', under: `Dere bommet med ${fmt(km[0])} ${enhet} hver. Her må det omkamp til.` };
  const t = 1 - v, d = poeng[v] - poeng[t], sumKm = `Til sammen bommet ${navn[0]} med ${fmt(km[0])} ${enhet} og ${navn[1]} med ${fmt(km[1])} ${enhet}.`;
  if (paaKm) return { navn: `${navn[v]} vant på målfoto!`, under: sumKm };
  return { navn: `${navn[v]} vant${d >= 5 ? ' alt' : d >= 3 ? ' stort' : d === 1 ? ' så vidt' : ''}!`, under: sumKm };
}
export const duellTekst = ({ utfall, navn, url }) => `Dialektduell: ${navn[0]} ${utfall.poeng[0]}–${utfall.poeng[1]} ${navn[1]}\n${duellTittel(utfall, navn).navn}\nHvem av dere hører best hvor folk er fra?\n${url}/duell/`;
// Navn til stillingen: korte, aldri tomme og aldri like
export function duellNavn(felt) {
  const n = felt.map((f, i) => [...String(f ?? '').replace(/\s+/g, ' ').trim()].slice(0, 14).join('').trim() || `Spiller ${i + 1}`);
  return n[0].toLowerCase() === n[1].toLowerCase() ? n.map((x, i) => `${x} ${i + 1}`) : n;
}

// ---------- statistikk ----------
export const gyldigeGjett = (v) => {
  const alle = Array.isArray(v?.guesses) ? v.guesses : [];
  return alle.every((g) => g && Number.isFinite(g.p) && Number.isFinite(g.km)) ? alle.slice(0, 5) : [];
};
// dager: [{ n, guesses }]. landFor(n, i): landsdelen til klipp i på dag n, for runder lagret før feltet «l» fantes.
export function regnStatistikk(dager, landFor, rekke, today) {
  const ferdige = dager.filter((d) => d.guesses.length >= 5).map((d) => ({ ...d, p: sum(d.guesses) }));
  const perLand = {};
  for (const d of ferdige) d.guesses.forEach((g, i) => { const l = g.l || landFor(d.n, i); if (Object.hasOwn(LAND, l)) (perLand[l] ||= []).push(g.p); });
  const snitt = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0);
  const beste = ferdige.reduce((b, d) => (d.p > (b?.p ?? -1) ? d : b), null);
  return {
    antall: ferdige.length,
    snitt: snitt(ferdige.map((d) => d.p)),
    beste: beste && { n: beste.n, p: beste.p },
    rad: rekke?.last >= today - 1 ? rekke.streak || 0 : 0,
    lengst: rekke?.best || 0,
    land: Object.entries(perLand).filter(([, p]) => p.length >= 3).map(([land, p]) => ({ land, snitt: snitt(p), antall: p.length })).sort((a, b) => b.snitt - a.snitt),
  };
}

// ---------- nedtelling til midnatt norsk tid (tåler skifte mellom sommer- og vintertid) ----------
const osloKl = (d) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Oslo', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, Number(x.value)]));
  return p.hour * 3600 + p.minute * 60 + p.second;
};
export function sekTilMidnatt(now = new Date()) {
  const s = 86400 - osloKl(now);
  const rest = osloKl(new Date(now.getTime() + s * 1000)); // 0, unntatt de to dagene klokka stilles
  return rest > 43200 ? s + 86400 - rest : s - rest;
}
export const klokke = (s) => [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((x) => String(x).padStart(2, '0')).join(':');
