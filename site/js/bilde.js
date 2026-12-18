// Resultatbilde (1080 × 1080) tegnet i nettleseren. Viser aldri steder eller svar.
import { VIEWBOX, FYLKER } from './norge.js';

const FONT = '"Avenir Next", "Segoe UI", system-ui, -apple-system, Roboto, sans-serif';
const FARGE = (p) => (p >= 4000 ? '#3fae64' : p >= 2500 ? '#ffd84d' : p >= 1000 ? '#ff9a3d' : '#e4572e');

export async function lagBilde({ overtittel, stort, enhet, tittel, poeng = [], oppfordring }) {
  const c = document.createElement('canvas'); c.width = c.height = 1080;
  const x = c.getContext('2d');
  const boks = (X, Y, w, h, r, farge) => { x.fillStyle = farge; x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); x.fill(); };
  const tekst = (t, X, y, px, vekt, farge, maks = 920) => {
    for (; ; px -= 2) { x.font = `${vekt} ${px}px ${FONT}`; if (px <= 20 || x.measureText(t).width <= maks) break; }
    x.fillStyle = farge; x.fillText(t, X, y);
  };
  boks(0, 0, 1080, 1080, 0, '#0f4c5c');
  x.save(); // Norge som svak bakgrunn
  const s = 1040 / VIEWBOX[3]; x.translate(230, 20); x.scale(s, s); x.translate(-VIEWBOX[0], -VIEWBOX[1]);
  x.fillStyle = '#185d6f'; for (const f of FYLKER) x.fill(new Path2D(f.d));
  x.restore();
  tekst(overtittel, 80, 150, 58, 700, '#d8eef2');
  tekst(stort, 80, 390, 230, 800, '#ffffff');
  tekst(enhet, 80, 465, 46, 600, '#d8eef2');
  tekst(tittel, 80, 595, 78, 800, '#ffc23d');
  poeng.forEach((p, i) => boks(80 + i * 138, 660, 116, 116, 24, FARGE(p)));
  tekst(oppfordring, 80, poeng.length ? 866 : 730, 48, 600, '#ffffff');
  x.font = `800 52px ${FONT}`;
  boks(80, 914, x.measureText('koredufra.no').width + 72, 92, 46, '#ffc23d');
  tekst('koredufra.no', 116, 978, 52, 800, '#3b2a00');
  return new Promise((ok, feil) => c.toBlob((b) => (b ? ok(b) : feil(new Error('bilde'))), 'image/png'));
}
