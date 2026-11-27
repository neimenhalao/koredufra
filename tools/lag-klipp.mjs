// Klipper ut godkjente lydklipp fra NB Tale-opptakene og lager små MP3-filer (16 kHz mono, 32 kbit/s).
// Bruk: NBTALE_WAV=<mappe med part_3/group_XX/*.wav> node tools/lag-klipp.mjs
// Leser data/raw/gjennomgang.json + data/raw/vurdert.txt (bare «ja»), skriver data/lyd/<id>.mp3 og data/klipp.json.
// Eksisterende klipp i data/klipp.json beholdes (id-ene er stabile), nye legges til.
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import lamejs from '@breezystack/lamejs';

const WAV = process.env.NBTALE_WAV;
if (!WAV) { console.error('Sett NBTALE_WAV'); process.exit(1); }
const exists = (p) => access(p).then(() => true, () => false);
const kom = JSON.parse(await readFile('data/kommuner.json', 'utf8'));
const review = JSON.parse(await readFile('data/raw/gjennomgang.json', 'utf8'));
const ok = new Set((await readFile('data/raw/vurdert.txt', 'utf8')).split('\n').map((l) => l.trim().split(/\s+/)).filter(([id, v]) => id && !id.startsWith('#') && v === 'ja').map(([id]) => id));
const klipp = (await exists('data/klipp.json')) ? JSON.parse(await readFile('data/klipp.json', 'utf8')) : [];
const have = new Set(klipp.map((k) => k.id));
await mkdir('data/lyd', { recursive: true });

const sha = (s) => createHash('sha1').update('koredufra:' + s).digest('hex');
const OUT_RATE = 16000;

function readWav(buf) {
  let off = 12, fmt = null, data = null;
  while (off < buf.length - 8) {
    const id = buf.toString('ascii', off, off + 4), size = buf.readUInt32LE(off + 4);
    if (id === 'fmt ') fmt = { ch: buf.readUInt16LE(off + 10), rate: buf.readUInt32LE(off + 12), bits: buf.readUInt16LE(off + 22) };
    if (id === 'data') { data = buf.subarray(off + 8, off + 8 + size); break; }
    off += 8 + size + (size & 1);
  }
  if (!fmt || !data || fmt.bits !== 16) throw new Error('uventet wav-format');
  const n = Math.floor(data.length / 2 / fmt.ch), out = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let c = 0; c < fmt.ch; c++) s += data.readInt16LE((i * fmt.ch + c) * 2); out[i] = s / fmt.ch / 32768; }
  return { rate: fmt.rate, x: out };
}

// lavpassfilter (vindusbasert sinc) + nedsampling
function resample(x, from, to) {
  const ratio = from / to, fc = 0.45 / ratio, taps = 64;
  const h = new Float32Array(2 * taps + 1);
  for (let i = -taps; i <= taps; i++) {
    const s = i === 0 ? 2 * fc : Math.sin(2 * Math.PI * fc * i) / (Math.PI * i);
    h[i + taps] = s * (0.42 - 0.5 * Math.cos((2 * Math.PI * (i + taps)) / (2 * taps)) + 0.08 * Math.cos((4 * Math.PI * (i + taps)) / (2 * taps)));
  }
  const n = Math.floor(x.length / ratio), y = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    const c = k * ratio, ci = Math.floor(c);
    let s = 0;
    for (let i = -taps; i <= taps; i++) { const j = ci + i; if (j >= 0 && j < x.length) s += x[j] * h[i + taps]; }
    y[k] = s;
  }
  return y;
}

