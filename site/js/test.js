// Dialekttesten «Hvor kommer du fra?» – ett spørsmål av gangen, resultat med sannsynlighet per dialektområde.
// Ingenting lagres eller sendes: svarene finnes bare i minnet til siden lukkes. Området havner i en adresse bare når brukeren selv deler.
import { BASE } from './config.js';
import { scores, grunner, factor, OTHER } from './test-regn.js';
import { lagBilde } from './test-bilde.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const track = (name) => { try { window.goatcounter?.count({ path: 'hendelse/' + name, title: name, event: true }); } catch {} };
const pst = (p) => `${Math.min(99, Math.round(p * 100))} %`; // en lek blir aldri 100 % sikker
// «sier «eg», sier «ikkje»» → «sier «eg», «ikkje»»
const utenGjentak = (a) => a.map((f, n) => (n && f.startsWith('sier ') && a[n - 1].startsWith('sier ') ? f.slice(5) : f));
const liste = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' og ' + a.at(-1) : a[0]);
const { omr: OMR, land: LAND, sp: SP } = JSON.parse($('#testdata').textContent);
const SLUGS = Object.keys(OMR);
const MIN = 6;

let i = 0, svar = [], startet = false, bilde = null, bildeUrl = null, runde = 0;
const boks = $('#test'), side = $('main'), kart = $('#testkart');

// flytt fokus til overskriften, så tastatur og skjermleser følger med når innholdet byttes
function vis(sel) {
  const h = $(sel, boks); h.tabIndex = -1; h.focus({ preventScroll: true });
  const r = boks.getBoundingClientRect();
  if (r.top < 0 || r.bottom > innerHeight) window.scrollTo({ top: scrollY + r.top - 8, behavior: 'auto' });
}

