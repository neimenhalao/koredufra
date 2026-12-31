// Spillsidene: forsiden (dagens spill), Duell, Nord eller sør?, Fritt spill, og data/spill.json med klipp fra tidligere dager.
import { OMRADER, VISNING, iNavn } from '../../data/omrader-def.mjs';
import { hylle, spillkort, verden, ANTALL } from './flerspill.mjs';

const omr = new Map(OMRADER.map((o) => [o.slug, o]));

// Lista de frie modusene henter klipp fra. published: klipp med feltet day.
// Dobbel sikring mot at framtidige svar lekker: bare dager før i dag, og aldri klipp som står i planen fra og med i dag.
export function lagSpillfil({ published, schedule, todayN, BP = '' }) {
  const kommende = new Set(schedule.days.slice(Math.max(0, todayN - 1)).flat());
  const sett = new Set();
  const klipp = [];
  for (const k of published) {
    if (!(k.day < todayN) || kommende.has(k.id) || sett.has(k.id)) continue;
    sett.add(k.id);
    const o = omr.get(k.omr);
    // dag og nr gir statistikken landsdel for runder som er lagret uten den
    klipp.push({ id: k.id, dag: k.day, nr: schedule.days[k.day - 1].indexOf(k.id), mp3: `${BP}/lyd/${k.id}.mp3`, sek: k.sek, land: o.land, omr: k.omr, omrNavn: o.navn, omrI: iNavn(o), kommune: k.kommune, kommuneVis: VISNING[k.kommune] || k.kommune, lat: k.lat, lon: k.lon, tekst: k.tekst });
  }
  return { til: todayN - 1, klipp };
}

// ---------- felles biter ----------
const hode = (h1, ekstra) => `<div class="spillhode"><h1>${h1}</h1>${ekstra}</div>`;
const spillflate = (PLAY, skjult = '') => `<div id="spill" data-fase="laster"${skjult}>
 <div class="spillflate">
  <div class="venstre">
   <div class="kort lydkort" id="spiller">
    <div class="lyd"><button class="spillerknapp" id="spill-av" aria-label="Spill av klippet">${PLAY}</button>
     <div class="lydtekst"><b>Hvor kommer hen fra?</b><span id="lydstatus">Trykk for å høre hvem som snakker</span>
      <div class="boelger" aria-hidden="true">${'<i></i>'.repeat(16)}</div><span class="liten" id="lengde"></span></div></div>
   </div>
   <div id="fasit" class="kort fasitkort" hidden><div id="fasit-innhold"></div><button id="neste">Neste stemme →</button></div>
   <div id="sammendrag" hidden></div>
   <img class="lydplakat" src="/ill/dagens.svg" alt="" width="400" height="260" loading="lazy">
  </div>
  <div class="hoyre">
   <div class="kort kartboks"><div id="kart"></div>
    <div class="kartknapper"><button id="zoom-inn" aria-label="Zoom inn">+</button><button id="zoom-ut" aria-label="Zoom ut">−</button><button id="zoom-hele" aria-label="Vis hele Norge">⤢</button></div>
    <span class="kartinfo" id="kartinfo" aria-live="polite">Zoom for flere navn</span></div>
   <div class="handling"><button id="gjett" disabled>Trykk på kartet for å gjette</button></div>
  </div>
 </div>
</div>
<p class="sr" id="opplest" aria-live="polite"></p>`;
// ---------- forsiden = dagens spill ----------
export const forsideBody = ({ NAVN, PLAY }) => `<main class="spillside forside">
${hylle('')}
<p class="utfordret" id="utfordret" hidden></p>
${hode(`${NAVN} <span id="dagnr"></span>`, '<span class="dato" id="dato"></span><span class="merke" id="arkivmerke" hidden>Arkiv</span><span class="poeng"><span class="rundetekst"><span id="runde"></span> · </span><b id="poengsum">0</b> poeng</span>')}
<div class="prikker" id="prikker"></div>
<p class="forsideingress"><b>Hvor er stemmen fra?</b> Gjett på kartet, gratis, uten innlogging. Se flere <a href="/spill/">dialekt-spill</a>.</p>
${spillflate(PLAY)}
<section class="flere"><h2>${ANTALL} spill om Norge</h2>${spillkort('')}</section>
<section class="slik tekst">
<h2>Slik spiller du ${NAVN}</h2>
<p>Hver dag får alle de samme fem lydklippene. Det er ekte nordmenn som forteller om sommerferien, hobbyer eller hverdagen – på sin egen dialekt. Lytt så mange ganger du vil, og trykk på kartet der du tror personen kommer fra. Jo nærmere du treffer hjemkommunen, jo flere poeng får du: opptil 5 000 per klipp og 25 000 per dag.</p>
<p>Når du er ferdig, kan du utfordre familien. De får en lenke med poengsummen din og de samme fem stemmene, men ingen svar. Ved midnatt kommer fem nye.</p>
<p>Lurer du på hva som skiller dialektene? Se <a href="/dialekt/">dialektene i Norge</a> med lydeksempler og kjennetegn.</p>
</section>
</main>`;

