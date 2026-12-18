// Felles for de små spillene: startkort, navn til duell, resultat og deling.
import { BASE } from './config.js';
import { $, esc, store, track, hentJson, tellOpp, konfetti } from './felles.js';
import { duellNavn, duellTittel } from './logikk.js';
import { deleknapper, bindDeling, tilResultat } from './deling.js';
import { lagBilde } from './bilde.js';

export const rot = $('#fl');
export const { slug, type, navn: SPILL, oppfordring } = rot.dataset;
export const url = `${location.origin}${BASE}/${slug}/`;
export const hentData = () => hentJson(`${BASE}/data/spill/${rot.dataset.data}.json`);
export const hendelse = (h) => track(`${slug}-${h}`);
export const prikk = (s) => `<i class="dl-prikk s${s + 1}" aria-hidden="true"></i>`;
export const fase = (f) => { rot.dataset.fase = f; document.body.dataset.fase = f; };
export const spillere = () => duellNavn([$('#navn1').value, $('#navn2').value]);

// solo() og duell() kalles rett fra et trykk
export function startkort({ solo, duell }) {
  const felt = [$('#navn1'), $('#navn2')], lagret = store.get('kd:duell', {}).navn;
  if (Array.isArray(lagret)) felt.forEach((f, i) => { f.value = typeof lagret[i] === 'string' ? lagret[i] : ''; });
  $('#fl-solo').addEventListener('click', solo);
  $('#fl-duell').addEventListener('click', () => { $('#navneskjema').hidden = false; $('#fl-valg').hidden = true; felt[0].focus(); });
  $('#navneskjema').addEventListener('submit', (e) => { e.preventDefault(); document.activeElement?.blur(); store.set('kd:duell', { navn: felt.map((f) => f.value.trim()) }); duell(); });
  for (const k of rot.querySelectorAll('#fl-start button')) k.disabled = false;
  const r = store.get('kd:quiz', {})[slug];
  if (r?.p > 0) $('#fl-rekord').textContent = `Rekorden din: ${r.t}`;
}
export function tilStart() {
  $('#navneskjema').hidden = true; $('#fl-valg').hidden = false; $('#fl-resultat').innerHTML = ''; $('#fl-spill').innerHTML = '';
  fase('start'); scrollTo(0, 0);
}
export const utfordret = (tekst) => { $('#utfordret').innerHTML = `Du er utfordret: <b>${esc(tekst)}</b>. Du får de samme oppgavene.`; $('#utfordret').hidden = false; };
export function feilmelding() { $('#fl-valg').innerHTML = '<p>Klarte ikke å hente spillet. <a href="">Last siden på nytt</a>.</p>'; }

// Rekord: p er tallet som sammenlignes, t det som vises
function nyRekord(p, t) {
  const alle = store.get('kd:quiz', {}), forrige = alle[slug]?.p ?? 0;
  if (p > forrige) store.set('kd:quiz', { ...alle, [slug]: { p, t } });
  return p > forrige;
}
// stort og enhet: «8» «av 10 riktige». lenke: full adresse med utfordring
const toppbilde = `<img class="fl-resbilde" src="${BASE}/ill/${slug}.svg" alt="">`;
// tre stjerner for 90 %, to for 60 %, én for 30 %
const stjerner = (andel) => { const n = [0.3, 0.6, 0.9].filter((g) => andel >= g).length; return `<p class="stjerner" role="img" aria-label="${n} av 3 stjerner">${[1, 2, 3].map((i) => `<svg viewBox="0 0 24 24" class="${i <= n ? 'paa' : ''}"><path d="M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5L7 14.3 1.7 9.3l7.2-.9z"/></svg>`).join('')}</p>`; };
export function soloresultat({ andel, stort, tall, enhet, detalj = '', tittel, rekord, duell, lenke, igjen, liste = '', delTekst, igjenTekst }) {
  fase('ferdig'); hendelse('ferdig');
  const ny = nyRekord(rekord, `${stort} ${enhet}`);
  $('#utfordret').hidden = true; $('#fl-spill').innerHTML = '';
  $('#fl-resultat').innerHTML = `
    <section class="kort resultat" aria-labelledby="restittel">${toppbilde}${stjerner(andel)}
      <p class="stor"><span id="teller" aria-hidden="true">${stort}</span><span class="sr">${stort}</span> <small>${enhet}${ny ? ' · ny rekord!' : ''}</small></p>
      <h2 class="restittel" id="restittel" tabindex="-1">${esc(tittel.navn)}</h2><p class="undertittel">${esc(detalj || tittel.under)}</p>
      ${duell ? `<p class="duell${duell.seier ? ' seier' : ''}"><b>${duell.tekst}</b> ${duell.under}</p>` : ''}
      ${deleknapper('Utfordre en venn')}
      <div class="fl-to"><button id="igjen" class="knapp">${igjenTekst}</button><button id="til-duell" class="knapp">Duell for to</button></div>
    </section>${liste}`;
  bindDeling({ text: `${SPILL}\n${delTekst}: ${tittel.navn}\nKlarer du å slå meg?\n${lenke}`, filnavn: `${slug}.png`, onDel: () => hendelse('del'), lagBilde: () => lagBilde({ overtittel: SPILL, stort, enhet, tittel: tittel.navn, oppfordring }) });
  $('#igjen').addEventListener('click', igjen);
  $('#til-duell').addEventListener('click', () => { tilStart(); $('#fl-duell').click(); });
  if (tall) tellOpp($('#teller'), tall, 600);
  if (andel >= 0.6 || duell?.seier) konfetti();
  tilResultat($('#restittel'));
}
export function duellresultat({ utfall, navn, enhet, under, omkamp, liste = '' }) {
  fase('ferdig'); hendelse('duell-ferdig');
  const [a, b] = utfall.poeng, t = duellTittel(utfall, navn, enhet);
  $('#fl-spill').innerHTML = '';
  $('#fl-resultat').innerHTML = `
    <section class="kort resultat" aria-labelledby="restittel">${toppbilde}
      <p class="dl-slutt"><span>${prikk(0)}${esc(navn[0])}</span><b>${a}–${b}</b><span>${prikk(1)}${esc(navn[1])}</span></p>
      <h2 class="restittel" id="restittel" tabindex="-1">${esc(t.navn)}</h2><p class="undertittel">${esc(under ?? t.under)}</p>
      <div class="deleknapper"><button id="omkamp" class="knapp hoved">Omkamp</button></div>
      ${deleknapper('Del resultatet', '')}
      <button id="bytt" class="knapp bred">Bytt spillere eller spill alene</button>
    </section>${liste}`;
  bindDeling({ text: `${SPILL}: ${navn[0]} ${a}–${b} ${navn[1]}\n${t.navn}\nPrøv selv:\n${url}`, filnavn: `${slug}-duell.png`, onDel: () => hendelse('del'), lagBilde: () => lagBilde({ overtittel: SPILL, stort: `${a}–${b}`, enhet: `${navn[0]} mot ${navn[1]}`, tittel: t.navn, oppfordring }) });
  $('#omkamp').addEventListener('click', omkamp);
  $('#bytt').addEventListener('click', tilStart);
  if (utfall.vinner != null) konfetti();
  tilResultat($('#restittel'));
}
