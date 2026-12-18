// De små spillene: liste over alle spill, spillhylla øverst på sidene, én side per spill og oversikten /spill/.
import { FARGER } from '../lag-plakater.mjs';

const SSB = '<a href="https://www.ssb.no/statbank/table/06913" rel="noopener">SSB, tabell 06913</a>', KV = '<a href="https://www.kartverket.no/" rel="noopener">Kartverket</a> (CC BY 4.0)', WD = '<a href="https://www.wikidata.org/" rel="noopener">Wikidata</a> (CC0)';
const TI = 'Du får ti spørsmål, og de blir vanskeligere etter hvert. Tiden teller bare hvis to har like mange riktige.';
const FEM = 'Du får fem runder, og hver av dem gir opptil 5 000 poeng.';
const DELT = 'Begge får spørsmålet samtidig på hver sin halvdel av skjermen. Den som svarer riktig først, får poenget. Svarer du feil, går poenget til den andre. Førstemann til fem vinner.';
const SKJULT = 'Dere svarer etter tur, og det første svaret skjules. Nærmest får poenget. Etter fem runder har dere en vinner.';

// motor: valg.js eller naermest.js. type og data styrer oppgavene (site/js/quizlogikk.js).
export const SMASPILL = [
  { slug: 'hvor-ligger-det', kort: 'Hvor er det?', navn: 'Hvor ligger det?', motor: 'naermest', type: 'sted', data: 'steder', under: 'Sett nåla på kartet', title: 'Hvor ligger det? Kartspill om steder i Norge', description: 'Du får navnet på et sted i Norge og setter nåla på kartet. Hvor nær kommer du? Spill alene eller duell for to. Gratis, uten innlogging.', ingress: 'Du får navnet på et sted. Hvor på kartet ligger det?', oppfordring: 'Hvor godt kjenner du norgeskartet?', hvordan: 'Trykk på kartet der du tror stedet ligger. Noen av de største byene står der til hjelp. Treffer du innenfor 25 kilometer, får du full pott.', kilde: `Steder og koordinater: ${WD}. Kart: ${KV}.` },
  { slug: 'hvilket-ar', kort: 'Hvilket år?', navn: 'Hvilket år?', motor: 'naermest', type: 'aar', data: 'bilder', under: 'Gamle bilder fra Norge', title: 'Hvilket år er bildet fra? Gjett årstallet på gamle bilder', description: 'Se et gammelt bilde fra Norge og gjett hvilket år det er tatt. Fem bilder per runde, alene eller som duell for to. Gratis, uten innlogging.', ingress: 'Du får se et gammelt bilde fra Norge. Når er det tatt?', oppfordring: 'Ser du hvilket år bildet er fra?', hvordan: 'Se på klær, biler og bygninger, og dra til det året du tror er riktig. Du mister 200 poeng for hvert år du bommer.', kilde: 'Bildene er falt i det fri eller fritt tilgjengelige. Fotograf og kilde står ved hvert svar. Liker du gamle bilder, har søsterspillet vårt <a href="https://tidsbilde.no/" rel="noopener">Tidsbilde</a> fem nye hver dag.' },
  { slug: 'ekte-eller-oppdiktet', kort: 'Ekte sted?', navn: 'Ekte eller oppdiktet?', motor: 'valg', type: 'ekte', data: 'ekte', under: 'Finnes stedet, eller fant vi på det?', title: 'Ekte eller oppdiktet? Quiz om rare norske stedsnavn', description: 'Finnes Blindtarmen, Joda og Vaffelneset på ordentlig? Ti rare norske stedsnavn: Hvilke er ekte, og hvilke har vi funnet på? Gratis quiz.', ingress: 'Norge har mange rare stedsnavn. Noen av disse har vi funnet på selv.', oppfordring: 'Tror du på alt som står på kartet?', hvordan: 'Velg om stedet finnes eller ikke. Alle de ekte navnene står i det offisielle registeret over norske stedsnavn. De oppdiktede ga ingen treff der da vi sjekket i desember 2026.', kilde: `Sentralt stedsnavnregister, ${KV}.` },
  { slug: 'hvor-er-folk-fra', kort: 'Folk fra?', navn: 'Hvor er en høvding fra?', motor: 'valg', type: 'folk', data: 'folk', under: 'Hva folk kalles der de bor', title: 'Hvor er en høvding fra? Quiz om innbyggernavn', description: 'En høvding, en åling og en guling møtes. Hvor er de fra? Quiz om hva folk kalles i byer og bygder i Norge. Gratis, uten innlogging.', ingress: 'En høvding, en åling og en guling går inn på en bar. Hvor kommer de fra?', oppfordring: 'Og hva med en åling?', hvordan: 'Du får navnet på innbyggerne et sted og skal finne ut hvor de er fra. Noen av navnene er mest brukt lokalt, og noen steder har flere.', kilde: '<a href="https://sprakradet.no/stedsnavn-og-navn-pa-statsorgan/navnelister-norsk-skrivemate/innbyggjarnamn/" rel="noopener">Språkrådets liste over innbyggjarnamn</a>.' },
  { slug: 'dialektord', kort: 'Dialektord', navn: 'Hva betyr dialektordet?', motor: 'valg', type: 'ord', data: 'ord', under: 'Hva betyr «kipe» og «gutu»?', title: 'Dialektord: quiz om gamle og lokale ord', description: 'Vet du hva kipe, gutu og hålke betyr? Ti dialektord og tre svar å velge mellom. Test deg selv eller utfordre en venn. Gratis quiz.', ingress: 'Vet du hva «kipe», «gutu» og «fjelg» betyr?', oppfordring: 'Forstår du hva bestemor sa?', hvordan: 'Velg betydningen du tror er riktig. Ordene brukes i dialekter eller på nynorsk, og noen av dem har også andre betydninger.', kilde: 'Betydningene er kontrollert mot <a href="https://ordbokene.no/" rel="noopener">Ordbøkene</a> fra Språkrådet og Universitetet i Bergen. Vil du høre dialektene? Se <a href="/dialekt/">dialektene i Norge</a>.' },
  { slug: 'hvor-bor-det-flest', kort: 'Flest folk?', navn: 'Hvor bor det flest?', motor: 'valg', type: 'flest', data: 'flest', under: 'To kommuner, ett valg', title: 'Hvor bor det flest? Quiz om folketall i norske kommuner', description: 'To kommuner: Hvor bor det flest? Det begynner lett og blir vanskeligere. Spill alene eller duell for to. Folketall fra SSB. Gratis.', ingress: 'To kommuner. Hvor bor det flest?', oppfordring: 'Vet du hvor det bor flest?', hvordan: 'Trykk på kommunen du tror har flest innbyggere. Folketallet ser du etterpå.', kilde: `Folketall 1. januar 2026: ${SSB} (CC BY 4.0).` },
  { slug: 'kjenn-kommunen', kort: 'Kommune', navn: 'Kjenn kommunen', motor: 'valg', type: 'kommuner', data: 'kommuner', under: 'Kjenner du igjen formen?', title: 'Kjenn kommunen på formen: quiz om norske kommuner', description: 'Kjenner du igjen kommunen når du bare ser omrisset? Ti former og fire svar å velge mellom. Gratis quiz, alene eller for to.', ingress: 'Du ser bare omrisset. Hvilken kommune er det?', oppfordring: 'Kjenner du igjen din egen kommune?', hvordan: 'Velg blant fire kommuner. I de første oppgavene er de fra hele landet, og så får du kommuner fra samme fylke. Nord er alltid opp, men formene er ikke tegnet i samme målestokk.', kilde: `Kommunegrenser: ${KV}, via robhop/fylker-og-kommuner.` },
  { slug: 'hvilket-fylke', kort: 'Fylke', navn: 'Hvilket fylke?', motor: 'valg', type: 'fylke', data: 'fylke', under: 'Plasser kommunen', title: 'Hvilket fylke? Quiz om kommuner og fylker i Norge', description: 'Hvilket fylke ligger kommunen i? Ti kommuner og fire fylker å velge mellom, med dagens fylkesinndeling. Gratis quiz, uten innlogging.', ingress: 'Vet du hvilket fylke kommunen ligger i?', oppfordring: 'Har du kontroll på de nye fylkene?', hvordan: 'Velg blant fire fylker. Vi bruker inndelingen som gjelder i dag, med 15 fylker. Etter hvert får du nabofylker å velge mellom.', kilde: `Kommuner og fylker: ${KV} og ${SSB}.` },
  { slug: 'hoyeste-fjell', kort: 'Høyest?', navn: 'Hvilket fjell er høyest?', motor: 'valg', type: 'fjell', data: 'fjell', under: 'To fjell mot hverandre', title: 'Hvilket fjell er høyest? Quiz om norske fjell', description: 'Er Gaustatoppen høyere enn Snøhetta? To norske fjell om gangen: Hvilket er høyest? Alene eller som duell for to. Gratis quiz.', ingress: 'To norske fjell. Hvilket rager høyest?', oppfordring: 'Vet du hvilket fjell som er høyest?', hvordan: 'Trykk på fjellet du tror er høyest. Høyden over havet vises etterpå, og forskjellen mellom dem krymper for hvert spørsmål.', kilde: `Høyder: ${WD}, kontrollert mot høydemodellen til ${KV}. Andre kilder kan avvike med noen meter.` },
  { slug: 'storste-oy', kort: 'Størst øy?', navn: 'Hvilken øy er størst?', motor: 'valg', type: 'oyer', data: 'oyer', under: 'To øyer mot hverandre', title: 'Hvilken øy er størst? Quiz om norske øyer', description: 'Er Senja større enn Hitra? To norske øyer om gangen: Hvilken er størst? Alene eller som duell for to. Gratis quiz, uten innlogging.', ingress: 'To norske øyer. Hvilken er størst?', oppfordring: 'Vet du hvilken øy som er størst?', hvordan: 'Trykk på øya du tror har størst areal. Vi har tatt med øyer langs hele kysten, men ikke Svalbard.', kilde: `Areal i kvadratkilometer: ${WD}. Tallene er avrundet.` },
  { slug: 'lengst-nord', kort: 'Lengst nord?', navn: 'Hva ligger lengst nord?', motor: 'valg', type: 'nord', data: 'steder', under: 'To steder, ett kompass', title: 'Hva ligger lengst nord? Quiz om norske steder', description: 'Ligger Bergen lenger nord enn Oslo? To steder om gangen: Hva ligger lengst nord? Det blir vanskeligere etter hvert. Gratis quiz.', ingress: 'To steder i Norge. Hvilket ligger lengst nord?', oppfordring: 'Har du kompasset i hodet?', hvordan: 'Trykk på stedet du tror ligger lengst nord. Husk at landet heller mot øst, så magefølelsen lurer mange.', kilde: `Koordinater: ${WD}. Vil du gjøre det samme med stemmer? Prøv <a href="/nord-sor/">Nord eller sør?</a>` },
  { slug: 'hvor-langt', kort: 'Hvor langt?', navn: 'Hvor langt er det?', motor: 'naermest', type: 'langt', data: 'steder', under: 'Gjett avstanden i luftlinje', title: 'Hvor langt er det? Gjett avstanden mellom norske byer', description: 'Hvor langt er det i luftlinje fra Oslo til Alta? Gjett avstanden mellom to steder i Norge. Nærmest vinner. Gratis, alene eller for to.', ingress: 'Hvor langt er det mellom to steder i luftlinje?', oppfordring: 'Kan du avstandene i Norge?', hvordan: 'Dra til den avstanden du tror er riktig. Vi måler i luftlinje, så det er kortere enn kjøreturen. Poengene avhenger av hvor stor del av avstanden du bommer med.', kilde: `Avstandene er regnet ut fra koordinater i ${WD}.` },
];
// Rekkefølgen i hylla og i oversikten
const LYD = [
  { slug: '', kort: 'Dagens', navn: 'Dagens runde', under: 'Fem nye stemmer hver dag' },
  { slug: 'duell', kort: 'Duell', navn: 'Dialektduell', under: 'To spillere, én skjerm' },
  { slug: 'nord-sor', kort: 'Nord/sør', navn: 'Nord eller sør?', under: 'Hvem kommer lengst nord?' },
  { slug: 'fritt-spill', kort: 'Fritt spill', navn: 'Fritt spill', under: 'Stemmer så lenge du vil' },
  { slug: 'test', kort: 'Testen', navn: 'Dialekttesten', under: 'Hva røper dialekten din?' },
];
const [DAG, DUELL, NS, FRITT, TEST] = LYD, S = SMASPILL;
const ALLE = [DAG, DUELL, ...S.slice(0, 6), TEST, ...S.slice(6), NS, FRITT];
export const ANTALL = ALLE.length;
const adr = (s) => (s.slug ? `/${s.slug}/` : '/');
// Plakaten og fargene til spillet: site/ill/<id>.svg og FARGER i tools/lag-plakater.mjs
const id = (s) => s.slug || 'dagens';
const farge = (navn) => `--g:${FARGER[navn].g};--a:${FARGER[navn].a}`;
const bilde = (s, sen) => `<img src="/ill/${id(s)}.svg" alt="" width="400" height="260"${sen ? ' loading="lazy"' : ''}>`;
// Attributtene på <body>. ill: plakaten, type: ekstra klasse
export const verden = (ill, type) => `class="verden${type ? ` fl-${type}` : ''}" style="${farge(ill)}" data-ill="${ill}"`;

