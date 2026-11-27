// Kor e du frå? – dagens spill
import { NorgesKart } from './kart.js';
import { distanceKm } from './proj.js';
import { SITE, BASE } from './config.js';
import { dayNumber, points, square } from './dag.js';

const $ = (s, r = document) => r.querySelector(s);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const fmt = (n) => n.toLocaleString('nb-NO');
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const track = (name) => { try { window.goatcounter?.count({ path: 'hendelse/' + name, title: name, event: true }); } catch {} };

const today = Math.max(1, dayNumber());
const params = new URLSearchParams(location.search);
const dayN = Math.min(Math.max(1, Number(params.get('dag')) || today), today);
const isToday = dayN === today;
const key = `kd:dag:${dayN}`;

let day, state, round = 0, kart, audio, picked = null;

async function init() {
  try {
    const res = await fetch(`${BASE}/data/dag/${dayN}.json`, { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    day = await res.json();
  } catch {
    $('#spill').innerHTML = `<div class="kort melding"><h2>Dagens klipp er ikke klare ennå</h2><p>Prøv igjen om litt.</p></div>`;
    return;
  }
  state = store.get(key, { guesses: [] });
  $('#dagnr').textContent = `#${dayN}`;
  $('#dato').textContent = new Date(day.date + 'T12:00:00').toLocaleDateString('nb-NO', { weekday: 'long', day: 'numeric', month: 'long' });
  if (!isToday) $('#arkivmerke').hidden = false;
  kart = new NorgesKart($('#kart'), { onPick: (ll) => { picked = ll; updateButton(); } });
  audio = new Audio();
  audio.preload = 'auto';
  bindControls();
  if (state.guesses.length >= day.klipp.length) return showSummary();
  round = state.guesses.length;
  showRound();
}

function bindControls() {
  $('#spill-av').addEventListener('click', togglePlay);
  $('#zoom-inn').addEventListener('click', () => kart.zoom(1 / 1.6));
  $('#zoom-ut').addEventListener('click', () => kart.zoom(1.6));
  $('#zoom-hele').addEventListener('click', () => kart.reset());
  $('#gjett').addEventListener('click', submitGuess);
  $('#neste').addEventListener('click', () => { round++; round >= day.klipp.length ? showSummary() : showRound(); });
  audio.addEventListener('timeupdate', progress);
  audio.addEventListener('play', () => setPlaying(true));
  audio.addEventListener('pause', () => setPlaying(false));
  audio.addEventListener('ended', () => { setPlaying(false); progress(); $('#spiller').classList.add('hort'); });
  audio.addEventListener('error', () => { $('#lydstatus').textContent = 'Klarte ikke å spille av lyden. Prøv igjen.'; });
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input,textarea')) return;
    if (e.key === ' ' && $('#spill').dataset.fase === 'gjett') { e.preventDefault(); togglePlay(); }
    if (e.key === 'Enter' && !$('#gjett').disabled && $('#spill').dataset.fase === 'gjett') submitGuess();
  });
}

function setPlaying(on) {
  $('#spiller').classList.toggle('spiller', on);
  $('#spill-av').setAttribute('aria-label', on ? 'Pause' : 'Spill av klippet');
  $('#lydstatus').textContent = on ? 'Lytt …' : audio.currentTime > 0 && !audio.ended ? 'Pause' : 'Trykk for å høre igjen';
}
function progress() {
  const d = audio.duration || day.klipp[round].sek || 1;
  $('#spiller').style.setProperty('--p', Math.min(1, audio.currentTime / d));
}
function togglePlay() {
  if (audio.paused) { if (audio.ended) audio.currentTime = 0; audio.play().catch(() => { $('#lydstatus').textContent = 'Trykk på knappen for å spille av'; }); track('spill-av'); }
  else audio.pause();
}

