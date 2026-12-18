// «Din statistikk»: regnes ut i nettleseren fra lagrede runder. Brukes i resultatet og på /arkiv/.
import { $, store, lesDag, hentSpillfil } from './felles.js';
import { dayNumber } from './dag.js';
import { regnStatistikk, fmt, LAND } from './logikk.js';

export async function visStatistikk(vert) {
  const today = dayNumber();
  const dager = store.nokler('kd:dag:').map((k) => Number(k.slice(7))).filter((n) => Number.isInteger(n) && n > 0 && n <= today).map((n) => ({ n, guesses: lesDag(n).guesses }));
  // Eldre runder mangler landsdel i lagringen, så den slås opp i lista over tidligere klipp
  let oppslag = new Map();
  if (dager.some((d) => d.guesses.some((g) => !g.l))) {
    try { oppslag = new Map((await hentSpillfil()).klipp.map((k) => [`${k.dag}:${k.nr}`, k.land])); } catch {}
  }
  const s = regnStatistikk(dager, (n, i) => oppslag.get(`${n}:${i}`), store.get('kd:rekke', null), today);
  if (!s.antall) return;
  const boks = (tall, navn) => `<div><dt>${navn}</dt><dd>${tall}</dd></div>`;
  const topp = s.land[0];
  vert.innerHTML = `<h2>Din statistikk</h2><dl class="tallrad">${boks(s.antall, s.antall === 1 ? 'runde' : 'runder')}${boks(fmt(s.snitt), 'poeng i snitt')}${boks(fmt(s.beste.p), `beste (#${s.beste.n})`)}${boks(s.rad, 'dager på rad')}${boks(s.lengst, 'lengste rekke')}</dl>
<p>${topp ? `Du treffer best <b>${LAND[topp.land].i}</b>: ${fmt(topp.snitt)} poeng i snitt per stemme.` : 'Spill noen runder til, så ser du hvilken landsdel du treffer best.'}</p><p class="liten">Lagres bare i denne nettleseren.</p>`;
  vert.hidden = false;
}

// På /arkiv/ lastes fila direkte
if ($('#arkivstatistikk')) visStatistikk($('#arkivstatistikk'));