// ---------- Nord eller sør? ----------
export const nordSorSide = ({ NAVN, PLAY, BASE }) => ({
  title: `Nord eller sør? Hør to dialekter og velg | ${NAVN}`,
  description: 'Hør to stemmer fra hver sin kant av Norge. Hvem kommer lengst nord? Fortsett til du bommer, og slå din egen rekord. Gratis, uten innlogging.',
  canonical: '/nord-sor/', verden: verden('nord-sor'), image: '/og/nord-sor.png',
  scripts: '<script type="module" src="/js/nordsor.js"></script>',
  jsonld: { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Nord eller sør?', url: `${BASE}/nord-sor/`, applicationCategory: 'GameApplication', operatingSystem: 'Alle', inLanguage: 'nb', offers: { '@type': 'Offer', price: '0', priceCurrency: 'NOK' }, description: 'Hør to norske dialekter og velg hvem som kommer lengst nord.' },
  body: `<main class="spillside smal">
${hylle('nord-sor')}
${hode('Nord eller sør?', '<span class="poeng">På rad: <b id="ns-rad">0</b> · Rekord: <b id="ns-rekord">0</b></span>')}
<p class="utfordret" id="utfordret" hidden></p>
<div id="ns" data-fase="laster">
 <div id="ns-resultat"></div>
<img class="nsplakat" src="/ill/nord-sor.svg" alt="" width="400" height="260">
 <p class="ns-intro">Hvem av de to kommer lengst nord?</p>
 <button id="ns-begge" class="knapp hoved bred">Hør begge stemmene</button>
 <div class="ns-par">${['A', 'B'].map((n) => `<div class="kort ns-stemme"><button class="spillerknapp" aria-label="Spill av stemme ${n}">${PLAY}</button><b class="ns-navn">Stemme ${n}</b><div class="ns-fasit"></div><button class="knapp ns-velg" disabled>${n} er lengst nord</button></div>`).join('')}</div>
 <p id="ns-svar" role="status"></p>
 <button id="ns-neste" class="knapp hoved bred">Neste to stemmer</button>
 <div id="ns-videre"></div>
 <div class="kort kartboks ns-kartboks"><div id="ns-kart"></div></div>
</div>
<section class="slik tekst">
<h2>Slik spiller du Nord eller sør</h2>
<p>Du får høre to korte klipp av ekte nordmenn. Trykk på den du tror kommer fra det nordligste stedet. Svarer du riktig, får du to nye stemmer. Svarer du feil, er runden over. Rekorden din lagres i nettleseren.</p>
<p>Det begynner lett, med lang vei mellom stemmene, gjerne fra hver sin landsdel. Etter hvert som du svarer riktig, kommer de nærmere hverandre. Det er alltid minst 11 mil i nord–sør-retning mellom dem.</p>
<h2>Hva kan du lytte etter?</h2>
<p>Melodien er et godt sted å begynne. På store deler av Østlandet og i Trøndelag begynner trykktunge ord lavt og stiger, mens de på Vestlandet og i Nord-Norge begynner høyt og faller. Skarre-r peker mot sør, for eksempel Stavanger og Kristiansand. På <a href="/dialekt/">dialektsidene</a> kan du høre eksempler fra 22 områder.</p>
<p class="liten">Kilder: Store norske leksikon om <a href="https://snl.no/vestlandsk" rel="noopener">vestlandsk</a>, <a href="https://snl.no/tr%C3%B8ndersk" rel="noopener">trøndersk</a>, <a href="https://snl.no/nordnorsk" rel="noopener">nordnorsk</a> og <a href="https://snl.no/dialekter_p%C3%A5_Agder" rel="noopener">dialekter på Agder</a>.</p>
<p>Stemmene har vært med i <a href="/">dagens spill</a> før, så du røper ingenting av dagens runde.</p>
</section>
<section class="flere"><h2>Flere spill</h2>${spillkort('nord-sor')}</section>
</main>`,
});

// ---------- Fritt spill ----------
export const frittSide = ({ NAVN, PLAY, BASE }) => ({
  title: `Fritt spill: gjett dialekten så mye du vil | ${NAVN}`,
  description: 'Fem tilfeldige stemmer om gangen, fra hele landet eller bare din landsdel. Øv på norske dialekter på kartet. Gratis, uten innlogging.',
  canonical: '/fritt-spill/', verden: verden('fritt-spill'), image: '/og/fritt-spill.png',
  scripts: '<script type="module" src="/js/fritt.js"></script>',
  jsonld: { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Fritt spill', url: `${BASE}/fritt-spill/`, applicationCategory: 'GameApplication', operatingSystem: 'Alle', inLanguage: 'nb', offers: { '@type': 'Offer', price: '0', priceCurrency: 'NOK' }, description: 'Hør fem tilfeldige norske stemmer og gjett på kartet hvor de kommer fra.' },
  body: `<main class="spillside fritt">
${hylle('fritt-spill')}
${hode('Fritt spill', '<span id="status" class="statuslinje" hidden><span class="dato" id="hvor"></span><span class="poeng"><span class="rundetekst"><span id="runde"></span> · </span><b id="poengsum">0</b> poeng</span></span>')}
<div class="prikker" id="prikker" hidden></div>
<section id="velg" class="kort velg" aria-labelledby="velg-t"><img class="velgplakat" src="/ill/fritt-spill.svg" alt="" width="400" height="260"><h2 id="velg-t">Hvor skal stemmene komme fra?</h2><div id="velg-land" class="velg-land"><p>Henter stemmene …</p></div></section>
${spillflate(PLAY, ' hidden')}
<section class="slik tekst">
<h2>Slik virker Fritt spill</h2>
<p>Du får fem tilfeldige stemmer og setter en nål på kartet for hver av dem. Poengene er de samme som i dagens spill: 5 000 hvis du treffer innenfor 25 km, og færre jo lenger unna du er. Du kan spille så mange runder du vil, og rekorden for hvert område lagres i nettleseren.</p>
<p>Velg hele landet for å få mest variasjon, eller en landsdel hvis du vil øve på forskjellene mellom nabobygder. Hører du forskjell på Sunnmøre og Sunnfjord? Les om kjennetegnene på <a href="/dialekt/">dialektsidene</a> først, hvis du vil ha litt hjelp.</p>
<p>Alle stemmene har vært med i <a href="/">dagens spill</a> tidligere. Det kommer fem nye hver dag. Fritt spill teller ikke på dager på rad.</p>
</section>
<section class="flere"><h2>Flere spill</h2>${spillkort('fritt-spill')}</section>
</main>`,
});

// ---------- Duell ----------
export const duellSide = ({ NAVN, PLAY, BASE }) => ({
  title: `Duell: gjett dialekten mot en venn | ${NAVN}`,
  description: 'Dialektspill for to på samme mobil. Hør en stemme, sett hver deres nål på kartet, og se hvem som er nærmest. Fem stemmer. Gratis, uten innlogging.',
  canonical: '/duell/', verden: verden('duell'), image: '/og/duell.png',
  scripts: '<script type="module" src="/js/duell.js"></script>',
  jsonld: { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Dialektduell', url: `${BASE}/duell/`, applicationCategory: 'GameApplication', operatingSystem: 'Alle', inLanguage: 'nb', offers: { '@type': 'Offer', price: '0', priceCurrency: 'NOK' }, description: 'To spillere hører samme norske stemme og gjetter på kartet hvor den kommer fra. Nærmest vinner.' },
  body: `<main class="spillside dl">
${hylle('duell')}
<div class="spillhode"><h1>Duell</h1><span class="sr" id="runde"></span><div class="prikker" id="prikker" hidden></div></div>
<div class="dl-stilling" id="stilling" hidden></div>
<section id="velg" class="kort velg" aria-labelledby="velg-t"><img class="velgplakat" src="/ill/duell.svg" alt="" width="400" height="260"><h2 id="velg-t">Hvem hører best hvor folk er fra?</h2>
<p>To spillere, én skjerm. Dere hører samme stemme og setter hver deres nål. Nærmest vinner.</p>
<form id="navneskjema" class="dl-skjema" autocomplete="off">
<label for="navn1"><i class="dl-prikk s1" aria-hidden="true"></i>Spiller 1</label><input id="navn1" maxlength="14" placeholder="Navn" autocapitalize="words" enterkeyhint="next">
<label for="navn2"><i class="dl-prikk s2" aria-hidden="true"></i>Spiller 2</label><input id="navn2" maxlength="14" placeholder="Navn" autocapitalize="words" enterkeyhint="go">
<button id="dl-start" class="knapp hoved" disabled>Henter stemmene …</button></form></section>
${spillflate(PLAY, ' hidden')}
<section class="slik tekst">
<h2>Slik spiller dere duell</h2>
<ol><li>Hør stemmen sammen. Dere kan spille den av så mange ganger dere vil.</li><li>Den ene setter nåla si og låser den. Da blir den skjult.</li><li>Den andre setter sin. Så ser dere begge nålene og hvor stemmen kommer fra.</li><li>Nærmest får ett poeng. Etter fem stemmer har dere en vinner.</li></ol>
<p>Dere bytter på å begynne. Er det likt til slutt, vinner den som har bommet med færrest kilometer til sammen. Spiller dere på en stor skjerm, kan resten av rommet gjette med.</p>
<p>Navnene lagres bare i denne nettleseren. Stemmene har vært med i <a href="/">dagens spill</a> før, så dere røper ingenting av dagens runde.</p>
</section>
<section class="flere"><h2>Flere spill</h2>${spillkort('duell')}</section>
</main>`,
});
