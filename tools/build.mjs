// Bygger dist/: spillet, dagsfiler t.o.m. i morgen, dialektsider, arkiv, om og personvern.
// Bruk: node tools/build.mjs   (BUILD_DATE=2026-12-24 for å simulere en dato)
// Miljø: SITE_DOMAIN (standard koredufra.no), BASE_PATH (f.eks. /koredufra på github.io), NOINDEX=1, GOATCOUNTER=<kode>
import { readFile, writeFile, mkdir, cp, rm, copyFile, access } from 'node:fs/promises';
import path from 'node:path';
import { OMRADER, LANDSDEL, VISNING, iNavn } from '../data/omrader-def.mjs';
import { project } from './proj.mjs';
import { SPORSMAL } from '../data/test.mjs';
import { VIEWBOX, FYLKER, NABO } from '../site/js/norge.js';

const exists = (p) => access(p).then(() => true, () => false);
const cfg = await readFile('site/js/config.js', 'utf8');
const START = cfg.match(/START = '([\d-]+)'/)[1];
const DOMAIN = process.env.SITE_DOMAIN || 'koredufra.no';
const BP = (process.env.BASE_PATH || '').replace(/\/$/, '');
const NOINDEX = process.env.NOINDEX === '1';
const BASE = `https://${DOMAIN}${BP}`;
const GOAT = process.env.GOATCOUNTER || '';
const NAVN = 'Kor e du frå?';

const osloToday = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Oslo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const TODAY = process.env.BUILD_DATE || osloToday;
const dayOf = (iso) => { const [y, m, d] = iso.split('-').map(Number), [a, b, c] = START.split('-').map(Number); return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(a, b - 1, c)) / 864e5) + 1; };
const dateOf = (n) => { const [a, b, c] = START.split('-').map(Number); return new Date(Date.UTC(a, b - 1, c) + (n - 1) * 864e5).toISOString().slice(0, 10); };
const todayN = dayOf(TODAY);
const dateNo = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('nb-NO', { day: 'numeric', month: 'long', year: 'numeric' });

const klipp = JSON.parse(await readFile('data/klipp.json', 'utf8'));
const schedule = JSON.parse(await readFile('data/schedule.json', 'utf8'));
const eksempler = JSON.parse(await readFile('data/eksempler.json', 'utf8'));
const tekster = JSON.parse(await readFile('data/omrader-tekst.json', 'utf8'));
const byId = new Map(klipp.map((k) => [k.id, k]));
const omr = new Map(OMRADER.map((o) => [o.slug, o]));
const kortNavn = (o) => o.kort || o.navn;
const kommuneVis = (k) => VISNING[k] || k;

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const LOGO = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 4h24a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H19l-8 7v-7H8a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6z" fill="#ffc23d"/><g stroke="#0f4c5c" stroke-width="2.6" stroke-linecap="round"><path d="M12 14v6"/><path d="M17 10v14"/><path d="M22 12v10"/><path d="M27 15v4"/></g></svg>`;
const PLAY = `<svg class="play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg><svg class="pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.5" height="14" rx="1.2"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.2"/></svg>`;

function layout({ title, description, canonical, body, jsonld, scripts = '', noindex = false, image }) {
  const img = BASE + (image || '/og.png');
  return `<!doctype html>
<html lang="nb">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${BASE}${canonical}">
${noindex || NOINDEX ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${NAVN}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${BASE}${canonical}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="nb_NO">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0f4c5c">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="stylesheet" href="/css/style.css">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
${GOAT ? `<script data-goatcounter="https://${GOAT}.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>` : ''}
</head>
<body>
<header class="topp"><div class="indre">
<a class="logo" href="/">${LOGO}<span>${NAVN}</span></a>
<nav><a href="/test/">Test</a><a href="/dialekt/">Dialekter</a><a href="/arkiv/">Arkiv</a><a href="/om/">Om</a></nav>
</div></header>
${body}
<footer class="bunn"><div class="indre">
<p>${NAVN} er et gratis daglig dialektspill. Lydklippene er spontantale fra NB Tale, Språkbanken ved Nasjonalbiblioteket (CC0). Kart: © Kartverket (CC BY 4.0).</p>
<p><a href="/test/">Dialekttesten</a> · <a href="/om/">Om spillet</a> · <a href="/personvern/">Personvern</a> · <a href="/dialekt/">Dialekter i Norge</a> · <a href="/arkiv/">Arkiv</a></p>
</div></footer>
${scripts}
</body>
</html>`;
}

async function write(rel, html) {
  const f = path.join('dist', rel);
  await mkdir(path.dirname(f), { recursive: true });
  if (BP && rel.endsWith('.html')) html = html.replace(/(href|src|data-mp3)="\/(?!\/)/g, `$1="${BP}/`);
  await writeFile(f, html);
}

