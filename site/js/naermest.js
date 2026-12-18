// Spill der nærmest vinner: sett nåla, gjett året eller avstanden. Fem runder, alene eller to på samme skjerm med skjult første svar.
import { BASE } from './config.js';
import { $, esc } from './felles.js';
import { points, square } from './dag.js';
import { distanceKm } from './proj.js';
import { fmt, duellVinner, duellUtfall } from './logikk.js';
import { NorgesKart } from './kart.js';
import { steder, bilder, strekninger, aarPoeng, kmPoeng, tilfeldig, nyttFro, lagUtfordring, lesQuizUtfordring, quizTittel, quizDuell } from './quizlogikk.js';
import { rot, type, url, hentData, hendelse, fase, spillere, startkort, utfordret, feilmelding, soloresultat, duellresultat, prikk } from './quizfelles.js';

const MAKS = 25000;
const aarOrd = (n) => `${fmt(n)} år`, kmOrd = (n) => `${fmt(n)} km`;
const fasitkart = (o) => [{ lon: o.a[1], lat: o.a[2], merke: o.a[0] }, { lon: o.b[1], lat: o.b[2], merke: o.b[0] }];
// Hver spilltype: oppgaver, spørsmål, hvor langt unna (bom), poeng, og fasit
const TYPER = {
  sted: {
    lag: steder, enhet: 'km', vis: kmOrd, spor: (o) => `<h2 class="fl-q"><span class="over">Hvor ligger</span> <span class="stor-ord">${esc(o.navn)}?</span></h2>`,
    bom: (o, g) => Math.round(distanceKm(g[1], g[0], o.lat, o.lon)), poeng: points, svar: (o) => o.navn, fasit: (o) => `Her ligger ${esc(o.navn)}`, kort: (o) => o.navn,
  },
  aar: {
    lag: bilder, enhet: 'år', vis: aarOrd, min: 1850, maks: 1970, steg: 1, midt: 1910, tall: (v) => String(v),
    spor: (o) => `<h2 class="fl-q">Hvilket år er bildet fra?</h2><figure class="fl-bilde"><img src="${BASE}/bilder/${o.id}.webp" width="${o.w}" height="${o.h}" alt="${esc(o.tittel)}, ${esc(o.sted)}"><figcaption>${esc(o.tittel)}. ${esc(o.sted)}</figcaption></figure>`,
    bom: (o, g) => Math.abs(g - o.aar), poeng: aarPoeng, fasit: (o) => `Bildet er fra ${o.aar}`, kort: (o) => `${o.aar}: ${o.tittel}`,
    mer: (o) => `<p class="liten">${esc(o.foto)}. <a href="${esc(o.kilde)}" rel="noopener">Kilde</a></p>`,
  },
  langt: {
    lag: strekninger, enhet: 'km', vis: kmOrd, min: 0, maks: 1700, steg: 10, midt: 500, tall: kmOrd,
    spor: (o) => `<h2 class="fl-q"><span class="over">Hvor langt er det i luftlinje mellom</span> ${esc(o.a[0])} og ${esc(o.b[0])}?</h2>`,
    bom: (o, g) => Math.abs(g - o.km), poeng: (bom, o) => kmPoeng(bom, o.km), fasit: (o) => `Det er ${kmOrd(o.km)}`, kort: (o) => `${o.a[0]}–${o.b[0]}: ${kmOrd(o.km)}`, kart: fasitkart,
  },
};
// Veien i avstandsspillet: skiltet til B flytter seg, og bilen kjører etter, når du drar
const BIL = '<svg viewBox="0 0 96 52"><path d="M30 8h34l14 16H18z" fill="#a81526"/><path d="M34 11h12v12H24zM50 11h12l9 12H50z" fill="#cfeaf5"/><rect x="32" width="30" height="8" rx="3" fill="#2f7bf0"/><rect x="4" y="22" width="88" height="20" rx="9" fill="#d7263d"/><circle cx="88" cy="30" r="4" fill="#ffe9a8"/><g fill="#22262b"><circle cx="24" cy="42" r="10"/><circle cx="72" cy="42" r="10"/></g><g fill="#e8e8e8"><circle cx="24" cy="42" r="4"/><circle cx="72" cy="42" r="4"/></g></svg>';
const vei = (o) => `<div class="vei" id="vei" aria-hidden="true"><b class="fra">${esc(o.a[0])}</b><b class="til">${esc(o.b[0])}</b><i>${BIL}</i></div>`;
const T = TYPER[type], kartspill = type === 'sted';
let data, utf = null, kamp = 0;

