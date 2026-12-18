// Fritt spill: fem tilfeldige stemmer fra tidligere dager, fra hele landet eller én landsdel.
import { dayNumber } from './dag.js';
import { $, store, track, erSpilt, hentSpillfil, videreKort, tellOpp } from './felles.js';
import { fmt, sum, tittel, velgFem, spillbare, LAND, MAKS } from './logikk.js';
import { Runde } from './runde.js';
import { tilResultat } from './deling.js';

const today = Math.max(1, dayNumber());
const brukt = new Set();
let klipp = [], land = 'alle', runde;
const navn = (l) => (l === 'alle' ? 'Hele landet' : LAND[l].navn);

function visValg() {
  const best = store.get('kd:fritt', {});
  $('#velg-land').innerHTML = ['alle', ...Object.keys(LAND)].map((l) => {
    const n = l === 'alle' ? klipp.length : klipp.filter((k) => k.land === l).length, nok = n >= 5;
    return `<button class="knapp${l === 'alle' ? ' hoved' : ''}" data-land="${l}"${nok ? '' : ' disabled'}><b>${navn(l)}</b><small>${!nok ? 'Kommer når vi har fem stemmer' : best[l] > 0 ? `Rekord: ${fmt(best[l])}` : `${n} stemmer`}</small></button>`;
  }).join('');
  vis(false);
}
function vis(spill) {
  $('#velg').hidden = spill;
  for (const s of ['#spill', '#prikker', '#status']) $(s).hidden = !spill;
  scrollTo(0, 0);
}

function start(l) {
  const fem = velgFem(klipp, land = l, brukt);
  if (!fem) return;
  fem.forEach((k) => brukt.add(k.id));
  $('#hvor').textContent = navn(land);
  vis(true);
  runde ||= new Runde({ onGjett: (i) => { if (i === 4) track('fritt-ferdig'); }, onFerdig: resultat });
  track('fritt-start');
  runde.start(fem, [], land === 'alle' ? null : klipp.filter((k) => k.land === land).map((k) => [k.lon, k.lat]));
}

function resultat() {
  const p = sum(runde.guesses), t = tittel(p), best = store.get('kd:fritt', {}), forrige = best[land] || 0;
  if (p > forrige) store.set('kd:fritt', { ...best, [land]: p });
  const rekord = p <= forrige ? `Rekorden din her er <b>${fmt(forrige)}</b>.` : forrige ? `<b>Ny rekord!</b> Den forrige var ${fmt(forrige)}.` : '<b>Første rekord er satt.</b> Klarer du å slå den?';
  $('#sammendrag').innerHTML = `
    <section class="kort resultat" aria-labelledby="restittel">
      ${runde.ruter(true)}
      <p class="stor"><span id="teller" aria-hidden="true">${fmt(p)}</span><span class="sr">${fmt(p)}</span> <small>av ${fmt(MAKS)} poeng</small></p>
      <h2 class="restittel" id="restittel" tabindex="-1">${t.navn}</h2><p class="undertittel">${t.under}</p>
      <p class="duell${p > forrige ? ' seier' : ''}">${rekord}</p>
      <div class="deleknapper"><button id="igjen" class="knapp hoved">Fem nye stemmer</button><button id="bytt" class="knapp">Bytt område</button></div>
    </section>
    ${videreKort({ her: 'fritt', today })}
    ${runde.fasitliste('Stemmene du hørte')}`;
  $('#igjen').addEventListener('click', () => start(land));
  $('#bytt').addEventListener('click', visValg);
  tellOpp($('#teller'), p);
  tilResultat($('#restittel'));
  $('#opplest').textContent = `Ferdig. ${fmt(p)} av ${fmt(MAKS)} poeng.`;
}

try {
  klipp = spillbare((await hentSpillfil()).klipp, today, erSpilt(today - 1));
  $('#velg-land').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) start(b.dataset.land); });
  visValg();
} catch {
  $('#velg-land').innerHTML = '<p>Klarte ikke å hente stemmene. Last siden på nytt.</p>';
}
