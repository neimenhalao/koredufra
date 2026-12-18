// Kartrunden: lytt, sett nål, se fasit. Brukes av dagens spill (app.js), Fritt spill (fritt.js) og Duell (duell.js).
import { NorgesKart } from './kart.js';
import { distanceKm, project } from './proj.js';
import { BASE } from './config.js';
import { points, square } from './dag.js';
import { $, esc, rolig } from './felles.js';
import { fmt, sum } from './logikk.js';

export class Runde {
  // onGjett(i, guesses): etter hvert svar. onFerdig(nettopp): når resultatet skal vises. onSpill: ved avspilling.
  constructor({ onGjett, onFerdig, onSpill }) {
    Object.assign(this, { onGjett, onFerdig, onSpill, klipp: [], guesses: [], nr: 0, picked: null });
    this.kart = new NorgesKart($('#kart'), { onPick: (ll) => { this.picked = ll; this.knapp(); $('#kartinfo').textContent = this.kart.beskrivNaal(); } });
    const audio = this.audio = new Audio(); audio.preload = 'auto';
    $('#spill-av').addEventListener('click', () => this.spillAv());
    $('#zoom-inn').addEventListener('click', () => this.kart.zoom(1 / 1.6));
    $('#zoom-ut').addEventListener('click', () => this.kart.zoom(1.6));
    $('#zoom-hele').addEventListener('click', () => this.kart.reset());
    $('#gjett').addEventListener('click', () => this.gjett());
    $('#neste').addEventListener('click', () => { this.nr++; this.nr >= this.klipp.length ? this.ferdig(true) : (this.visKlipp(), scrollTo(0, 0)); });
    audio.addEventListener('timeupdate', () => this.framdrift());
    audio.addEventListener('play', () => this.spiller(true));
    audio.addEventListener('pause', () => this.spiller(false));
    audio.addEventListener('ended', () => { this.spiller(false); this.framdrift(); $('#spiller').classList.add('hort'); });
    audio.addEventListener('error', () => { $('#lydstatus').textContent = 'Klarte ikke å spille av lyden. Prøv igjen.'; });
    document.addEventListener('keydown', (e) => {
      if (e.target.closest?.('input,textarea,select,button,a,summary') || this.fase !== 'gjett') return;
      if (e.key === ' ') { e.preventDefault(); this.spillAv(); }
      if (e.key === 'Enter' && this.picked) { e.preventDefault(); this.gjett(); }
    });
  }
  get fase() { return $('#spill').dataset.fase; }
  set fase(f) { $('#spill').dataset.fase = f; }

  // utsnitt: [[lon, lat], …] som kartet skal vise ved starten av hvert klipp (ellers hele landet)
  start(klipp, guesses = [], utsnitt = null) {
    Object.assign(this, { klipp, guesses, utsnitt, nr: guesses.length });
    this.nr >= klipp.length ? this.ferdig(false) : this.visKlipp();
  }

  spiller(on) {
    const a = this.audio;
    $('#spiller').classList.toggle('spiller', on);
    $('#spill-av').setAttribute('aria-label', on ? 'Pause' : 'Spill av klippet');
    $('#lydstatus').textContent = on ? 'Lytt …' : a.currentTime > 0 && !a.ended ? 'Pause' : 'Trykk for å høre igjen';
  }
  framdrift() {
    const a = this.audio;
    $('#spiller').style.setProperty('--p', Math.min(1, a.currentTime / (a.duration || this.klipp[this.nr]?.sek || 1)));
  }
  spillAv() {
    const a = this.audio;
    if (!a.paused) { a.pause(); return; }
    if (a.error) a.load(); // etter en nettfeil må fila hentes på nytt
    if (a.ended) a.currentTime = 0;
    a.play().catch(() => { $('#lydstatus').textContent = 'Trykk på knappen for å spille av'; });
    this.onSpill?.();
  }

  prikker() {
    $('#prikker').innerHTML = this.klipp.map((_, i) => {
      const g = this.guesses[i];
      return `<span class="prikk${i === this.nr ? ' na' : ''}${g ? ' ferdig' : ''}" title="Klipp ${i + 1}">${g ? square(g.p) : i + 1}</span>`;
    }).join('');
    $('#poengsum').textContent = fmt(sum(this.guesses));
  }

  visKlipp() {
    const k = this.klipp[this.nr], a = this.audio;
    this.fase = 'gjett'; $('#spill').dataset.nr = this.nr;
    $('#runde').textContent = `Klipp ${this.nr + 1} av ${this.klipp.length}`;
    $('#fasit').hidden = true; $('#sammendrag').hidden = true; $('#gjett').hidden = false;
    $('#spiller').classList.remove('hort');
    a.pause(); a.src = k.mp3; a.load();
    this.spiller(false); // load() kan svelge pause-hendelsen fra forrige klipp
    $('#spiller').style.setProperty('--p', 0);
    $('#lengde').textContent = `${Math.round(k.sek)} sek`;
    $('#lydstatus').textContent = this.nr === 0 ? 'Trykk for å høre hvem som snakker' : 'Trykk for å høre neste stemme';
    this.picked = null;
    this.kart.locked = false; this.kart.clear(); this.kart.reset();
    if (this.utsnitt) this.kart.fit(this.utsnitt.map(([lon, lat]) => project(lon, lat)), 90);
    $('#kartinfo').textContent = 'Zoom for flere navn';
    this.knapp(); this.prikker();
    const neste = this.klipp[this.nr + 1]; if (neste) fetch(neste.mp3).catch(() => {}); // forhåndslast
  }