function renderDots() {
  $('#prikker').innerHTML = day.klipp.map((_, i) => {
    const g = state.guesses[i];
    return `<span class="prikk${i === round ? ' na' : ''}${g ? ' ferdig' : ''}" title="Klipp ${i + 1}">${g ? square(g.p) : i + 1}</span>`;
  }).join('');
  const sum = state.guesses.reduce((a, g) => a + g.p, 0);
  $('#poengsum').textContent = fmt(sum);
}

function showRound() {
  const k = day.klipp[round];
  $('#spill').dataset.fase = 'gjett';
  $('#runde').textContent = `Klipp ${round + 1} av ${day.klipp.length}`;
  $('#fasit').hidden = true;
  $('#gjett').hidden = false;
  $('#spiller').classList.remove('hort');
  audio.pause();
  audio.src = k.mp3;
  audio.load();
  setPlaying(false); // load() kan svelge pause-hendelsen fra forrige klipp
  $('#spiller').style.setProperty('--p', 0);
  $('#lengde').textContent = `${Math.round(k.sek)} sek`;
  $('#lydstatus').textContent = round === 0 ? 'Trykk for å høre hvem som snakker' : 'Trykk for å høre neste stemme';
  picked = null;
  kart.locked = false; kart.clear(); kart.reset();
  updateButton();
  renderDots();
  // forhåndslast neste klipp
  const next = day.klipp[round + 1]; if (next) fetch(next.mp3).catch(() => {});
}

function updateButton() {
  const b = $('#gjett');
  b.disabled = !picked;
  b.textContent = picked ? 'Her kommer hen fra!' : 'Trykk på kartet der du tror hen kommer fra';
}

