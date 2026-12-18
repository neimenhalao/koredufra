// Felles hjelpere for spillsidene: lagring, hendelser og «Spill videre».
import { BASE } from './config.js';
import { gyldigeGjett, fmt } from './logikk.js';

export const $ = (s, r = document) => r.querySelector(s);
// Er localStorage blokkert eller fullt, huskes ting så lenge siden er åpen.
const minne = new Map();
export const store = {
  get(k, d) {
    if (minne.has(k)) return JSON.parse(minne.get(k));
    try { const v = localStorage.getItem(k); return (v && JSON.parse(v)) ?? d; } catch { return d; }
  },
  set(k, v) { const s = JSON.stringify(v); try { localStorage.setItem(k, s); minne.delete(k); } catch { minne.set(k, s); } },
  nokler(prefiks) {
    const ut = new Set(minne.keys());
    try { for (let i = 0; i < localStorage.length; i++) ut.add(localStorage.key(i)); } catch {}
    return [...ut].filter((k) => k.startsWith(prefiks));
  },
};
export const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const rolig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Telleskriptet lastes asynkront, så hendelser rett ved sidestart venter til det er klart.
export function track(name, forsok = 20) {
  if (!document.querySelector('script[data-goatcounter]')) return;
  if (!window.goatcounter?.count) { if (forsok > 0) setTimeout(() => track(name, forsok - 1), 500); return; }
  try { window.goatcounter.count({ path: 'hendelse/' + name, title: name, event: true }); } catch {}
}

export const lesDag = (n) => { const v = store.get(`kd:dag:${n}`, null); return { ...(v && typeof v === 'object' && !Array.isArray(v) ? v : {}), guesses: gyldigeGjett(v) }; };
export const erSpilt = (n) => lesDag(n).guesses.length >= 5;

// Henter JSON. Nettfeil og 5xx fra GitHub Pages er forbigående, så de prøves på nytt to ganger. 404 gjør ikke det.
export async function hentJson(url, forsok = 3, pause = 500) {
  for (let i = 1; ; i++) {
    let r;
    try { r = await fetch(url, { cache: 'no-cache' }); if (r.ok) return await r.json(); } catch (e) { if (i >= forsok) throw e; }
    if (r && !r.ok && (r.status < 500 || i >= forsok)) throw new Error(r.status);
    await new Promise((ok) => setTimeout(ok, pause * i));
  }
}

let spillfil;
// Klipp fra tidligere dager (bygges av tools/sider/spill.mjs)
export const hentSpillfil = () => (spillfil ||= hentJson(`${BASE}/data/spill.json`)
  .catch((e) => { spillfil = null; throw e; }));

// Valgene rett under et resultat. her: 'dag' (da er dag runden som vises), 'duell', 'nordsor' eller 'fritt'
export function videreKort({ her, dag, today }) {
  const valg = [];
  if (dag !== today && !erSpilt(today)) valg.push(['/', 'Dagens runde', 'Fem nye stemmer venter']);
  if (today > 1 && dag !== today - 1 && !erSpilt(today - 1)) valg.push([`/?dag=${today - 1}`, `Gårsdagens runde #${today - 1}`, 'Den har du ikke spilt ennå']);
  const ns = store.get('kd:nordsor', {}).rekord, fr = store.get('kd:fritt', {}).alle;
  if (her !== 'duell') valg.push(['/duell/', 'Duell for to', 'Én skjerm, hver sin nål. Nærmest vinner']);
  if (her !== 'nordsor') valg.push(['/nord-sor/', 'Nord eller sør?', ns > 0 ? `Rekorden din er ${ns} på rad` : 'To stemmer. Hvem kommer lengst nord?']);
  if (her !== 'fritt') valg.push(['/fritt-spill/', 'Fritt spill', fr > 0 ? `Rekorden din er ${fmt(fr)} poeng` : 'Fem stemmer til, så ofte du vil']);
  valg.push(['/ekte-eller-oppdiktet/', 'Ekte eller oppdiktet?', 'Finnes stedet, eller fant vi på det?']);
  valg.push(['/spill/', 'Se alle spillene', 'Dialektord, gamle bilder, fjell, øyer og mer']);
  return `<nav class="kort videre" aria-labelledby="videre-t"><h2 id="videre-t">Spill videre</h2>${valg.map(([u, t, s]) => `<a href="${BASE}${u}"><span><b>${esc(t)}</b><small>${esc(s)}</small></span><i aria-hidden="true">→</i></a>`).join('')}</nav>`;
}

// Poeng som teller opp. Sluttallet settes også når fanen er skjult og requestAnimationFrame står stille.
export function tellOpp(el, til, ms = 900) {
  el.textContent = fmt(til);
  if (rolig() || til <= 0) return;
  const t0 = performance.now(); let ferdig = false;
  const slutt = () => { ferdig = true; el.textContent = fmt(til); };
  const steg = (t) => {
    if (ferdig) return;
    const x = Math.max(0, t - t0) / ms;
    if (x >= 1) return slutt();
    el.textContent = fmt(Math.round(til * (1 - (1 - x) ** 3)));
    requestAnimationFrame(steg);
  };
  requestAnimationFrame(steg); setTimeout(slutt, ms + 100);
}

export function konfetti(antall = 70) {
  if (rolig()) return;
  const d = document.createElement('div'), farger = ['#ffc93c', '#f0353f', '#2f7bf0', '#37c978', '#ff8fb8', '#fff']; d.className = 'konfetti'; d.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < antall; i++) { const p = document.createElement('i'); p.style.cssText = `left:${Math.random() * 100}%;background:${farger[i % farger.length]};animation-delay:${Math.random() * 0.7}s;--x:${Math.round(Math.random() * 160 - 80)}px;--r:${Math.round(Math.random() * 1400 - 700)}deg`; d.append(p); }
  document.body.append(d); setTimeout(() => d.remove(), 3600);
}
