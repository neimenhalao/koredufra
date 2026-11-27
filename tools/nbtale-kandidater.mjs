// Finner kandidatklipp i NB Tale modul 3 (spontantale) ut fra transkripsjonene.
// Bruk: NBTALE=<mappe med ann/Annotation og informant.txt> node tools/nbtale-kandidater.mjs
// Skriver data/raw/kandidater.json (ikke i git: inneholder taler-ID-er).
// Klippene må gjennomgås manuelt etterpå (tools/gjennomgang.mjs) før de kan brukes.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const DIR = process.env.NBTALE;
if (!DIR) { console.error('Sett NBTALE til mappen med NB Tale-annoteringen'); process.exit(1); }
const ANN = path.join(DIR, 'ann', 'Annotation');

// ---------- talere ----------
const speakers = new Map();
for (const f of ['speakerinfo_part_1.txt', 'speakerinfo_part_2.txt']) {
  for (const line of (await readFile(path.join(ANN, f), 'utf8')).split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue;
    const c = line.split('\t').map((s) => s.trim());
    const native = c[11] === '_' || /norsk/i.test(c[11]);
    speakers.set(c[0], { id: c[0], group: Number(c[2].slice(1)), kommune: c[10], native });
  }
}
// representativ dialektbruker? (spørreskjema, modul 1)
const informant = new Map();
try {
  for (const line of (await readFile(path.join(DIR, 'informant.txt'), 'utf8')).split('\n')) {
    const c = line.split('\t');
    if (!/^p\d_g\d\d/.test(c[0])) continue;
    informant.set(c[0].trim(), { kommune: (c[8] || '').trim(), repr: (c[11] || '').trim() });
  }
} catch { /* valgfritt */ }
// Talere uten kommune i speakerinfo der informantdata entydig sier hvor de er fra
const KOMMUNE_FIX = {
  p1_g03_m2_1: 'Bodø', p1_g09_m1_1: 'Bergen', p1_g05_m1_3: 'Trondheim', p1_g02_m1_5: 'Tromsø', p1_g07_f2_3: 'Balestrand',
};

