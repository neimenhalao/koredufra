// Duell: to spillere på samme skjerm. Begge setter nål for samme stemme, og den nærmeste får poenget.
import { BASE } from './config.js';
import { dayNumber } from './dag.js';
import { distanceKm } from './proj.js';
import { $, esc, store, track, erSpilt, hentSpillfil, videreKort } from './felles.js';
import { fmt, velgFem, spillbare, duellVinner, duellUtfall, duellTittel, duellTekst, duellNavn } from './logikk.js';
import { Runde } from './runde.js';
import { deleknapper, bindDeling, tilResultat } from './deling.js';
import { lagBilde } from './bilde.js';

const today = Math.max(1, dayNumber());
const brukt = new Set();
let klipp = [], navn = ['Spiller 1', 'Spiller 2'], kamp = 0, duell;
const prikk = (s) => `<i class="dl-prikk s${s + 1}" aria-hidden="true"></i>`;

class Duell extends Runde {
  start(fem) { this.res = []; super.start(fem); }

  // Den som begynner, bytter for hver stemme og for hver omkamp
  visKlipp() {
    this.tur = (this.nr + kamp) % 2; this.naaler = [null, null];
    super.visKlipp();
    this.nyTur();
    this.spillAv(); // alltid rett etter et trykk, så nettleseren tillater lyd
  }
  nyTur() {
    this.picked = null;
    this.kart.locked = false; this.kart.clear(); this.kart.reset();
    this.kart.spiller = `s${this.tur + 1}`; this.kart.bokstav = this.bokstav(this.tur);
    $('#spill').dataset.spiller = this.tur + 1;
    $('#kartinfo').textContent = this.naaler.some(Boolean) ? `Nåla til ${navn[1 - this.tur]} er skjult` : 'Zoom for flere navn';
    $('#opplest').textContent = `Nå gjetter ${navn[this.tur]}.`;
    this.knapp(); this.prikker();
  }
  // Forbokstaven på nåla, eller 1 og 2 når begge har samme
  bokstav(s) { const [a, b] = navn.map((n) => [...n][0].toUpperCase()); return a === b ? String(s + 1) : [a, b][s]; }

  knapp() {
    const b = $('#gjett');
    b.disabled = !this.picked;
    b.textContent = this.picked ? `Lås nåla til ${navn[this.tur]}` : `${navn[this.tur]}: trykk på kartet`;
  }
  prikker() {
    const { poeng } = duellUtfall(this.res);
    $('#prikker').innerHTML = this.klipp.map((_, i) => {
      const r = this.res[i];
      return `<span class="prikk${i === this.nr ? ' na' : ''}${r ? ` dl-${r.vinner == null ? 'likt' : `s${r.vinner + 1}`}` : ''}" title="Stemme ${i + 1}">${i + 1}</span>`;
    }).join('');
    $('#stilling').innerHTML = navn.map((n, s) => `<span class="dl-spiller s${s + 1}${this.fase === 'gjett' && this.tur === s ? ' tur' : ''}"><span class="dl-navn">${esc(n)}</span><b>${poeng[s]}</b></span>`).join('');
  }

  gjett() {
    if (!this.picked || this.fase !== 'gjett') return;
    const [lon, lat] = this.picked;
    this.naaler[this.tur] = [+lon.toFixed(3), +lat.toFixed(3)];
    if (!this.naaler[1 - this.tur]) { this.tur = 1 - this.tur; this.nyTur(); this.kart.svg.focus({ preventScroll: true }); return; }
    this.fasit();
  }

  fasit() {
    const i = this.nr, k = this.klipp[i], siste = i === this.klipp.length - 1;
    const km = this.naaler.map(([lon, lat]) => Math.round(distanceKm(lat, lon, k.lat, k.lon))), v = duellVinner(...km);
    this.res[i] = { km, vinner: v };
    this.kart.locked = true; this.fase = 'fasit'; delete $('#spill').dataset.spiller;
    $('#gjett').hidden = true; $('#kartinfo').textContent = k.kommuneVis;
    const msg = v == null ? 'Helt likt! Ett poeng til hver.' : `${navn[v]} var nærmest!`;
    $('#fasit-innhold').innerHTML = `
    <h2 class="dl-treff${v == null ? '' : ` s${v + 1}`}">${esc(msg)}</h2>
    <p class="dl-sted">Stemmen er fra <b>${esc(k.kommuneVis)}</b>${k.omrNavn !== k.kommune ? ` <small>${esc(k.omrNavn)}</small>` : ''}</p>
    <ul class="dl-km">${navn.map((n, s) => `<li${v === s ? ' class="vant"' : ''}>${prikk(s)}<span>${esc(n)}</span><b>${fmt(km[s])} km</b></li>`).join('')}</ul>`;
    // Under knappen, så stilling, kart og vinner får plass på én mobilskjerm
    $('.dl-mer')?.remove();
    $('#neste').insertAdjacentHTML('afterend', `<div class="dl-mer"><details class="sagt"><summary>Hva sa hen?</summary><p>«${esc(k.tekst)}»</p><p class="liten">Omtrent slik det ble sagt, skrevet på bokmål av Språkbanken.</p></details>
    <p class="liten"><a href="${BASE}/dialekt/${k.omr}/">Les om dialekten ${esc(k.omrI)}</a></p></div>`);
    $('#opplest').textContent = `${msg} Stemmen er fra ${k.kommuneVis}. ${navn[0]} bommet med ${fmt(km[0])} kilometer, ${navn[1]} med ${fmt(km[1])}.`;
    $('#neste').textContent = siste ? 'Se hvem som vant' : 'Neste stemme →';
    $('#fasit').hidden = false;
    this.kart.showDuell(k.lon, k.lat, this.naaler.map((ll, s) => ({ ll, klasse: `s${s + 1}`, bokstav: this.bokstav(s) })), k.kommuneVis);
    this.prikker();
    if (siste) track('duell-ferdig');
    $('#neste').focus({ preventScroll: true });
    scrollTo(0, 0);
  }
  oversikt() { return this.klipp.map((k, i) => ({ lon: k.lon, lat: k.lat, merke: i + 1, klasse: this.res[i].vinner == null ? '' : `s${this.res[i].vinner + 1}` })); }
}

