// Nord eller sør? Hør to stemmer og velg hvem som kommer lengst nord. Fortsett til du bommer.
import { BASE } from './config.js';
import { dayNumber } from './dag.js';
import { $, store, esc, track, erSpilt, hentSpillfil, videreKort, tellOpp } from './felles.js';
import { fmt, velgPar, kmNord, spillbare, radTittel, radTekst, lesRadUtfordring } from './logikk.js';
import { deleknapper, bindDeling, tilResultat } from './deling.js';
import { lagBilde } from './bilde.js';
import { NorgesKart } from './kart.js';

const today = Math.max(1, dayNumber());
const utf = lesRadUtfordring(location.hash);
const NAVN = ['A', 'B'];
const audio = new Audio(); audio.preload = 'auto';
const kort = [...document.querySelectorAll('.ns-stemme')];
const rot = $('#ns');
const brukt = new Set();
let klipp = [], par, rad = 0, startet = false, na = -1, kjede = false, kart;
let hort = [false, false];
const rekord = () => store.get('kd:nordsor', {}).rekord || 0;

function spill(i, begge = false) {
  if (na === i && !audio.paused && !begge) { audio.pause(); return; }
  if (na !== i || begge || audio.ended) { if (na !== i) { audio.src = par[i].mp3; na = i; } audio.currentTime = 0; }
  if (audio.error) audio.load(); // etter en nettfeil må fila hentes på nytt
  kjede = begge;
  if (!startet) { startet = true; track('nordsor-start'); }
  audio.play().catch((e) => { if (e?.name !== 'AbortError') lydfeil(); });
}
function lydfeil() { $('#ns-svar').textContent = 'Klarte ikke å spille av lyden. Trykk en gang til.'; hort = [true, true]; knapper(); }
audio.addEventListener('play', () => { if (rot.dataset.fase === 'lytt') $('#ns-svar').textContent = ''; kort.forEach((k, i) => k.classList.toggle('spiller', i === na)); hort[na] = true; knapper(); });
audio.addEventListener('pause', () => kort.forEach((k) => k.classList.remove('spiller')));
audio.addEventListener('ended', () => { kort.forEach((k) => k.classList.remove('spiller')); if (kjede && na === 0) spill(1); kjede = false; });
audio.addEventListener('timeupdate', () => kort[na]?.style.setProperty('--p', Math.min(1, audio.currentTime / (audio.duration || 1))));
audio.addEventListener('error', () => { if (na >= 0) lydfeil(); });

// Svarknappene åpnes når begge stemmene er påbegynt
function knapper() {
  const klar = hort[0] && hort[1] && rot.dataset.fase === 'lytt';
  kort.forEach((k) => { $('.ns-velg', k).disabled = !klar; });
}
function tall() { $('#ns-rad').textContent = rad; $('#ns-rekord').textContent = Math.max(rad, rekord()); }

function nyttPar() {
  par = velgPar(klipp, rad, brukt);
  par.forEach((k) => brukt.add(k.id));
  audio.pause(); na = -1; hort = [false, false]; kjede = false;
  rot.dataset.fase = 'lytt';
  kort.forEach((k) => { k.classList.remove('nordligst', 'bom'); k.style.setProperty('--p', 0); $('.ns-fasit', k).textContent = ''; });
  $('#ns-svar').textContent = ''; $('#ns-resultat').innerHTML = '';
  tall(); knapper();
}

function svar(i) {
  if (rot.dataset.fase !== 'lytt' || !hort[0] || !hort[1]) return;
  const nord = par[0].lat > par[1].lat ? 0 : 1, riktig = i === nord;
  audio.pause(); kjede = false;
  rot.dataset.fase = riktig ? 'svar' : 'slutt';
  knapper();
  kort.forEach((k, j) => { k.classList.toggle('nordligst', j === nord); k.classList.toggle('bom', !riktig && j === i); $('.ns-fasit', k).innerHTML = `<b>${esc(par[j].kommuneVis)}</b> <a href="${BASE}/dialekt/${par[j].omr}/">${esc(par[j].omrNavn)}</a>`; });
  const fakta = `${NAVN[nord]} kommer fra ${par[nord].kommuneVis}, ${fmt(kmNord(...par))} km lenger nord enn ${par[1 - nord].kommuneVis}.`;
  $('#ns-svar').textContent = `${riktig ? 'Riktig!' : 'Der var det slutt.'} ${fakta}`;
  kart ||= new NorgesKart($('#ns-kart'));
  kart.svg.setAttribute('aria-label', 'Kart som viser hvor de to stemmene kommer fra');
  kart.showAll(par.map((k, j) => ({ lon: k.lon, lat: k.lat, merke: NAVN[j] })));
  if (riktig) { rad++; tall(); $('#ns-neste').focus({ preventScroll: true }); } else slutt();
}

function slutt() {
  const forrige = rekord(), t = radTittel(rad), ny = rad > forrige;
  if (ny) store.set('kd:nordsor', { rekord: rad });
  track('nordsor-ferdig');
  const duell = utf == null ? '' : rad > utf ? `<p class="duell seier"><b>Du slo utfordringen!</b> ${rad} mot ${utf} på rad.</p>` : `<p class="duell"><b>${rad === utf ? 'Helt likt!' : 'Ikke helt denne gangen.'}</b> ${rad} mot ${utf} på rad.</p>`;
  $('#ns-resultat').innerHTML = `
    <section class="kort resultat" aria-labelledby="restittel">
      <p class="stor"><span id="teller" aria-hidden="true">${rad}</span><span class="sr">${rad}</span> <small>på rad${ny ? ' · ny rekord!' : ` · rekord ${forrige}`}</small></p>
      <h2 class="restittel" id="restittel" tabindex="-1">${t.navn}</h2><p class="undertittel">${t.under}</p>
      ${duell}${deleknapper()}
      <button id="ns-igjen" class="knapp bred">Prøv igjen</button>
    </section>`;
  $('#ns-videre').innerHTML = videreKort({ her: 'nordsor', today });
  const n = rad;
  bindDeling({
    text: radTekst({ rad: n, url: location.origin + BASE }), filnavn: 'nord-eller-sor.png',
    lagBilde: () => lagBilde({ overtittel: 'Nord eller sør?', stort: String(n), enhet: 'riktige på rad', tittel: t.navn, oppfordring: 'Hører du hvem som kommer lengst nord?' }),
    onDel: () => track('nordsor-del'),
  });
  $('#ns-igjen').addEventListener('click', () => { rad = 0; startet = false; nyttPar(); $('#ns-videre').innerHTML = ''; scrollTo(0, 0); spill(0, true); });
  tellOpp($('#teller'), rad, 500);
  tilResultat($('#restittel'));
}

try {
  klipp = spillbare((await hentSpillfil()).klipp, today, erSpilt(today - 1));
  if (!velgPar(klipp, 0)) throw new Error('for få klipp');
  if (utf != null) { $('#utfordret').innerHTML = `Du er utfordret: <b>klar mer enn ${utf} på rad</b>`; $('#utfordret').hidden = false; }
  $('#ns-begge').addEventListener('click', () => spill(0, true));
  $('#ns-neste').addEventListener('click', () => { nyttPar(); spill(0, true); });
  kort.forEach((k, i) => { $('.spillerknapp', k).addEventListener('click', () => spill(i)); $('.ns-velg', k).addEventListener('click', () => svar(i)); });
  nyttPar();
} catch {
  rot.innerHTML = '<div class="kort melding"><h2>Stemmene er ikke klare ennå</h2><p>Prøv igjen om litt.</p></div>';
}