// ---------- XML ----------
const xml = await readFile(path.join(ANN, 'part_3.xml'), 'utf8');
const attrs = (s) => { const o = {}; for (const m of s.matchAll(/(\w+)="([^"]*)"/g)) o[m[1]] = m[2].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'); return o; };
const NONSPEECH = new Set(['sil', 'inhale', 'exhale', 'fp', 'nasal', 'vowel']);

// ord som finnes med liten forbokstav et sted i korpuset (for å skille egennavn fra vanlige ord først i en setning)
const lower = new Set();
for (const m of xml.matchAll(/<(?:word|slang) ([^>]*)\/>/g)) { const a = attrs(m[1]); const t = a.normalized || a.text; if (t && t[0] === t[0].toLowerCase()) lower.add(t.toLowerCase()); }

const BLOCK = [
  // personopplysninger: arbeid, helse, familie, studier, adresser
  /^jobb/, /^arbeid/, /^kolleg/, /^sjef/, /^firma/, /^bedrift/, /^ansatt/, /^lønn/, /^student/, /^studer/, /^studi/, /^skole/, /^klasse/, /^lærer/,
  /^sykehus/, /^syk/, /^kreft/, /^lege/, /^doktor/, /^medisin/, /^diagnos/, /^operas/, /^ulykk/, /^skad/, /^død/, /^begrav/, /^gravid/, /^fød/,
  /^skilt/, /^skilsm/, /^kjærest/, /^kona$/, /^kone/, /^mannen/, /^samboer/, /^ektem/, /^datter/, /^døtr/, /^sønn/, /^barnebarn/, /^svigers?/, /^bestemor/, /^bestefar/, /^mormor/, /^morfar/, /^farmor/, /^farfar/,
  /^adresse/, /^gate/, /^gata$/, /^veien$/, /^nabo/, /^bor$/, /^bodde$/, /^flytt/, /^opprinnelig/, /^født/, /^oppvokst/, /^vokste/,
  /^politi/, /^parti/, /^stortinget/, /^religi/, /^kristen/, /^muslim/, /^alkohol/, /^fyll/, /^penger/, /^gjeld/,
  // røper svaret
  /^dialekt/, /^trønder/, /^trøndersk/, /^nordnorsk/, /^nordlending/, /^bergensk/, /^bergenser/, /^vestland/, /^østland/, /^sørland/, /^nynorsk/, /^bokmål/, /^samisk/, /^same$/, /^kvensk/, /^finsk/,
  /^oslo/, /^bergen/, /^trondheim/, /^stavanger/, /^tromsø/, /^bodø/, /^fjorden$/, /^nord-?norge/, /^hjemplass/, /^hjembygd/, /^bygda$/, /^kommune/, /^fylke/,
];

const out = [];
let ann = null, sent = null, depth = 0;
const newSent = (start) => ({ start, firstWordSeen: false, lead: start, words: [], flags: new Set(), slang: 0, hes: 0, dead: 0, end: null });
for (const m of xml.matchAll(/<(\/?)(\w+)([^>]*?)(\/?)>/g)) {
  const [, close, tag, rest, self] = m;
  if (tag === 'annotation') {
    if (close) { out.push(ann); ann = null; continue; }
    const a = attrs(rest); ann = { id: a.id, speaker: a.speaker, end: Number(a.end), sents: [] }; sent = newSent(0); continue;
  }
  if (!ann || tag === 'annotationdoc') continue;
  const a = attrs(rest);
  if (tag === 'multiword' || tag === 'complex_word') { if (close) depth--; else if (!self) depth++; continue; }
  if (close) continue;
  if (NONSPEECH.has(tag)) {
    if (!sent.firstWordSeen) sent.lead = Number(a.end);
    else if (tag !== 'sil' && tag !== 'inhale' && tag !== 'exhale') sent.hes++;
    if ((tag === 'sil' || tag === 'inhale') && sent.firstWordSeen && Number(a.end) - Number(a.start) > 1.2) sent.flags.add('lang-pause');
    continue;
  }
  if (tag === 'anonymized') { sent.flags.add('anonymisert'); continue; }
  if (tag === 'incomprehensible') { sent.flags.add('uforstaaelig'); continue; }
  if (tag === 'titlestart' || tag === 'titleend') { sent.flags.add('sitat'); continue; }
  if (tag === 'comma') { sent.words.push(','); continue; }
  if (tag === 'word' || tag === 'slang') {
    const text = tag === 'slang' ? a.normalized : a.text;
    const raw = a.text;
    if (a.lang) sent.flags.add('fremmedspraak');
    if (a.deadend) { sent.dead++; continue; }
    if (tag === 'slang') sent.slang++;
    const first = sent.words.filter((w) => w !== ',').length === 0;
    if (/^[A-ZÆØÅ]/.test(text) && !first) sent.flags.add('egennavn');
    if (first && /^[A-ZÆØÅ]/.test(text) && !lower.has(text.toLowerCase())) sent.flags.add('egennavn');
    if (/\d/.test(text)) sent.flags.add('tall');
    for (const re of BLOCK) if (re.test(text.toLowerCase()) || re.test(raw.toLowerCase())) sent.flags.add('ord:' + text.toLowerCase());
    sent.words.push(tag === 'slang' ? `${text}` : text);
    sent.firstWordSeen = true;
    continue;
  }
  if (tag === 'sentence_boundary') {
    sent.end = Number(a.start);
    sent.punct = a.text;
    if (sent.words.length && !Number.isNaN(sent.end)) ann.sents.push(sent);
    sent = newSent(Number(a.start));
    continue;
  }
}

// ---------- vinduer ----------
const result = [];
const stats = { talere: 0, utelatt: {} };
const skip = (k) => { stats.utelatt[k] = (stats.utelatt[k] || 0) + 1; };
for (const a of out) {
  const sp = speakers.get(a.speaker);
  if (!sp) { skip('ukjent taler'); continue; }
  if (!sp.native) { skip('ikke morsmål'); continue; }
  if (sp.group > 12 && sp.group !== 24) { skip('andrespråksgruppe'); continue; }
  const base = a.speaker.replace(/_[tx]$/, '');
  const inf = informant.get(base) || {};
  let kommune = sp.kommune !== '_' ? sp.kommune : KOMMUNE_FIX[base] || '';
  if (!kommune) { skip('mangler kommune'); continue; }
  if (/^nei/i.test(inf.repr || '')) { skip('ikke representativ'); continue; }
  stats.talere++;
  const S = a.sents;
  const wins = [];
  for (let i = 0; i < S.length; i++) {
    let words = 0, slang = 0, hes = 0, dead = 0, flags = new Set();
    for (let j = i; j < S.length; j++) {
      const s = S[j];
      words += s.words.filter((w) => w !== ',').length; slang += s.slang; hes += s.hes; dead += s.dead; s.flags.forEach((f) => flags.add(f));
      const start = Math.max(0, S[i].lead - 0.05), end = s.end + 0.25;
      const dur = end - start;
      if (dur > 12.5) break;
      if (dur < 5) continue;
      if (S[j].punct === '?' ) continue;
      const text = S.slice(i, j + 1).map((x) => x.words.join(' ').replace(/ ,/g, ',') + (x.punct === '...' ? '…' : x.punct || '.')).join(' ').replace(/^./, (c) => c.toUpperCase());
      const wps = words / dur;
      let score = 10 - Math.abs(dur - 8) * 0.6 + slang * 1.2 + Math.min(wps, 3.2) * 2 - hes * 0.6 - dead * 1.2;
      if (words < 8) score -= 4;
      wins.push({ i, j, start: +start.toFixed(3), end: +end.toFixed(3), dur: +dur.toFixed(2), words, slang, hes, dead, flags: [...flags], text, score: +score.toFixed(2) });
    }
  }
  const clean = wins.filter((w) => w.flags.length === 0).sort((x, y) => y.score - x.score);
  const chosen = [];
  for (const w of clean) {
    if (chosen.some((c) => !(w.j < c.i || w.i > c.j))) continue;
    chosen.push(w);
    if (chosen.length >= 4) break;
  }
  result.push({ speaker: a.speaker, group: sp.group, kommune, repr: inf.repr || '', recEnd: a.end, nSent: S.length, nWin: wins.length, nClean: clean.length, clips: chosen });
}
await mkdir('data/raw', { recursive: true });
await writeFile('data/raw/kandidater.json', JSON.stringify(result, null, 1));
const n = result.reduce((s, r) => s + r.clips.length, 0);
console.log(`talere: ${stats.talere}, kandidater: ${n}, talere uten kandidat: ${result.filter((r) => !r.clips.length).length}`);
console.log('utelatt:', stats.utelatt);
