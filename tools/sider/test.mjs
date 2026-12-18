// Dialekttesten: /test/ og delingssidene /test/<område>/. Brukes av tools/build.mjs.
// Delingssidene har noindex og ligger ikke i sitemap. De finnes bare for å gi et godt forhåndsvisningsbilde og sende mottakeren til testen.
// Bildene (site/og/test/<område>.png) lages med node tools/make-og-test.mjs.
import { access } from 'node:fs/promises';
import { SPORSMAL } from '../../data/test.mjs';
import { OMRADER, LANDSDEL, iNavn } from '../../data/omrader-def.mjs';
import { project } from '../proj.mjs';
import { VIEWBOX } from '../../site/js/norge.js';

// ctx kommer fra build.mjs: { layout, write, urls, esc, BASE, NAVN, MINI_LAND, MINI_NABO, kommunerIOmr, playCta }
export async function byggTest({ layout, write, urls, esc, BASE, NAVN, MINI_LAND, MINI_NABO, kommunerIOmr, playCta, verden, hylle }) {
  const css = '<link rel="stylesheet" href="/css/test.css">';
  const antall = SPORSMAL.length;
  const snl = (s) => `https://snl.no/${s}`;
  const testData = {
    omr: Object.fromEntries(OMRADER.map((o) => [o.slug, { navn: o.navn, i: iNavn(o), land: o.land }])),
    land: LANDSDEL,
    sp: SPORSMAL.map(({ id, sp, hjelp, valg }) => ({ id, sp, hjelp, valg })),
  };
  const prikker = (valgt) => OMRADER.flatMap((o) => [...kommunerIOmr(o.slug).values()].map(([lon, lat]) => {
    const [x, y] = project(lon, lat);
    return { pa: o.slug === valgt, html: `<circle class="punkt${valgt ? (o.slug === valgt ? ' topp1' : ' annet') : ''}" data-omr="${o.slug}" cx="${Math.round(x)}" cy="${Math.round(y)}" r="${o.slug === valgt ? 26 : 13}"/>` };
  })).sort((a, b) => a.pa - b.pa).map((p) => p.html).join('');
  const kart = (label, valgt) => `<svg viewBox="${VIEWBOX.join(' ')}" role="img" aria-label="${esc(label)}"><path class="nabo" d="${MINI_NABO}"/><path class="fylke" d="${MINI_LAND}"/>${prikker(valgt)}</svg>`;
  const alleKilder = [...new Set(SPORSMAL.flatMap((q) => q.kilder))].sort((a, b) => decodeURIComponent(a).localeCompare(decodeURIComponent(b), 'nb'));

  await write('test/index.html', layout({
    title: `Dialekttest: Hvor kommer jeg fra? Svar på ${antall} spørsmål | ${NAVN}`,
    description: `Gratis dialekttest: Svar på ${antall} raske spørsmål om hvordan du sier «jeg», «ikke» og «sola», og se på kartet hvor i Norge dialekten din hører hjemme.`,
    canonical: '/test/', verden: verden('test'), image: '/og-test.png', head: css,
    body: `<div class="bunnhylle">${hylle('test')}</div>
<main class="tekst testside">
<img class="testplakat" src="/ill/test.svg" alt="" width="400" height="260">
<h1>Dialekttesten: Hvor kommer du fra?</h1>
<p class="ingress">Dialekttesten gjetter hvor i Norge du kommer fra, ut fra hvordan du snakker. Svar på ${antall} raske spørsmål, så ser du på kartet hvilke av 22 dialektområder du ligner mest på.</p>
<div id="test" data-fase="start"><div class="kort testkort"><p>Svar slik du snakker til vanlig med familie og venner, ikke slik du skriver. Er du usikker, trykker du «Vet ikke».</p><button id="start" class="knapp hoved">Start testen</button><p class="liten">Tar et par minutter. Svarene blir på din enhet: De lagres ikke og sendes ikke til oss.</p></div></div>
<figure class="minikart testkart" id="testkart" hidden>${kart('Kart over Norge der de mest sannsynlige dialektområdene er tydeligst')}</figure>
<script type="application/json" id="testdata">${JSON.stringify(testData).replace(/</g, '\\u003c')}</script>
<h2>Slik virker dialekttesten</h2>
<p>Hvert spørsmål handler om et kjent dialekttrekk: ordet for «jeg» og «ikke», hvordan du bøyer «båt» og «flaske», tjukk l, skarre-r, j-lyd i «mannj», bløte konsonanter og tonen i «sola». For hvert svar sjekker testen hvilke av de 22 dialektområdene som har det trekket ifølge Store norske leksikon. Områdene som passer best med alle svarene dine, får høyest sannsynlighet.</p>
<p>Testen er en lek, ikke en fagdialektologisk analyse. Dialektene varierer mye fra bygd til bygd og mellom generasjoner, og mange unge snakker mer likt enn foreldrene. Trekk som ikke er beskrevet for et område, teller verken for eller mot det.</p>
<h2>Hva skjer med svarene mine?</h2>
<p>Svarene finnes bare i nettleseren din til du lukker siden. De lagres ikke og sendes ikke til oss. Hvis du velger å dele resultatet, står dialektområdet i lenken du deler, og bildet viser områdene du ligner mest på. Svarene dine er aldri med.</p>
<h2>Spørsmålene</h2>
<ol class="testliste">${SPORSMAL.map((q) => `<li><b>${esc(q.sp)}</b> ${q.valg.map((v) => esc(v.t)).join(' · ')}</li>`).join('')}</ol>
<p>Vil du høre forskjellene? På <a href="/dialekt/">dialektsidene</a> finner du lydeksempler og kjennetegn for hvert område.</p>
${playCta}
<h2>Kilder</h2>
<ul class="kilder">${alleKilder.map((s) => `<li><a href="${snl(s)}" rel="noopener">${esc(decodeURIComponent(s).replace(/_/g, ' '))} – Store norske leksikon</a></li>`).join('')}</ul>
</main>`,
    scripts: '<script type="module" src="/js/test.js"></script>',
    jsonld: { '@context': 'https://schema.org', '@type': 'Quiz', name: 'Dialekttesten: Hvor kommer du fra?', url: `${BASE}/test/`, inLanguage: 'nb', about: 'Norske dialekter', educationalLevel: 'Alle', description: `${antall} spørsmål om uttale og ord som gjetter hvilken norsk dialekt du har.` },
  }));
  urls.push(['/test/', 'monthly']);

  for (const o of OMRADER) {
    const bilde = `/og/test/${o.slug}.png`;
    const finnes = await access(`site${bilde}`).then(() => true, () => false);
    if (!finnes) console.warn(`Mangler delingsbilde for ${o.slug}: kjør node tools/make-og-test.mjs`);
    await write(`test/${o.slug}/index.html`, layout({
      title: `Dialekttesten tror jeg kommer fra ${o.navn}. Hva tror den om deg?`,
      description: `Svar på ${antall} raske spørsmål om hvordan du snakker, og se hvor i Norge dialekten din hører hjemme. Gratis, uten innlogging.`,
      canonical: `/test/${o.slug}/`, verden: verden('test'), noindex: true, image: finnes ? bilde : '/og-test.png', head: css,
      body: `<main class="tekst testside">
<div class="kort delt">
<div class="delt-tekst"><p class="overtittel">Noen har delt et resultat med deg</p>
<h1>Dialekttesten gjettet på ${esc(o.navn)}</h1>
<p>Hva tror den om deg? Svar på ${antall} raske spørsmål om hvordan du snakker.</p>
<a class="knapp hoved stor-knapp" href="/test/#start">Ta dialekttesten</a></div>
<figure class="minikart testkart">${kart(`Kart over Norge med ${o.navn} markert`, o.slug)}</figure>
</div>
<p><a href="/dialekt/${o.slug}/">Hør hvordan de snakker ${esc(iNavn(o))}</a></p>
${playCta}
</main>`,
    }));
  }
}