// ---------- minikart (forenklet Norge, statisk SVG) ----------
function simplify(pts, tol) {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(); const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1e-9; let max = 0, idx = -1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / len; if (d > max) { max = d; idx = i; } }
    if (max > tol && idx > 0) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const coarse = (d, tol, minSize) => d.split('M').filter(Boolean).map((ring) => {
  const pts = ring.replace(/Z$/, '').split('L').map((p) => p.trim().split(/\s+/).map(Number));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  if (Math.max(...xs) - Math.min(...xs) < minSize && Math.max(...ys) - Math.min(...ys) < minSize) return '';
  const mid = pts.length >> 1;
  const s = [...simplify(pts.slice(0, mid + 1), tol).slice(0, -1), ...simplify(pts.slice(mid), tol)];
  return s.length >= 3 ? 'M' + s.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join('L') + 'Z' : '';
}).join('');
const MINI_LAND = FYLKER.map((f) => coarse(f.d, 4, 12)).join('');
const MINI_NABO = coarse(NABO, 8, 30);
function miniKart(points, label) {
  const dots = points.map(([lon, lat, cls]) => { const [x, y] = project(lon, lat); return `<circle class="punkt ${cls || ''}" cx="${Math.round(x)}" cy="${Math.round(y)}" r="${cls ? 9 : 14}"/>`; });
  return `<figure class="minikart"><svg viewBox="${VIEWBOX.join(' ')}" role="img" aria-label="${esc(label)}"><path class="nabo" d="${MINI_NABO}"/><path class="fylke" d="${MINI_LAND}"/>${dots.sort((a, b) => (a.includes('annet') ? -1 : 1) - (b.includes('annet') ? -1 : 1)).join('')}</svg></figure>`;
}

const kommunerIOmr = (slug) => { const s = new Map(); for (const k of klipp) if (k.omr === slug) s.set(k.kommune, [k.lon, k.lat]); return s; };
const playBtn = (mp3, label) => `<button class="spillerknapp" data-mp3="${mp3}" aria-label="${esc(label)}">${PLAY}</button>`;
const playCta = `<div class="cta"><b>Hvor godt kjenner du dialektene?</b><p>Hver dag får du fem korte lydklipp av ekte nordmenn. Trykk på kartet der du tror de kommer fra.</p><a class="knapp hoved" href="/">Spill dagens ${NAVN}</a></div>`;

// ---------- start ----------
await rm('dist', { recursive: true, force: true });
await cp('site', 'dist', { recursive: true });
await mkdir('dist/lyd', { recursive: true });
const urls = [];
const copied = new Set();
const lyd = async (id) => { if (!copied.has(id)) { await copyFile(`data/lyd/${id}.mp3`, `dist/lyd/${id}.mp3`); copied.add(id); } return `/lyd/${id}.mp3`; };

// dagsfiler: t.o.m. i morgen (tidssoner/cache), aldri lenger fram
const maxDay = Math.min(todayN + 1, schedule.days.length);
const published = []; // klipp brukt på dager før i dag
for (let n = 1; n <= maxDay; n++) {
  const list = schedule.days[n - 1].map((id) => byId.get(id)).filter(Boolean);
  const data = { n, date: dateOf(n), klipp: [] };
  for (const k of list) {
    const o = omr.get(k.omr);
    data.klipp.push({ id: k.id, mp3: BP + (await lyd(k.id)), sek: k.sek, omr: k.omr, omrNavn: o.navn, omrI: iNavn(o), kort: kortNavn(o), kommune: k.kommune, kommuneVis: kommuneVis(k.kommune), lat: k.lat, lon: k.lon, tekst: k.tekst });
    if (n < todayN) published.push({ ...k, day: n });
  }
  await write(`data/dag/${n}.json`, JSON.stringify(data));
}