export const hylle = (her) => `<nav class="hylle" aria-label="Alle spillene"><a class="alle" href="/spill/"${her === 'spill' ? ' aria-current="page"' : ''}><b>${ANTALL}</b><span>spill</span></a>${ALLE.map((s, i) => `<a href="${adr(s)}" style="${farge(id(s))}"${s.slug === her ? ' aria-current="page"' : ''}>${bilde(s, i > 8)}<span>${s.kort}</span></a>`).join('')}</nav>`;
const kort = (l, her) => `<ul class="spillkort${l.length === 5 ? ' fem' : ''}">${l.filter((s) => s.slug !== her).map((s) => `<li><a href="${adr(s)}" style="${farge(id(s))}">${bilde(s, true)}<span><b>${s.navn}</b><small>${s.under}</small></span></a></li>`).join('')}</ul>`;
export const spillkort = (her) => kort(ALLE, her);

const app = (BASE, s) => ({ '@context': 'https://schema.org', '@type': 'WebApplication', name: s.navn, url: `${BASE}/${s.slug}/`, applicationCategory: 'GameApplication', operatingSystem: 'Alle', inLanguage: 'nb', offers: { '@type': 'Offer', price: '0', priceCurrency: 'NOK' }, description: s.description });
export const smaspillSide = (s, { NAVN, BASE }) => ({
  title: `${s.title} | ${NAVN}`, description: s.description, canonical: `/${s.slug}/`, verden: verden(s.slug, s.type), image: `/og/${s.slug}.png`,
  scripts: `<script type="module" src="/js/${s.motor}.js"></script>`, jsonld: app(BASE, s),
  body: `<main class="spillside fl-side">
${hylle(s.slug)}
<div id="fl" data-fase="start" data-slug="${s.slug}" data-type="${s.type}" data-data="${s.data}" data-navn="${s.navn}" data-oppfordring="${s.oppfordring}">
<section class="kort fl-start" id="fl-start"><img class="fl-plakat" src="/ill/${s.slug}.svg" alt="" width="400" height="260"><div class="fl-tekst"><h1>${s.navn}</h1><p class="fl-ingress">${s.ingress}</p>
<p class="utfordret" id="utfordret" hidden></p>
<div id="fl-valg"><button id="fl-solo" class="knapp hoved" disabled>Spill</button><button id="fl-duell" class="knapp" disabled>Duell for to</button></div>
<form id="navneskjema" class="dl-skjema" autocomplete="off" hidden>
<label for="navn1"><i class="dl-prikk s1" aria-hidden="true"></i>Spiller 1</label><input id="navn1" maxlength="14" placeholder="Navn" autocapitalize="words" enterkeyhint="next">
<label for="navn2"><i class="dl-prikk s2" aria-hidden="true"></i>Spiller 2</label><input id="navn2" maxlength="14" placeholder="Navn" autocapitalize="words" enterkeyhint="go">
<button class="knapp hoved" disabled>Start duellen</button></form>
<p class="liten" id="fl-rekord"></p></div></section>
<div id="fl-spill"></div><div id="fl-resultat"></div></div>
<p class="sr" id="opplest" aria-live="polite"></p>
<section class="flere"><h2>Flere spill</h2>${spillkort(s.slug)}</section>
<section class="slik tekst"><h2>Slik spiller du</h2>
<p>${s.hvordan} ${s.motor === 'valg' ? TI : FEM}</p>
<p><b>Utfordre en venn:</b> Når du er ferdig, kan du sende en lenke. Den du utfordrer, får nøyaktig de samme oppgavene.</p>
<p><b>Duell for to:</b> ${s.motor === 'valg' ? DELT : SKJULT}</p>
<p class="liten">${s.kilde} Navn og rekorder lagres bare i nettleseren din.</p></section>
</main>`,
});

export const oversiktSide = ({ NAVN, BASE }) => ({
  title: `${ANTALL} gratis spill om Norge og dialekter | ${NAVN}`,
  description: `${ANTALL} korte spill om Norge: dialekter, stedsnavn, fjell, øyer, kommuner og gamle bilder. Spill alene eller mot en venn på samme mobil. Gratis.`,
  canonical: '/spill/', verden: verden('dagens'),
  jsonld: { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Spill om Norge', itemListElement: ALLE.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.navn, url: `${BASE}${adr(s)}` })) },
  body: `<main class="spillside fl-side"><h1>${ANTALL} korte spill om Norge</h1>
<p>Alle er gratis og uten innlogging, og de fleste tar bare et par minutter. I nesten alle kan du utfordre andre med en lenke eller spille mot hverandre på samme mobil.</p>
<h2>Hør dialektene</h2>${kort(LYD)}<h2>Steder, fjell og folk</h2>${kort(S)}</main>`,
});
