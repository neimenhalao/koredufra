// HTML for ekstrainnholdet på dialektsidene (data/omrader-ekstra.mjs): underkapitler, spørsmål og svar. Brukes av tools/build.mjs.
import { EKSTRA } from '../../data/omrader-ekstra.mjs';

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const kilde = (u) => (u ? ` <a href="${esc(u)}" rel="noopener">Kilde</a>` : '');
const avsnitt = (a = []) => a.map(([t, u]) => `<p class="kjennetegn">${esc(t)}${kilde(u)}</p>`).join('');

export function dialektEkstra(slug) {
  const x = EKSTRA[slug] || {};
  return {
    tittel: x.tittel, h1: x.h1, beskrivelse: x.beskrivelse, ingress: x.ingress, kilder: x.kilder || [],
    // erstatter «Kjennetegn»-lista når siden dekker flere områder folk søker etter hver for seg
    kjennetegn: x.kjennetegn && x.kjennetegn.map((s) => `<h2>${esc(s.h2)}</h2><p>${esc(s.intro)}</p><ul class="kjennetegn">${s.punkter.map(([t, u]) => `<li>${esc(t)}${kilde(u)}</li>`).join('')}</ul>`).join('\n'),
    seksjoner: (x.seksjoner || []).map((s) => `<h2>${esc(s.h2)}</h2>${avsnitt(s.avsnitt)}${(s.deler || []).map((d) => `<h3>${esc(d.h3)}</h3>${avsnitt(d.avsnitt)}`).join('')}`).join('\n'),
    faq: x.faq ? `<h2>Spørsmål og svar</h2>${x.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}` : '',
    jsonld: x.faq ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: x.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : [],
  };
}
