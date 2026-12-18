// Kor e du frå? – dagens spill og arkivdager
import { BASE } from './config.js';
import { dayNumber } from './dag.js';
import { $, store, track, lesDag, videreKort, tellOpp } from './felles.js';
import { fmt, sum, tittel, duell, delingstekst, lesUtfordring, sekTilMidnatt, klokke, MAKS } from './logikk.js';
import { Runde } from './runde.js';
import { deleknapper, bindDeling, tilResultat } from './deling.js';
import { lagBilde } from './bilde.js';
import { visStatistikk } from './statistikk.js';

const today = Math.max(1, dayNumber());
const params = new URLSearchParams(location.search);
const onsket = Math.floor(Number(params.get('dag'))) || today;
const dayN = Math.min(Math.max(1, onsket), today);
const isToday = dayN === today;
const key = `kd:dag:${dayN}`;
let state, runde;

async function init() {
  let day;
  try {
    const res = await fetch(`${BASE}/data/dag/${dayN}.json`, { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    day = await res.json();
  } catch {
    $('#spill').innerHTML = `<div class="kort melding"><h2>Dagens klipp er ikke klare ennå</h2><p>Prøv igjen om litt.</p></div>`;
    return;
  }
  state = lesDag(dayN);
  // Utfordringen gjelder bare dagen i lenken (?dag=N#p=18340)
  const p = params.has('dag') && onsket === dayN ? lesUtfordring(location.hash) : null;
  if (p != null && state.utf !== p) { state.utf = p; store.set(key, state); track('utfordret'); }
  state.utf = lesUtfordring(`#p=${state.utf}`); // det lagrede tallet sjekkes på samme måte
  if (state.utf != null && state.guesses.length < day.klipp.length) {
    $('#utfordret').innerHTML = `Du er utfordret: <b>slå ${fmt(state.utf)} poeng</b>`;
    $('#utfordret').hidden = false;
  }

  $('#dagnr').textContent = `#${dayN}`;
  $('#dato').textContent = new Date(day.date + 'T12:00:00').toLocaleDateString('nb-NO', { weekday: 'long', day: 'numeric', month: 'long' });
  if (!isToday) $('#arkivmerke').hidden = false;
  runde = new Runde({
    onSpill: () => track('spill-av'),
    onGjett: (i, guesses) => {
      state.guesses = guesses; store.set(key, state);
      track(`gjett-${i + 1}`);
      if (i === day.klipp.length - 1) { finishDay(); track('ferdig'); }
    },
    onFerdig: showSummary,
  });
  runde.start(day.klipp, state.guesses);
}

function finishDay() {
  if (!isToday) return;
  const s = { last: 0, streak: 0, best: 0, played: 0, ...store.get('kd:rekke', {}) };
  if (s.last === dayN) return;
  s.streak = s.last === dayN - 1 ? s.streak + 1 : 1;
  s.best = Math.max(s.best, s.streak); s.last = dayN; s.played++;
  store.set('kd:rekke', s);
}

function showSummary(nettopp) {
  const p = sum(state.guesses), t = tittel(p), d = state.utf != null ? duell(p, state.utf) : null;
  const s = store.get('kd:rekke', {}), rad = s.last === dayN ? s.streak : 0;
  $('#utfordret').hidden = true;
  $('#sammendrag').innerHTML = `
    <section class="kort resultat" aria-labelledby="restittel">
      ${runde.ruter(nettopp)}
      <p class="stor"><span id="teller" aria-hidden="true">${fmt(p)}</span><span class="sr">${fmt(p)}</span> <small>av ${fmt(MAKS)} poeng</small></p>
      <h2 class="restittel" id="restittel" tabindex="-1">${t.navn}</h2><p class="undertittel">${t.under}</p>
      ${d ? `<p class="duell${d.seier ? ' seier' : ''}"><b>${d.tekst}</b> ${d.under}</p>` : ''}
      ${deleknapper()}
      <div class="fakta">${isToday
    ? `${rad ? `<p><b>${rad}</b> ${rad === 1 ? 'dag' : 'dager'} på rad</p>` : ''}<p id="nedtelling"></p>`
    : '<p>Arkivspill teller ikke på dager på rad.</p>'}</div>
    </section>
    ${videreKort({ her: 'dag', dag: dayN, today })}
    ${runde.fasitliste(isToday ? 'Dagens stemmer' : `Stemmene i #${dayN}`)}
    <section class="kort statistikk" id="statistikk" hidden></section>
    <div class="kort kryss"><p><b>Kjenner du Norge på bildene også?</b> Prøv <a href="https://tidsbilde.no/" rel="noopener">Tidsbilde</a> – fem gamle foto hver dag. Gjett når og hvor de er tatt.</p></div>`;
  bindDeling({
    text: delingstekst({ dag: dayN, guesses: state.guesses, url: location.origin + BASE }),
    filnavn: `koredufra-${dayN}.png`,
    lagBilde: () => lagBilde({ overtittel: `Kor e du frå? #${dayN}`, stort: fmt(p), enhet: `av ${fmt(MAKS)} poeng`, tittel: t.navn, poeng: state.guesses.map((g) => g.p), oppfordring: 'Klarer du å slå meg?' }),
    onDel: () => track('del'),
  });
  if (nettopp) {
    tellOpp($('#teller'), p);
    tilResultat($('#restittel'));
    $('#opplest').textContent = `Ferdig. ${fmt(p)} av ${fmt(MAKS)} poeng. ${d ? d.tekst : ''}`;
  }
  if (isToday) nedtelling();
  visStatistikk($('#statistikk'));
}

function nedtelling() {
  const el = $('#nedtelling');
  let id;
  const tikk = () => {
    if (dayNumber() > dayN) { clearInterval(id); el.innerHTML = `<a class="knapp hoved" href="${BASE}/">Nye stemmer er klare</a>`; return; }
    el.innerHTML = `Nye stemmer om <b>${klokke(sekTilMidnatt())}</b>`;
  };
  id = setInterval(tikk, 1000); tikk();
}

init();