  knapp() {
    const b = $('#gjett');
    b.disabled = !this.picked;
    b.textContent = this.picked ? 'Her kommer hen fra!' : 'Trykk på kartet for å gjette';
  }

  gjett() {
    if (!this.picked || this.fase !== 'gjett') return;
    const i = this.nr, k = this.klipp[i], [lon, lat] = this.picked;
    const km = Math.round(distanceKm(lat, lon, k.lat, k.lon)), p = points(km);
    this.guesses[i] = { lon: +lon.toFixed(3), lat: +lat.toFixed(3), km, p, l: k.land };
    this.onGjett?.(i, this.guesses);
    this.kart.locked = true;
    this.fase = 'fasit';
    $('#gjett').hidden = true;
    const msg = km <= 25 ? 'Midt i blinken!' : p >= 4000 ? 'Veldig nære!' : p >= 2500 ? 'Godt gjettet.' : p >= 1000 ? 'Ikke så langt unna.' : 'Den var vanskelig.';
    $('#fasit-innhold').innerHTML = `
    <p class="treff">${msg}</p>
    <h2>${esc(k.kommuneVis)}${k.omrNavn !== k.kommune ? ` <small>${esc(k.omrNavn)}</small>` : ''}</h2>
    <p class="tall"><b>${fmt(km)} km</b> unna · <b>${fmt(p)}</b> poeng</p>
    <details class="sagt"><summary>Hva sa hen?</summary><p>«${esc(k.tekst)}»</p><p class="liten">Omtrent slik det ble sagt, skrevet på bokmål av Språkbanken.</p></details>
    <p class="liten"><a href="${BASE}/dialekt/${k.omr}/">Les om dialekten ${esc(k.omrI)}</a></p>`;
    $('#opplest').textContent = `${msg} ${k.kommuneVis}. ${fmt(km)} kilometer unna, ${fmt(p)} poeng.`;
    $('#neste').textContent = i === this.klipp.length - 1 ? 'Se resultatet' : 'Neste stemme →';
    $('#fasit').hidden = false;
    this.kart.showAnswer(k.lon, k.lat, [lon, lat], k.kommuneVis);
    this.prikker();
    $('#neste').focus({ preventScroll: true });
    if (matchMedia('(max-width: 820px)').matches) $('#fasit').scrollIntoView({ behavior: rolig() ? 'auto' : 'smooth', block: 'nearest' });
  }

  ferdig(nettopp) {
    this.audio.pause();
    this.fase = 'ferdig';
    this.nr = this.klipp.length;
    this.prikker();
    $('#runde').textContent = 'Ferdig';
    $('#sammendrag').hidden = false;
    this.onFerdig(nettopp);
    this.kart.showAll(this.oversikt());
    $('#sammendrag').querySelectorAll('.lytt').forEach((b) => b.addEventListener('click', () => {
      const a = this.audio;
      if (!a.paused && a.src.endsWith(b.dataset.mp3)) { a.pause(); return; }
      a.src = b.dataset.mp3; a.play().catch(() => {});
    }));
  }

  oversikt() { return this.klipp.map((k, i) => ({ lon: k.lon, lat: k.lat, glon: this.guesses[i]?.lon, glat: this.guesses[i]?.lat, merke: i + 1 })); }

  // Byggeklosser til resultatet
  ruter(nettopp) {
    return `<p class="ruter${nettopp ? ' sprett' : ''}" role="img" aria-label="${this.guesses.map((g, i) => `Klipp ${i + 1}: ${fmt(g.p)} poeng`).join('. ')}">${this.guesses.map((g) => `<span>${square(g.p)}</span>`).join('')}</p>`;
  }
  fasitliste(overskrift) {
    return `<div class="kort stemmer"><h2>${overskrift}</h2><ul class="fasitliste">${this.klipp.map((k, i) => {
      const g = this.guesses[i];
      return `<li><span class="nr">${i + 1}</span><span class="hvor"><b>${esc(k.kommuneVis)}</b> <a href="${BASE}/dialekt/${k.omr}/">${esc(k.omrNavn)}</a></span><span class="res">${square(g.p)} ${fmt(g.km)} km<br>${fmt(g.p)} poeng</span><button class="lytt" data-mp3="${k.mp3}" aria-label="Hør klipp ${i + 1} igjen">▶</button></li>`;
    }).join('')}</ul></div>`;
  }
}