// delingssider per dag: /dag/N/ sender spilleren videre til riktig dag
for (let n = 1; n <= maxDay; n++) {
  const target = `/?dag=${n}`;
  await write(`dag/${n}/index.html`, layout({
    title: `${NAVN} #${n} – klarer du å slå meg?`,
    description: 'Hør fem ekte nordmenn snakke, og gjett hvor i landet de kommer fra. Gratis dialektspill, uten innlogging.',
    canonical: `/dag/${n}/`, noindex: true,
    body: `<main class="tekst"><h1>${NAVN} #${n}</h1><p class="ingress">Fem stemmer fra hele Norge. Hvor kommer de fra?</p><p><a class="knapp hoved" href="${target}">Spill ${NAVN} #${n}</a></p></main>
<script type="module">import { dayNumber } from '${BP}/js/dag.js'; const n = ${n}; location.replace(n >= dayNumber() ? '${BP}/' : '${BP}${target}');</script>`,
  }));
}

// forsiden = spillet
const gameBody = `<main>
<div class="spillhode"><h1>${NAVN} <span id="dagnr"></span></h1><span class="dato" id="dato"></span><span class="merke" id="arkivmerke" hidden>Arkiv</span><span class="poeng"><span id="runde"></span> · <b id="poengsum">0</b> poeng</span></div>
<div class="prikker" id="prikker"></div>
<div id="spill" data-fase="laster">
 <div class="spillflate">
  <div class="venstre">
   <div class="kort lydkort" id="spiller">
    <div class="lyd"><button class="spillerknapp" id="spill-av" aria-label="Spill av klippet">${PLAY}</button>
     <div class="lydtekst"><b>Hvor kommer hen fra?</b><span id="lydstatus">Trykk for å høre hvem som snakker</span>
      <div class="boelger" aria-hidden="true">${'<i></i>'.repeat(16)}</div><span class="liten" id="lengde"></span></div></div>
   </div>
   <div id="fasit" class="kort fasitkort" hidden><div id="fasit-innhold"></div><button id="neste">Neste stemme →</button></div>
   <div id="sammendrag" hidden></div>
  </div>
  <div>
   <div class="kort kartboks"><div id="kart"></div>
    <div class="kartknapper"><button id="zoom-inn" aria-label="Zoom inn">+</button><button id="zoom-ut" aria-label="Zoom ut">−</button><button id="zoom-hele" aria-label="Vis hele Norge">⤢</button></div>
    <span class="kartinfo">Trykk for å sette nål</span></div>
   <div class="handling"><button id="gjett" disabled>Trykk på kartet der du tror hen kommer fra</button></div>
  </div>
 </div>
</div>
<section class="slik tekst">
<h2>Slik spiller du ${NAVN}</h2>
<p>Hver dag får alle de samme fem lydklippene. Det er ekte nordmenn som forteller om sommerferien, hobbyer eller hverdagen – på sin egen dialekt. Lytt så mange ganger du vil, og trykk på kartet der du tror personen kommer fra. Jo nærmere du treffer hjemkommunen, jo flere poeng får du: opptil 5 000 per klipp og 25 000 per dag.</p>
<p>Del resultatet med familien uten å avsløre svarene, og kom tilbake i morgen for fem nye stemmer. Lurer du på hva som skiller dialektene? Se <a href="/dialekt/">dialektene i Norge</a> med lydeksempler og kjennetegn.</p>
</section>
</main>`;
await write('index.html', layout({
  title: `${NAVN} – daglig dialektspill: hør stemmen, gjett hvor i Norge`,
  description: 'Hør fem korte klipp av ekte nordmenn hver dag, og trykk på kartet der du tror de kommer fra. Gratis dialektquiz, uten innlogging.',
  canonical: '/', body: gameBody,
  jsonld: { '@context': 'https://schema.org', '@type': 'WebApplication', name: NAVN, url: BASE + '/', applicationCategory: 'GameApplication', operatingSystem: 'Alle', inLanguage: 'nb', offers: { '@type': 'Offer', price: '0', priceCurrency: 'NOK' }, description: 'Daglig dialektspill: hør fem nordmenn snakke og gjett hvor i Norge de kommer fra.' },
  scripts: `<script type="module" src="/js/app.js"></script>`,
}));
urls.push(['/', 'daily']);