function spill(antall, fro) {
  const to = antall === 2, navn = to ? spillere() : ['Du'], mot = !to && utf?.fro === fro ? utf : null;
  const opp = T.lag(data, tilfeldig(fro)), res = [];
  const bokstav = (s) => { const [a, b] = navn.map((n) => [...n][0].toUpperCase()); return a === b ? String(s + 1) : [a, b][s]; };
  let nr = 0, tur = 0, gjett, valgt, kart;
  hendelse(to ? 'duell-start' : 'start'); fase('spill'); $('#fl-resultat').innerHTML = '';

  const topp = () => {
    const { poeng } = duellUtfall(to ? res : []);
    return `<div class="fl-topp"><div class="prikker">${opp.map((_, i) => { const r = res[i]; return `<span class="prikk${i === nr ? ' na' : ''}${r && to ? ` dl-${r.vinner == null ? 'likt' : `s${r.vinner + 1}`}` : r ? ' ferdig' : ''}">${r && !to ? square(r.p) : i + 1}</span>`; }).join('')}</div>${to ? '' : `<span class="poeng"><b>${fmt(res.reduce((a, r) => a + r.p, 0))}</b> poeng</span>`}</div>
      ${to ? `<div class="dl-stilling">${navn.map((n, s) => `<span class="dl-spiller s${s + 1}${rot.dataset.trinn === 'gjett' && tur === s ? ' tur' : ''}"><span class="dl-navn">${esc(n)}</span><b>${poeng[s]}</b></span>`).join('')}</div>` : ''}`;
  };
  const oppdaterTopp = () => { $('#fl-topp').innerHTML = topp(); };

  function ny() {
    gjett = []; tur = to ? (nr + kamp) % 2 : 0; rot.dataset.trinn = 'gjett';
    const o = opp[nr];
    $('#fl-spill').innerHTML = `<div id="fl-topp"></div>
      <section class="kort fl-kort n-kort fl-inn">${T.spor(o)}<div id="n-fasit"></div></section>
      ${kartspill || T.kart ? `<div class="kort kartboks n-kartboks"${kartspill ? '' : ' hidden'}><div id="kart"></div>${kartspill ? '<div class="kartknapper"><button id="zoom-inn" aria-label="Zoom inn">+</button><button id="zoom-ut" aria-label="Zoom ut">−</button><button id="zoom-hele" aria-label="Vis hele Norge">⤢</button></div>' : ''}</div>` : ''}
      ${kartspill ? '' : `<div class="kort n-skala" id="n-skala">${type === 'langt' ? vei(o) : ''}<output id="n-tall" for="n-dra">?</output><div class="n-dra"><button class="knapp" id="n-ned" aria-label="Mindre">−</button><input type="range" id="n-dra" min="${T.min}" max="${T.maks}" step="${T.steg}" value="${T.midt}" aria-label="Svaret ditt"><button class="knapp" id="n-opp" aria-label="Mer">+</button></div><p class="n-ender"><span>${T.tall(T.min)}</span><span>${T.tall(T.maks)}</span></p></div>`}
      <div class="handling"><button id="gjett" disabled></button></div>`;
    kart = null;
    if (kartspill) {
      kart = new NorgesKart($('#kart'), { navn: (st) => !st.fylke && st.nr < 10 && st.navn !== opp[nr].navn, // svaret skal ikke stå på kartet
        onPick: (ll) => { valgt = ll; knapp(); } });
      kart.svg.setAttribute('aria-label', 'Kart over Norge. Trykk der du tror stedet ligger. Med tastatur: piltastene flytter nåla, pluss og minus zoomer.');
      $('#zoom-inn').addEventListener('click', () => kart.zoom(1 / 1.6)); $('#zoom-ut').addEventListener('click', () => kart.zoom(1.6)); $('#zoom-hele').addEventListener('click', () => kart.reset());
    } else {
      const dra = $('#n-dra'), sett = () => { valgt = +dra.value; flytt(); $('#n-tall').textContent = T.tall(valgt); knapp(); };
      dra.addEventListener('input', sett);
      for (const [id, d] of [['#n-ned', -1], ['#n-opp', 1]]) $(id).addEventListener('click', () => { dra.value = +dra.value + d * T.steg; sett(); });
    }
    $('#gjett').addEventListener('click', laas);
    nyTur(); scrollTo(0, 0);
  }
  const flytt = () => $('#vei')?.style.setProperty('--x', (($('#n-dra').value - T.min) / (T.maks - T.min)).toFixed(3));
  function nyTur() {
    valgt = null;
    if (kart) { kart.clear(); kart.reset(); if (to) { kart.spiller = `s${tur + 1}`; kart.bokstav = bokstav(tur); } }
    else { $('#n-dra').value = T.midt; $('#n-tall').textContent = '?'; flytt(); }
    if (to) rot.dataset.spiller = tur + 1; else delete rot.dataset.spiller;
    knapp(); oppdaterTopp();
  }
  function knapp() {
    const b = $('#gjett'), klar = valgt != null;
    b.disabled = !klar;
    b.textContent = klar ? (to ? `Lås svaret til ${navn[tur]}` : 'Svar') : `${to ? `${navn[tur]}: ` : ''}${kartspill ? (to ? 'trykk på kartet' : 'Trykk på kartet for å gjette') : to ? 'dra for å gjette' : 'Dra for å gjette'}`;
  }
  function laas() {
    if (valgt == null || rot.dataset.trinn !== 'gjett') return;
    gjett[tur] = valgt;
    if (to && gjett[1 - tur] == null) { tur = 1 - tur; nyTur(); $('#opplest').textContent = `Nå gjetter ${navn[tur]}.`; return; }
    fasit();
  }
  function fasit() {
    const o = opp[nr], bom = gjett.map((g) => T.bom(o, g)), siste = nr === opp.length - 1;
    rot.dataset.trinn = 'fasit'; delete rot.dataset.spiller;
    const r = res[nr] = to ? { km: bom, vinner: duellVinner(...bom) } : { bom: bom[0], p: T.poeng(bom[0], o) };
    const msg = to ? (r.vinner == null ? 'Helt likt! Ett poeng til hver.' : `${navn[r.vinner]} var nærmest!`) : r.p >= 4500 ? 'Midt i blinken!' : r.p >= 3500 ? 'Veldig nære!' : r.p >= 2000 ? 'Godt gjettet.' : 'Den var vanskelig.';
    const svarte = (g) => (kartspill ? '' : `<small>svarte ${T.tall(g)}</small>`);
    $('#n-fasit').innerHTML = `<h3 class="dl-treff${to && r.vinner != null ? ` s${r.vinner + 1}` : ''}">${esc(msg)}</h3><p class="dl-sted"><b>${T.fasit(o)}</b></p>
      ${to ? `<ul class="dl-km">${navn.map((n, s) => `<li${r.vinner === s ? ' class="vant"' : ''}>${prikk(s)}<span>${esc(n)} ${svarte(gjett[s])}</span><b>${bom[s] ? `${T.vis(bom[s])} unna` : 'Helt riktig'}</b></li>`).join('')}</ul>` : `<p class="tall"><b>${r.bom ? `${T.vis(r.bom)} unna` : 'Helt riktig'}</b> · ${fmt(r.p)} poeng</p>`}
      <button id="neste">${siste ? (to ? 'Se hvem som vant' : 'Se resultatet') : 'Neste →'}</button>${T.mer?.(o) || ''}`;
    $('#opplest').textContent = `${msg} ${T.fasit(o)}.`;
    if (kart) {
      kart.locked = true; kart.visNavn(undefined);
      if (to) kart.showDuell(o.lon, o.lat, gjett.map((ll, s) => ({ ll, klasse: `s${s + 1}`, bokstav: bokstav(s) })), o.navn); else kart.showAnswer(o.lon, o.lat, gjett[0], o.navn);
    } else if (T.kart) { $('.n-kartboks').hidden = false; new NorgesKart($('#kart')).showAll(T.kart(o)); }
    oppdaterTopp();
    $('#neste').addEventListener('click', () => { nr++; siste ? slutt() : ny(); });
    $('#neste').focus({ preventScroll: true }); scrollTo(0, 0);
  }
  function slutt() {
    delete rot.dataset.trinn;
    const liste = (f) => `<section class="kort fl-liste"><h2>Runde for runde</h2><ul>${opp.map((o, i) => `<li>${esc(T.kort(o))} <span>${f(res[i])}</span></li>`).join('')}</ul></section>`;
    if (to) return duellresultat({ navn, utfall: duellUtfall(res), enhet: T.enhet, omkamp: () => { kamp++; spill(2, nyttFro()); }, liste: liste((r) => [0, 1].map((s) => `<span class="${r.vinner === s ? 'dl-best' : ''}">${prikk(s)}${T.vis(r.km[s])}</span>`).join(' ')) });
    const p = res.reduce((a, r) => a + r.p, 0), d = mot && { ...quizDuell({ poeng: p }, mot), under: `${fmt(p)} mot ${fmt(mot.poeng)} poeng.` };
    utf = null;
    soloresultat({ andel: p / MAKS, stort: fmt(p), tall: p, enhet: `av ${fmt(MAKS)} poeng`, tittel: quizTittel(p / MAKS), rekord: p, duell: d, delTekst: `${res.map((r) => square(r.p)).join('')}\n${fmt(p)} poeng`, lenke: url + lagUtfordring(fro, p), igjen: () => spill(1, nyttFro()), igjenTekst: 'Fem nye', liste: liste((r) => `${square(r.p)} ${T.vis(r.bom)} unna`) });
  }
  ny();
}

try {
  data = await hentData();
  utf = lesQuizUtfordring(location.hash, MAKS);
  if (utf) utfordret(`slå ${fmt(utf.poeng)} poeng`);
  startkort({ solo: () => spill(1, utf ? utf.fro : nyttFro()), duell: () => { kamp = 0; spill(2, nyttFro()); } });
} catch { feilmelding(); }