function resultat() {
  const { res } = duell, u = duellUtfall(res), [a, b] = u.poeng, t = duellTittel(u, navn);
  $('#sammendrag').innerHTML = `
    <section class="kort resultat" aria-labelledby="restittel">
      <p class="dl-slutt"><span>${prikk(0)}${esc(navn[0])}</span><b>${a}–${b}</b><span>${prikk(1)}${esc(navn[1])}</span></p>
      <h2 class="restittel" id="restittel" tabindex="-1">${esc(t.navn)}</h2><p class="undertittel">${esc(t.under)}</p>
      <div class="deleknapper"><button id="omkamp" class="knapp hoved">Omkamp med nye stemmer</button></div>
      ${deleknapper('Del resultatet', '')}
      <button id="bytt" class="knapp bred">Bytt spillere</button>
    </section>
    ${videreKort({ her: 'duell', today })}
    <div class="kort stemmer"><h2>Stemme for stemme</h2><ul class="fasitliste">${duell.klipp.map((k, i) => `<li><span class="nr">${i + 1}</span><span class="hvor"><b>${esc(k.kommuneVis)}</b> <a href="${BASE}/dialekt/${k.omr}/">${esc(k.omrNavn)}</a></span><span class="res">${[0, 1].map((s) => `<span class="${res[i].vinner === s ? 'dl-best' : ''}">${prikk(s)}<span class="sr">${esc(navn[s])}: </span>${fmt(res[i].km[s])} km</span>`).join('<br>')}</span><button class="lytt" data-mp3="${k.mp3}" aria-label="Hør stemme ${i + 1} igjen">▶</button></li>`).join('')}</ul></div>`;
  const tekst = duellTekst({ utfall: u, navn, url: location.origin + BASE });
  bindDeling({
    text: tekst, filnavn: 'dialektduell.png', onDel: () => track('duell-del'),
    lagBilde: () => lagBilde({ overtittel: 'Dialektduell', stort: `${a}–${b}`, enhet: `${navn[0]} mot ${navn[1]}`, tittel: t.navn, oppfordring: 'Hvem av dere hører best?' }),
  });
  $('#omkamp').addEventListener('click', () => { kamp++; start(); });
  $('#bytt').addEventListener('click', () => { duell.audio.pause(); vis(false); });
  tilResultat($('#restittel'));
  $('#opplest').textContent = `${t.navn} ${a} mot ${b}.`;
}

function vis(spill) {
  $('#velg').hidden = spill;
  for (const s of ['#spill', '#prikker', '#stilling']) $(s).hidden = !spill;
  scrollTo(0, 0);
}
function start() {
  const fem = velgFem(klipp, 'alle', brukt);
  fem.forEach((k) => brukt.add(k.id));
  vis(true);
  duell ||= new Duell({ onFerdig: resultat });
  track('duell-start');
  duell.start(fem);
}

const felt = [$('#navn1'), $('#navn2')], lagret = store.get('kd:duell', {}).navn;
if (Array.isArray(lagret)) felt.forEach((f, i) => { f.value = typeof lagret[i] === 'string' ? lagret[i] : ''; });
try {
  klipp = spillbare((await hentSpillfil()).klipp, today, erSpilt(today - 1));
  if (klipp.length < 5) throw new Error('for få klipp');
  $('#navneskjema').addEventListener('submit', (e) => {
    e.preventDefault();
    document.activeElement?.blur(); // lukker tastaturet på mobil
    navn = duellNavn(felt.map((f) => f.value));
    store.set('kd:duell', { navn: felt.map((f) => f.value.trim()) });
    kamp = 0; start();
  });
  $('#dl-start').disabled = false; $('#dl-start').textContent = 'Start duellen';
} catch {
  $('#dl-start').textContent = 'Klarte ikke å hente stemmene. Last siden på nytt.';
}