// ---------- dialektsider ----------
const lyttScript = '<script type="module" src="/js/lytt.js"></script>';
const lands = Object.keys(LANDSDEL);
for (const o of OMRADER) {
  const t = tekster[o.slug];
  const ex = byId.get(eksempler[o.slug]);
  const kom = kommunerIOmr(o.slug);
  const others = klipp.filter((k) => k.omr !== o.slug).map((k) => [k.lon, k.lat, 'annet']);
  const tidligere = published.filter((k) => k.omr === o.slug).sort((a, b) => b.day - a.day);
  const naboer = OMRADER.filter((x) => x.land === o.land && x.slug !== o.slug);
  const exMp3 = ex ? await lyd(ex.id) : null;
  const komListe = [...kom.keys()].sort((a, b) => a.localeCompare(b, 'nb')).map(kommuneVis);
  const body = `<main class="tekst">
<p class="liten"><a href="/dialekt/">Dialekter i Norge</a> › ${esc(LANDSDEL[o.land])}</p>
<h1>Dialekten ${esc(iNavn(o))}</h1>
<p class="ingress">${esc(t.ingress)}</p>
${ex ? `<h2>Hør et lydeksempel</h2>
<div class="lydeksempel">${playBtn(exMp3, `Spill av lydeksempel fra ${kommuneVis(ex.kommune)}`)}<div><blockquote>«${esc(ex.tekst)}»</blockquote><p class="liten">En person fra ${esc(kommuneVis(ex.kommune))} forteller fritt (${Math.round(ex.sek)} sekunder). Teksten er skrevet på bokmål, slik Språkbanken har transkribert den.</p></div></div>` : ''}
<h2>Kjennetegn</h2>
<p><b>Hovedgruppe:</b> ${esc(t.hoved)}</p>
<ul class="kjennetegn">${t.kjennetegn.map((k) => `<li>${esc(k.tekst)} <a href="${esc(k.kilde)}" rel="noopener">Kilde</a></li>`).join('')}</ul>
<p>${esc(t.variasjon)}</p>
<h2>Hvor kommer stemmene fra?</h2>
${miniKart([...kom.values()].map(([lon, lat]) => [lon, lat]).concat(others), `Kart over Norge med kommunene ${iNavn(o)} markert`)}
<p>Stemmene fra ${esc(o.navn)} i spillet kommer fra ${komListe.length > 1 ? esc(komListe.slice(0, -1).join(', ')) + ' og ' + esc(komListe.at(-1)) : esc(komListe[0])}. Grupperingen i områder er vår egen og følger omtrent fylkes- og regiongrensene.</p>
${tidligere.length ? `<h2>Flere stemmer fra ${esc(o.navn)}</h2><p>Disse klippene har vært med i spillet tidligere.</p><ul class="klippliste">${(await Promise.all(tidligere.map(async (k) => `<li>${playBtn(await lyd(k.id), `Spill av klipp fra ${kommuneVis(k.kommune)}`)}<div><b>${esc(kommuneVis(k.kommune))}</b> · <a href="/?dag=${k.day}">${NAVN} #${k.day}</a><br><span class="liten">«${esc(k.tekst)}»</span></div></li>`))).join('')}</ul>` : ''}
${playCta}
${naboer.length ? `<h2>Andre dialekter i samme landsdel</h2><ul class="omradeliste">${naboer.map((x) => `<li><a href="/dialekt/${x.slug}/">${esc(x.navn)}</a></li>`).join('')}</ul>` : ''}
<h2>Kilder</h2>
<ul class="kilder">${t.kilder.map((u) => `<li><a href="${esc(u)}" rel="noopener">${esc(decodeURIComponent(u.replace(/^https?:\/\//, '')))}</a></li>`).join('')}</ul>
<p class="liten">Kjennetegnene er hentet fra Store norske leksikon. Dialektene varierer mye fra bygd til bygd og mellom generasjoner, så ikke alle i området snakker slik.</p>
</main>`;
  await write(`dialekt/${o.slug}/index.html`, layout({
    title: `Dialekten ${iNavn(o)} – kjennetegn og lydeksempel | ${NAVN}`,
    description: `Hør hvordan folk fra ${o.navn} snakker, og les om kjennetegnene ved dialekten: ${t.kjennetegn.slice(0, 2).map((k) => k.tekst.replace(/[.:].*$/, '')).join(', ')}.`.slice(0, 158),
    canonical: `/dialekt/${o.slug}/`, body, scripts: lyttScript,
    jsonld: [
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Dialekter i Norge', item: `${BASE}/dialekt/` }, { '@type': 'ListItem', position: 2, name: o.navn, item: `${BASE}/dialekt/${o.slug}/` }] },
      ...(ex ? [{ '@context': 'https://schema.org', '@type': 'AudioObject', name: `Lydeksempel: dialekt fra ${kommuneVis(ex.kommune)}`, contentUrl: `${BASE}${exMp3}`, encodingFormat: 'audio/mpeg', duration: `PT${Math.round(ex.sek)}S`, inLanguage: 'nb', transcript: ex.tekst, license: 'https://creativecommons.org/publicdomain/zero/1.0/', creditText: 'NB Tale, Språkbanken ved Nasjonalbiblioteket', contentLocation: { '@type': 'Place', name: kommuneVis(ex.kommune) } }] : []),
    ],
  }));
  urls.push([`/dialekt/${o.slug}/`, 'weekly']);
}

// oversikt over dialekter
const alle = klipp.map((k) => [k.lon, k.lat]);
await write('dialekt/index.html', layout({
  title: `Dialekter i Norge – lydeksempler og kjennetegn | ${NAVN}`,
  description: 'Hør ekte nordmenn fra 22 dialektområder, fra Finnmark til Agder. Lydeksempler, kart og kjennetegn ved norske dialekter.',
  canonical: '/dialekt/',
  body: `<main class="tekst"><h1>Dialekter i Norge</h1>
<p class="ingress">Norske dialekter deles gjerne i fire hovedgrupper: nordnorsk, trøndersk, vestnorsk og østnorsk. Her kan du høre ekte stemmer fra 22 områder og lese hva som kjennetegner dem.</p>
<p><a class="knapp" href="/test/">Ta dialekttesten: Hvor kommer du fra?</a></p>
${miniKart(alle, 'Kart over Norge med alle kommunene som har stemmer i spillet')}
${lands.map((l) => `<h2>${esc(LANDSDEL[l])}</h2><ul class="omradeliste">${OMRADER.filter((o) => o.land === l).map((o) => `<li><a href="/dialekt/${o.slug}/">${esc(o.navn)}<small>${esc(tekster[o.slug].hoved.split(' – ')[0])}</small></a></li>`).join('')}</ul>`).join('')}
${playCta}
<p class="liten">Lydklippene kommer fra NB Tale, en taledatabase fra Språkbanken ved Nasjonalbiblioteket, tatt opp 2012–2015. Kjennetegnene er hentet fra Store norske leksikon.</p></main>`,
  scripts: lyttScript,
}));
urls.push(['/dialekt/', 'weekly']);

// dialekttesten «Hvor kommer du fra?»
{
  const snl = (s) => `https://snl.no/${s}`;
  const testData = {
    omr: Object.fromEntries(OMRADER.map((o) => [o.slug, { navn: o.navn, i: iNavn(o), land: o.land }])),
    land: LANDSDEL,
    sp: SPORSMAL.map(({ id, sp, hjelp, valg }) => ({ id, sp, hjelp, valg })),
  };
  const dots = OMRADER.flatMap((o) => [...kommunerIOmr(o.slug).values()].map(([lon, lat]) => { const [x, y] = project(lon, lat); return `<circle class="punkt" data-omr="${o.slug}" cx="${Math.round(x)}" cy="${Math.round(y)}" r="13"/>`; })).join('');
  const alleKilder = [...new Set(SPORSMAL.flatMap((q) => q.kilder))];
  await write('test/index.html', layout({
    title: `Dialekttesten: Hvor kommer du fra? ${SPORSMAL.length} spørsmål om dialekten din | ${NAVN}`,
    description: `Svar på ${SPORSMAL.length} raske spørsmål om hvordan du sier «jeg», «ikke», «mann» og «sola», så gjetter vi hvilken dialekt du har. Gratis, uten innlogging.`,
    canonical: '/test/', image: '/og-test.png',
    body: `<main class="tekst">
<h1>Dialekttesten: Hvor kommer du fra?</h1>
<p class="ingress">Svar på ${SPORSMAL.length} raske spørsmål om hvordan du snakker, så gjetter testen hvilket av Norges 22 dialektområder du hører hjemme i.</p>
<div id="test" data-fase="start"><div class="kort testkort"><p>Svar slik du snakker til vanlig med familie og venner, ikke slik du skriver. Er du usikker, trykker du «Vet ikke». Ingenting lagres.</p><button id="start" class="knapp hoved">Start testen</button></div></div>
<figure class="minikart testkart" id="testkart" hidden><svg viewBox="${VIEWBOX.join(' ')}" role="img" aria-label="Kart over Norge der de mest sannsynlige dialektområdene er tydeligst"><path class="nabo" d="${MINI_NABO}"/><path class="fylke" d="${MINI_LAND}"/>${dots}</svg><figcaption class="liten">Jo sterkere farge, jo mer ligner svarene dine på dialektene der.</figcaption></figure>
<script type="application/json" id="testdata">${JSON.stringify(testData).replace(/</g, '\\u003c')}</script>
<h2>Slik virker dialekttesten</h2>
<p>Hvert spørsmål handler om et kjent dialekttrekk: ordet for «jeg» og «ikke», hvordan verbene slutter, tjukk l, skarre-r, j-lyd i «mannj», bløte konsonanter og tonen i «sola». For hvert svar sjekker testen hvilke av de 22 dialektområdene som har det trekket ifølge Store norske leksikon. Områdene som passer best med alle svarene dine, får høyest sannsynlighet.</p>
<p>Testen er en lek, ikke en fagdialektologisk analyse. Dialektene varierer mye fra bygd til bygd og mellom generasjoner, og mange unge snakker mer likt enn foreldrene. Trekk som ikke er beskrevet for et område, teller verken for eller mot det.</p>
<h2>Spørsmålene</h2>
<ol class="testliste">${SPORSMAL.map((q) => `<li><b>${esc(q.sp)}</b> ${q.valg.map((v) => esc(v.t)).join(' · ')}</li>`).join('')}</ol>
<p>Vil du høre forskjellene? På <a href="/dialekt/">dialektsidene</a> finner du lydeksempler og kjennetegn for hvert område.</p>
${playCta}
<h2>Kilder</h2>
<ul class="kilder">${alleKilder.map((s) => `<li><a href="${snl(s)}" rel="noopener">${esc(decodeURIComponent(s).replace(/_/g, ' '))} – Store norske leksikon</a></li>`).join('')}</ul>
</main>`,
    scripts: '<script type="module" src="/js/test.js"></script>',
    jsonld: { '@context': 'https://schema.org', '@type': 'Quiz', name: 'Dialekttesten: Hvor kommer du fra?', url: `${BASE}/test/`, inLanguage: 'nb', about: 'Norske dialekter', educationalLevel: 'Alle', description: `${SPORSMAL.length} spørsmål om uttale og ord som gjetter hvilken norsk dialekt du har.` },
  }));
  urls.push(['/test/', 'monthly']);
}

// arkiv
const days = []; for (let n = todayN - 1; n >= 1; n--) if (schedule.days[n - 1]) days.push(n);
await write('arkiv/index.html', layout({
  title: `Arkiv – spill tidligere dager | ${NAVN}`,
  description: `Gikk du glipp av en dag? Spill alle tidligere runder av ${NAVN}.`,
  canonical: '/arkiv/',
  body: `<main class="tekst"><h1>Arkiv</h1><p class="ingress">Spill tidligere dager. Arkivspill teller ikke på dager på rad.</p>
<ul class="dagsliste">${days.map((n) => `<li><a href="/?dag=${n}">${NAVN} #${n}</a><span class="liten">${dateNo(dateOf(n))}</span><span class="ok" data-dag="${n}"></span></li>`).join('') || '<li>Arkivet fylles opp fra og med i morgen.</li>'}</ul>
<script>document.querySelectorAll('[data-dag]').forEach(function(e){try{var s=JSON.parse(localStorage.getItem('kd:dag:'+e.dataset.dag)||'null');if(s&&s.guesses&&s.guesses.length>=5){var t=s.guesses.reduce(function(a,g){return a+g.p},0);e.textContent='✓ '+t.toLocaleString('nb-NO')+' poeng'}}catch(x){}})</script>
${playCta}</main>`,
}));
urls.push(['/arkiv/', 'daily']);

// om
await write('om/index.html', layout({
  title: `Om ${NAVN} – lydkilde, poeng og kreditering`,
  description: `Hvordan ${NAVN} fungerer, hvor lydklippene kommer fra, hvordan poengene regnes ut, og hvem som skal krediteres.`,
  canonical: '/om/',
  body: `<main class="tekst"><h1>Om ${NAVN}</h1>
<p class="ingress">${NAVN} er et gratis, daglig dialektspill. Hver dag får alle de samme fem stemmene, og du skal finne ut hvor i Norge de kommer fra.</p>
<h2>Poeng</h2><p>Svaret er kommunen personen oppga som hjemsted. Treffer du innenfor 25 km, får du 5 000 poeng. Lenger unna faller poengene jevnt: rundt 3 900 poeng på 100 km, 2 800 på 200 km og 1 000 på 500 km. En dag gir maksimalt 25 000 poeng.</p>
<p>I delingsteksten betyr 🟩 minst 4 000 poeng, 🟨 minst 2 500, 🟧 minst 1 000 og 🟥 under 1 000.</p>
<h2 id="kilder">Lydklippene</h2>
<p>Alle lydklippene kommer fra <a href="https://www.nb.no/sprakbanken/ressurskatalog/oai-nb-no-sbr-31/" rel="noopener">NB Tale – taledatabase for norsk</a>, laget av Lingit AS for Nasjonalbiblioteket og Språkbanken og tatt opp 2012–2015. Vi bruker modul 3, der talerne snakker fritt i rundt to minutter. NB Tale er publisert med lisensen <a href="https://creativecommons.org/publicdomain/zero/1.0/" rel="noopener">CC0</a> (fri bruk). Permanent lenke: hdl:21.11146/31.</p>
<p>Vi har bare brukt talere med norsk som morsmål, og vi har utelatt dem som selv sa at de ikke snakker typisk for hjemstedet sitt. Fra hvert opptak har vi klippet ut korte biter på 5–12 sekunder. Hvert klipp er valgt ut fra transkripsjonen, og vi har lest gjennom alle før de ble tatt med. Klipp med navn, steder, arbeidsplass, helse, familieforhold eller andre personopplysninger er utelatt, og det samme er klipp som røper svaret. Vi viser ikke hvem talerne er, bare kommunen de oppga som hjemsted og dialektområdet vi har plassert kommunen i.</p>
<p>Teksten under hvert klipp er Språkbankens transkripsjon. Den er skrevet på bokmål, så den viser hva som ble sagt, ikke nøyaktig hvordan.</p>
<p>Kommunenavnene er slik de var da opptakene ble gjort. Noen kommuner er slått sammen siden.</p>
<h2>Dialektområdene</h2><p>Inndelingen i 22 områder er vår egen og følger omtrent fylkes- og regiongrensene. Kjennetegnene på <a href="/dialekt/">dialektsidene</a> er hentet fra Store norske leksikon, med lenke til kilden ved hvert punkt. Ser du en feil, vil vi gjerne vite det.</p>
<h2>Kart</h2><p>Kartet bygger på fylkesgrenser fra Kartverket (CC BY 4.0, via robhop/fylker-og-kommuner) og nabolandene fra Natural Earth (offentlig eie). Kartmotoren deler vi med søsterspillet <a href="https://tidsbilde.no/" rel="noopener">Tidsbilde</a>.</p>
<h2>Kontakt</h2><p>Kjenner du igjen din egen stemme og vil at klippet skal fjernes, eller har du funnet en feil? Si fra via <a href="https://github.com/neimenhalao/koredufra/issues" rel="noopener">GitHub-siden til prosjektet</a>, så retter vi det.</p>
<p><a href="/personvern/">Les om personvern</a></p>
${playCta}</main>`,
}));
urls.push(['/om/', 'monthly']);

// personvern
await write('personvern/index.html', layout({
  title: `Personvern | ${NAVN}`,
  description: `Hvordan ${NAVN} behandler personvern: ingen informasjonskapsler, ingen innlogging, anonym telling av sidevisninger.`,
  canonical: '/personvern/',
  body: `<main class="tekst"><h1>Personvern</h1>
<p class="ingress">${NAVN} har ingen innlogging, ingen annonser og ingen informasjonskapsler (cookies) som sporer deg.</p>
<h2>Det som lagres hos deg</h2><p>Resultatene dine og hvor mange dager på rad du har spilt, lagres bare i nettleseren din (localStorage). Det sendes ikke til oss. Du kan slette det ved å tømme nettstedsdataene i nettleseren.</p>
<h2>Telling av besøk</h2><p>Vi teller sidevisninger med <a href="https://www.goatcounter.com/" rel="noopener">GoatCounter</a>. GoatCounter bruker ikke informasjonskapsler, lagrer ikke IP-adresser og sporer deg ikke på tvers av nettsteder. Vi ser bare samlede tall, for eksempel hvor mange som spilte i dag og hvilke sider som er mest besøkt.</p>
<h2>Drift</h2><p>Nettstedet ligger på GitHub Pages. Som alle nettjenester logger GitHub tekniske opplysninger som IP-adresse når du henter sidene. Vi har ikke tilgang til disse loggene. Les mer i <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener">GitHubs personvernerklæring</a>.</p>
<h2>Stemmene i spillet</h2><p>Lydklippene er hentet fra NB Tale, som Språkbanken ved Nasjonalbiblioteket har publisert fritt (CC0). Opptakene ble gjort i 2012–2015 for en åpen taledatabase. Vi viser aldri navn eller andre opplysninger om talerne, bare kommunen de oppga som hjemsted. Vi har lest gjennom alle transkripsjonene og utelatt klipp med personopplysninger.</p>
<p>Kjenner du igjen din egen stemme og vil at klippet skal fjernes fra spillet? Si fra via <a href="https://github.com/neimenhalao/koredufra/issues" rel="noopener">GitHub-siden til prosjektet</a>, så fjerner vi det.</p>
${playCta}</main>`,
}));
urls.push(['/personvern/', 'yearly']);

// 404, sitemap, robots
await write('404.html', layout({ title: `Fant ikke siden | ${NAVN}`, description: 'Siden finnes ikke.', canonical: '/404', noindex: true, body: `<main class="tekst"><h1>Kor e den siden frå?</h1><p>Vi fant den ikke.</p><p><a class="knapp hoved" href="/">Til dagens spill</a></p></main>` }));
await write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, f]) => `<url><loc>${BASE}${u}</loc><changefreq>${f}</changefreq></url>`).join('\n')}\n</urlset>\n`);
await write('robots.txt', NOINDEX ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);
await write('.nojekyll', '');
// sider som er endret i dag (gårsdagens klipp havner på dialektsidene) → IndexNow
const fresh = new Set(['/', '/arkiv/', '/dialekt/']);
for (const k of published.filter((p) => p.day === todayN - 1)) fresh.add(`/dialekt/${k.omr}/`);
await write('indexnow.json', JSON.stringify([...fresh].map((u) => BASE + u)));
if (BP) {
  const c = await readFile('dist/js/config.js', 'utf8');
  await writeFile('dist/js/config.js', c.replace("export const BASE = '';", `export const BASE = '${BP}';`));
  const m = await readFile('dist/manifest.webmanifest', 'utf8');
  await writeFile('dist/manifest.webmanifest', m.replace(/"\//g, `"${BP}/`));
}
console.log(`Bygget ${TODAY} (dag ${todayN}): ${maxDay} dagsfiler, ${copied.size} lydfiler, ${published.length} publiserte klipp, ${OMRADER.length} dialektsider. Dager i plan: ${schedule.days.length} (buffer: ${schedule.days.length - todayN} dager etter i dag)`);