function submitGuess() {
  if (!picked) return;
  const k = day.klipp[round];
  const [lon, lat] = picked;
  const km = Math.round(distanceKm(lat, lon, k.lat, k.lon));
  const p = points(km);
  state.guesses[round] = { lon: +lon.toFixed(3), lat: +lat.toFixed(3), km, p };
  store.set(key, state);
  if (round === day.klipp.length - 1) finishDay();
  track(`gjett-${round + 1}`);
  kart.locked = true;
  kart.showAnswer(k.lon, k.lat, picked, k.kommuneVis);
  $('#spill').dataset.fase = 'fasit';
  $('#gjett').hidden = true;
  const msg = km <= 25 ? 'Midt i blinken!' : p >= 4000 ? 'Veldig nære!' : p >= 2500 ? 'Godt gjettet.' : p >= 1000 ? 'Ikke så langt unna.' : 'Den var vanskelig.';
  $('#fasit-innhold').innerHTML = `
    <p class="treff">${msg}</p>
    <h2>${esc(k.kommuneVis)}${k.omrNavn !== k.kommune ? ` <small>${esc(k.omrNavn)}</small>` : ''}</h2>
    <p class="tall"><b>${fmt(km)} km</b> unna · <b>${fmt(p)}</b> poeng</p>
    <details class="sagt"><summary>Hva sa hen?</summary><p>«${esc(k.tekst)}»</p><p class="liten">Omtrent slik det ble sagt, skrevet på bokmål av Språkbanken.</p></details>
    <p class="liten"><a href="${BASE}/dialekt/${k.omr}/">Les om dialekten ${esc(k.omrI)}</a></p>`;
  $('#neste').textContent = round === day.klipp.length - 1 ? 'Se resultatet' : 'Neste stemme →';
  $('#fasit').hidden = false;
  renderDots();
  $('#neste').focus({ preventScroll: true });
  if (matchMedia('(max-width: 820px)').matches) $('#fasit').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function finishDay() {
  if (!isToday) return;
  const s = store.get('kd:rekke', { last: 0, streak: 0, best: 0, played: 0 });
  if (s.last === dayN) return;
  s.streak = s.last === dayN - 1 ? s.streak + 1 : 1;
  s.best = Math.max(s.best, s.streak); s.last = dayN; s.played++;
  store.set('kd:rekke', s);
}

function shareText() {
  const sum = state.guesses.reduce((a, g) => a + g.p, 0);
  const max = day.klipp.length * 5000;
  const worst = state.guesses.reduce((w, g, i) => (g.km > (w?.km ?? -1) ? { ...g, i } : w), null);
  const miss = worst && worst.p < 4000 ? `Bommet på ${day.klipp[worst.i].kort} med ${fmt(worst.km)} km` : 'Traff alle fem!';
  return `Kor e du frå? #${dayN} 🎯 ${fmt(sum)}/${fmt(max)}\n${state.guesses.map((g) => square(g.p)).join('')}\n${miss}\n${location.origin}${BASE}/dag/${dayN}/`;
}

function showSummary() {
  audio?.pause();
  $('#spill').dataset.fase = 'ferdig';
  round = day.klipp.length;
  renderDots();
  $('#runde').textContent = 'Ferdig';
  const sum = state.guesses.reduce((a, g) => a + g.p, 0);
  const s = store.get('kd:rekke', { streak: 0, best: 0, played: 0 });
  kart.showAll(day.klipp.map((k, i) => ({ lon: k.lon, lat: k.lat, glon: state.guesses[i]?.lon, glat: state.guesses[i]?.lat, nr: i + 1 })));
  const rows = day.klipp.map((k, i) => {
    const g = state.guesses[i];
    return `<li><span class="nr">${i + 1}</span><span class="hvor"><b>${esc(k.kommuneVis)}</b> <a href="${BASE}/dialekt/${k.omr}/">${esc(k.omrNavn)}</a></span><span class="res">${square(g.p)} ${fmt(g.km)} km · ${fmt(g.p)}</span><button class="lytt" data-mp3="${k.mp3}" aria-label="Hør klipp ${i + 1} igjen">▶</button></li>`;
  }).join('');
  $('#sammendrag').innerHTML = `
    <div class="kort resultat">
      <p class="overtittel">Kor e du frå? #${dayN}</p>
      <p class="stor">${fmt(sum)} <small>av ${fmt(day.klipp.length * 5000)} poeng</small></p>
      ${isToday ? `<p class="liten">Dager på rad: <b>${s.streak}</b> · Beste rekke: <b>${s.best}</b></p>` : '<p class="liten">Arkivspill teller ikke på dager på rad.</p>'}
      <pre class="deletekst">${esc(shareText())}</pre>
      <button id="del" class="knapp hoved">Del resultatet</button>
      <p class="kopiert" id="kopiert" hidden>Kopiert! Lim inn i familiechatten.</p>
      ${isToday ? `<p class="liten">Fem nye stemmer kommer ved midnatt. <a href="${BASE}/arkiv/">Spill tidligere dager</a></p>` : `<p><a class="knapp" href="${BASE}/">Spill dagens</a> <a class="knapp" href="${BASE}/arkiv/">Arkivet</a></p>`}
    </div>
    <div class="kort"><h2>Dagens stemmer</h2><ul class="fasitliste">${rows}</ul></div>
    <div class="kort kryss"><p><b>Hvor kommer du selv fra?</b> <a href="${BASE}/test/">Ta dialekttesten</a> – raske spørsmål om hvordan du snakker.</p></div>
    <div class="kort kryss"><p><b>Kjenner du Norge på bildene også?</b> Prøv <a href="https://tidsbilde.no/" rel="noopener">Tidsbilde</a> – fem gamle foto hver dag. Gjett når og hvor de er tatt.</p></div>`;
  $('#sammendrag').hidden = false;
  $('#del').addEventListener('click', share);
  $('#sammendrag').querySelectorAll('.lytt').forEach((b) => b.addEventListener('click', () => {
    if (!audio.paused && audio.src.endsWith(b.dataset.mp3)) { audio.pause(); return; }
    audio.src = b.dataset.mp3; audio.play().catch(() => {});
  }));
  track('ferdig');
}

async function share() {
  const text = shareText();
  track('del');
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ text }); return; } catch {}
  }
  try { await navigator.clipboard.writeText(text); } catch {
    const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); try { document.execCommand('copy'); } catch {} t.remove();
  }
  $('#kopiert').hidden = false;
}

init();
