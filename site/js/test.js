// Dialekttesten «Hvor kommer du fra?» – ett spørsmål av gangen, resultat med sannsynlighet per dialektområde.
// Ingenting lagres eller sendes: svarene finnes bare i minnet til siden lukkes.
import { BASE } from './config.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const track = (name) => { try { window.goatcounter?.count({ path: 'hendelse/' + name, title: name, event: true }); } catch {} };
const { omr: OMR, land: LAND, sp: SP } = JSON.parse($('#testdata').textContent);
const SLUGS = Object.keys(OMR);
const OTHER = 0.2, NEUTRAL = 0.45, TEMP = 0.9, MIN = 6;

let i = 0, svar = [], startet = false;
const boks = $('#test');

function factor(q, valg, slug) {
  const w = q.valg[valg].o[slug];
  if (w != null) return OTHER + (1 - OTHER) * w;
  return q.valg.some((v) => v.o[slug] != null) ? OTHER : NEUTRAL;
}

function scores() {
  const log = Object.fromEntries(SLUGS.map((s) => [s, 0]));
  svar.forEach((v, n) => { if (v == null) return; for (const s of SLUGS) log[s] += Math.log(factor(SP[n], v, s)); });
  const max = Math.max(...Object.values(log));
  const e = Object.fromEntries(SLUGS.map((s) => [s, Math.exp(TEMP * (log[s] - max))]));
  const sum = Object.values(e).reduce((a, b) => a + b, 0);
  return SLUGS.map((s) => ({ s, p: e[s] / sum })).sort((a, b) => b.p - a.p);
}

function showQ() {
  const q = SP[i];
  boks.dataset.fase = 'sporsmal';
  boks.innerHTML = `<div class="kort testkort">
    <div class="framdrift" aria-hidden="true"><i style="width:${(i / SP.length) * 100}%"></i></div>
    <p class="overtittel">Spørsmål ${i + 1} av ${SP.length}</p>
    <h2>${esc(q.sp)}</h2>${q.hjelp ? `<p class="liten">${esc(q.hjelp)}</p>` : ''}
    <div class="valg">${q.valg.map((v, n) => `<button data-v="${n}"${svar[i] === n ? ' class="valgt"' : ''}>${esc(v.t)}</button>`).join('')}
    <button data-v="-1" class="vetikke${svar[i] === null ? ' valgt' : ''}">Vet ikke / blander</button></div>
    <div class="testnav">${i > 0 ? '<button id="tilbake" class="knapp">← Tilbake</button>' : ''}${svar.filter((v) => v != null).length >= MIN && i < SP.length - 1 ? '<button id="nok" class="knapp">Vis resultatet nå</button>' : ''}</div>
  </div>`;
  boks.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => {
    if (!startet) { startet = true; track('test-start'); }
    const v = Number(b.dataset.v); svar[i] = v < 0 ? null : v;
    if (i < SP.length - 1) { i++; showQ(); } else showResult();
  }));
  $('#tilbake')?.addEventListener('click', () => { i--; showQ(); });
  $('#nok')?.addEventListener('click', showResult);
  boks.scrollIntoView({ block: 'nearest' });
}

function shareText(top) {
  const o = OMR[top.s];
  return `Dialekttesten tror jeg kommer fra ${o.navn} (${Math.round(top.p * 100)} %) 🗺️\nHva tror den om deg?\n${location.origin}${BASE}/test/`;
}

function showResult() {
  const besvart = svar.filter((v) => v != null).length;
  if (besvart < MIN) {
    boks.innerHTML = `<div class="kort testkort"><h2>Litt for få svar</h2><p>Du har svart «vet ikke» på de fleste spørsmålene. Svar på minst ${MIN} for å få et resultat.</p><button id="igjen" class="knapp hoved">Prøv igjen</button></div>`;
    $('#igjen').addEventListener('click', restart); return;
  }
  const res = scores(), top = res[0], o = OMR[top.s];
  const land = {}; for (const r of res) land[OMR[r.s].land] = (land[OMR[r.s].land] || 0) + r.p;
  const topLand = Object.entries(land).sort((a, b) => b[1] - a[1])[0];
  boks.dataset.fase = 'resultat';
  boks.innerHTML = `<div class="kort resultat testresultat">
    <p class="overtittel">Dialekttesten tror du kommer fra</p>
    <p class="stor">${esc(o.navn)}</p>
    <p class="liten">${Math.round(top.p * 100)} % sannsynlighet ut fra ${besvart} svar. ${esc(LAND[topLand[0]])} samlet: ${Math.round(topLand[1] * 100)} %.</p>
    <ol class="sannsynlig">${res.slice(0, 5).map((r) => `<li><a href="${BASE}/dialekt/${r.s}/">${esc(OMR[r.s].navn)}</a><span class="stolpe"><i style="width:${Math.max(2, r.p * 100)}%"></i></span><b>${Math.round(r.p * 100)} %</b></li>`).join('')}</ol>
    <pre class="deletekst">${esc(shareText(top))}</pre>
    <button id="del" class="knapp hoved">Del resultatet</button>
    <p class="kopiert" id="kopiert" hidden>Kopiert! Lim inn i familiechatten.</p>
    <p><a href="${BASE}/dialekt/${top.s}/">Les om dialekten ${esc(o.i)}</a> · <button id="igjen" class="lenkeknapp">Ta testen på nytt</button></p>
  </div>
  <div class="cta"><b>Hører du forskjell på dialektene?</b><p>Hver dag får du fem korte lydklipp av ekte nordmenn. Trykk på kartet der du tror de kommer fra.</p><a class="knapp hoved" href="${BASE}/">Spill dagens Kor e du frå?</a></div>`;
  const kart = $('#testkart');
  kart.hidden = false;
  const pmax = top.p;
  kart.querySelectorAll('[data-omr]').forEach((c) => { const p = res.find((r) => r.s === c.dataset.omr).p; c.style.opacity = (0.08 + 0.92 * (p / pmax)).toFixed(2); c.classList.toggle('topp1', c.dataset.omr === top.s); });
  boks.after(kart);
  $('#del').addEventListener('click', () => share(shareText(top)));
  $('#igjen').addEventListener('click', restart);
  boks.scrollIntoView({ block: 'start' });
  track('test-ferdig');
}

async function share(text) {
  track('test-del');
  if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text }); return; } catch {} }
  try { await navigator.clipboard.writeText(text); } catch {
    const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); try { document.execCommand('copy'); } catch {} t.remove();
  }
  $('#kopiert').hidden = false;
}

function restart() { i = 0; svar = []; $('#testkart').hidden = true; showQ(); }

$('#start').addEventListener('click', showQ);