function toMp3(y) {
  // høypass (fjerner brum/likestrøm), normalisering til ca. -19 dBFS RMS, toppbegrensning, inn-/uttoning
  let prevX = 0, prevY = 0; const a = 0.985;
  for (let i = 0; i < y.length; i++) { const v = y[i]; y[i] = a * (prevY + v - prevX); prevX = v; prevY = y[i]; }
  let sum = 0, cnt = 0; for (const v of y) { if (Math.abs(v) > 0.003) { sum += v * v; cnt++; } }
  const rms = Math.sqrt(sum / Math.max(cnt, 1));
  let g = Math.pow(10, -19 / 20) / Math.max(rms, 1e-4);
  let peak = 0; for (const v of y) peak = Math.max(peak, Math.abs(v));
  if (peak * g > 0.89) g = 0.89 / peak;
  const fi = Math.round(0.03 * OUT_RATE), fo = Math.round(0.15 * OUT_RATE);
  const pcm = new Int16Array(y.length);
  for (let i = 0; i < y.length; i++) {
    let v = y[i] * g;
    if (i < fi) v *= i / fi;
    if (i > y.length - fo) v *= (y.length - i) / fo;
    pcm[i] = Math.max(-32767, Math.min(32767, Math.round(v * 32767)));
  }
  const enc = new lamejs.Mp3Encoder(1, OUT_RATE, 32);
  const parts = [];
  for (let i = 0; i < pcm.length; i += 1152) { const b = enc.encodeBuffer(pcm.subarray(i, i + 1152)); if (b.length) parts.push(Buffer.from(b)); }
  const e = enc.flush(); if (e.length) parts.push(Buffer.from(e));
  return { mp3: Buffer.concat(parts), rms: 20 * Math.log10(rms), peak: 20 * Math.log10(peak), gain: 20 * Math.log10(g) };
}

// Flytter start og slutt til nærmeste stille punkt, så vi ikke kutter midt i et ord
// (setningsgrensene i NB Tale er satt «muntlig» og ligger ofte helt inntil neste ord).
function quiet(x, rate, from, to) {
  const fr = Math.round(0.03 * rate), hop = Math.round(0.005 * rate);
  let best = from, bestE = Infinity;
  for (let i = Math.max(0, Math.round(from * rate)); i + fr < Math.min(x.length, Math.round(to * rate)); i += hop) {
    let e = 0; for (let j = i; j < i + fr; j++) e += x[j] * x[j];
    if (e < bestE * 0.98) { bestE = e; best = (i + fr / 2) / rate; }
  }
  return best;
}
export function refine(x, rate, start, end) {
  return [quiet(x, rate, start - 0.35, start + 0.12), quiet(x, rate, end - 0.08, end + 0.6)];
}

const cache = new Map();
let added = 0; const skipped = [];
for (const c of review) {
  const id = sha(`${c.speaker}@${c.start}`).slice(0, 10);
  if (!ok.has(id)) continue;
  if (have.has(id)) continue;
  const grp = c.speaker.match(/_g(\d\d)_/)[1];
  const f = path.join(WAV, 'part_3', `group_${grp}`, `${c.speaker}-free.wav`);
  if (!cache.has(f)) { cache.clear(); cache.set(f, readWav(await readFile(f))); }
  const w = cache.get(f);
  const [a, b] = refine(w.x, w.rate, c.start, c.end);
  // hopp over klipp der det ikke finnes noen pause ved start eller slutt (ville kuttet midt i et ord)
  const db = (p, q) => { let e = 0, n = 0; for (let i = Math.max(0, Math.round(p * w.rate)); i < Math.min(w.x.length, Math.round(q * w.rate)); i++) { e += w.x[i] ** 2; n++; } return 10 * Math.log10(e / Math.max(n, 1) + 1e-12); };
  const body = db(a, b);
  if (db(a - 0.015, a + 0.015) - body > -15 || db(b - 0.015, b + 0.015) - body > -15) { skipped.push(id); continue; } // marker dem som «kant» i vurdert.txt
  const seg = w.x.subarray(Math.round(a * w.rate), Math.min(w.x.length, Math.round(b * w.rate)));
  const y = resample(seg, w.rate, OUT_RATE);
  const { mp3, rms, peak, gain } = toMp3(y);
  await writeFile(`data/lyd/${id}.mp3`, mp3);
  const k = kom[c.kommune];
  klipp.push({ id, taler: sha('taler:' + c.speaker).slice(0, 8), omr: c.omr, kommune: c.kommune, lat: k.lat, lon: k.lon, sek: +(y.length / OUT_RATE).toFixed(1), tekst: c.text, kb: Math.round(mp3.length / 1024), niva: { rms: +rms.toFixed(1), topp: +peak.toFixed(1), forst: +gain.toFixed(1) } });
  have.add(id); added++;
}
await writeFile('data/klipp.json', JSON.stringify(klipp, null, 1));
if (skipped.length) console.log('Hoppet over (ingen pause i kanten):', skipped.join(' '));
console.log(`${added} nye klipp, ${klipp.length} totalt, ${klipp.reduce((s, k) => s + k.kb, 0)} KB`);