function showQ() {
  const q = SP[i];
  boks.dataset.fase = side.dataset.fase = 'sporsmal';
  boks.innerHTML = `<div class="kort testkort">
    <div class="framdrift" aria-hidden="true"><i style="width:${(i / SP.length) * 100}%"></i></div>
    <p class="overtittel">Spørsmål ${i + 1} av ${SP.length}</p>
    <h2>${esc(q.sp)}</h2>${q.hjelp ? `<p class="liten">${esc(q.hjelp)}</p>` : ''}
    <div class="valg">${q.valg.map((v, n) => `<button data-v="${n}"${svar[i] === n ? ' class="valgt" aria-pressed="true"' : ''}>${esc(v.t)}</button>`).join('')}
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
  vis('h2');
}

// Svaret som passet dårligst med området, og hvor det er mer vanlig
function avvik(res, top) {
  let best = null;
  SP.forEach((q, n) => {
    if (svar[n] == null || factor(q, svar[n], top.s) > OTHER + 0.001) return;
    const o = q.valg[svar[n]].o;
    const her = res.find((r) => (o[r.s] ?? 0) >= 0.8); // det mest sannsynlige av områdene som har trekket
    const antall = Object.values(o).filter((w) => w >= 0.5).length;
    if (her && (!best || antall < best.antall)) best = { antall, s: her.s, f: q.valg[svar[n]].f };
  });
  return best;
}

function showResult() {
  const besvart = svar.filter((v) => v != null).length;
  boks.dataset.fase = side.dataset.fase = 'resultat';
  if (besvart < MIN) {
    boks.innerHTML = `<div class="kort testkort"><h2>Litt for få svar</h2><p>Du har svart «vet ikke» på de fleste spørsmålene. Svar på minst ${MIN} for å få et resultat.</p><button id="igjen" class="knapp hoved">Prøv igjen</button></div>`;
    $('#igjen').addEventListener('click', restart); vis('h2'); return;
  }
  const res = scores(SP, svar, SLUGS), top = res[0], o = OMR[top.s], denne = ++runde;
  const land = {}; for (const r of res) land[OMR[r.s].land] = (land[OMR[r.s].land] || 0) + r.p;
  const [landId, landP] = Object.entries(land).sort((a, b) => b[1] - a[1])[0];
  const hvorfor = grunner(SP, svar, top.s, SLUGS).map((g) => g.f);
  const sikkerhet = top.p >= 0.7 ? 'Testen er ganske sikker' : top.p >= 0.4 ? 'Testen heller mot' : 'Testen er i tvil, men gjetter på';
  const av = avvik(res, top);

  boks.innerHTML = `<div class="kort testresultat">
    <div class="res-topp"><div>
      <p class="overtittel">${sikkerhet}</p>
      <h2 class="stor${o.navn.length > 16 ? ' lang' : ''}">${esc(o.navn)}</h2>
      <p class="res-pst"><b>${pst(top.p)}</b> sannsynlig</p></div><div id="kartplass"></div></div>
    ${hvorfor.length ? `<p class="hvorfor">Du ${esc(liste(utenGjentak(hvorfor)))}. Det pekte hit.</p>` : ''}
    <button id="del" class="knapp hoved stor-knapp">Del resultatet</button>
    <p class="kopiert" id="kopiert" role="status" hidden></p>
    <h3>Andre mulige steder</h3>
    <ol class="sannsynlig" start="2">${res.slice(1, 3).map((r, n) => `<li><span class="plass">${n + 2}.</span><a href="${BASE}/dialekt/${r.s}/">${esc(OMR[r.s].navn)}</a><span class="stolpe"><i style="width:${Math.max(2, r.p * 100)}%"></i></span><b>${r.p < 0.01 ? 'under 1 %' : pst(r.p)}</b></li>`).join('')}</ol>
    <p class="liten">${esc(LAND[landId])} til sammen: ${pst(landP)}. Regnet ut fra ${besvart} svar.</p>
    ${av ? `<p class="avvik"><b>Ett svar stakk seg ut:</b> Du ${esc(av.f)}. Det er mer vanlig ${esc(OMR[av.s].i)}. Kanskje noen i familien er derfra?</p>` : ''}
    <div class="testnav"><a class="knapp" href="${BASE}/dialekt/${top.s}/">Hør dialekten ${esc(o.i)}</a><button id="igjen" class="knapp">Ta testen på nytt</button></div>
    <div class="bildeboks" id="bildeboks" hidden><img id="bildevis" alt="Delingsbilde: Dialekttesten tror jeg kommer fra ${esc(o.navn)}, ${pst(top.p)}" width="1080" height="1080"><a id="lagre" class="knapp" download="dialekttesten-${top.s}.png">Last ned bildet</a></div>
    <p class="liten">Svarene dine er ikke lagret. Deler du, viser lenken området, men ikke svarene.</p>
  </div>
  <div class="cta"><b>Hører du forskjell på dialektene?</b><p>Hver dag får du fem korte lydklipp av ekte nordmenn. Trykk på kartet der du tror de kommer fra.</p><a class="knapp hoved" href="${BASE}/">Spill dagens Kor e du frå?</a></div>`;

  $('#kartplass').append(kart); kart.hidden = false;
  const rp = Object.fromEntries(res.map((r) => [r.s, r.p]));
  const punkt = [...kart.querySelectorAll('[data-omr]')];
  punkt.forEach((c) => {
    const p = rp[c.dataset.omr], er = c.dataset.omr === top.s;
    c.style.opacity = er ? 1 : (0.12 + 0.88 * Math.min(1, p / top.p)).toFixed(2);
    c.setAttribute('r', er ? 34 : 18); c.classList.toggle('topp1', er);
  });
  punkt.filter((c) => c.classList.contains('topp1')).forEach((c) => c.parentNode.append(c)); // øverst i kartet

  // Bildet lages nå, ikke ved trykket: Safari på iPhone godtar bare deling rett etter et trykk.
  bilde = null;
  lagBilde({ kart, navn: o.navn, prosent: pst(top.p), neste: res.slice(1, 3).filter((r) => r.p >= 0.01).map((r) => [OMR[r.s].navn, pst(r.p)]), rp, topp: top.s }).then((blob) => {
    if (!blob || denne !== runde) return;
    try { bilde = new File([blob], `dialekttesten-${top.s}.png`, { type: 'image/png' }); } catch {}
    if (bildeUrl) URL.revokeObjectURL(bildeUrl);
    bildeUrl = URL.createObjectURL(blob);
    const img = $('#bildevis'); if (!img) return;
    img.src = bildeUrl; $('#lagre').href = bildeUrl; $('#bildeboks').hidden = false;
  }).catch(() => {});

  $('#del').addEventListener('click', () => del(top, o));
  $('#igjen').addEventListener('click', restart);
  vis('h2');
  track('test-ferdig');
}

async function del(top, o) {
  track('test-del');
  const url = `${location.origin}${BASE}/test/${top.s}/`;
  const tekst = `Dialekttesten tror jeg kommer fra ${o.navn} (${pst(top.p)}) 🗺️\nHva tror den om deg?`;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    const medBilde = { files: [bilde], text: `${tekst}\n${url}` };
    try {
      if (bilde && navigator.canShare?.(medBilde)) await navigator.share(medBilde);
      else await navigator.share({ text: tekst, url });
      return;
    } catch (e) { if (e.name === 'AbortError') return; } // brukeren lukket delingsmenyen
  }
  const ut = `${tekst}\n${url}`;
  let ok = true;
  try { await navigator.clipboard.writeText(ut); } catch {
    const t = document.createElement('textarea'); t.value = ut; t.style.position = 'fixed'; document.body.append(t); t.select();
    try { ok = document.execCommand('copy'); } catch { ok = false; } t.remove();
  }
  const k = $('#kopiert');
  k.textContent = ok ? 'Kopiert! Lim inn i familiechatten.' : `Kopier denne lenken: ${url}`;
  k.hidden = false;
}

function restart() { i = 0; svar = []; runde++; bilde = null; kart.hidden = true; boks.after(kart); showQ(); }

$('#start').addEventListener('click', showQ);
if (location.hash === '#start') { history.replaceState(null, '', location.pathname); showQ(); } // fra delingssidene
