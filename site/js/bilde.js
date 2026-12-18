// Resultatbilde (1080 × 1350) tegnet i nettleseren, med plakaten og fargene til spillet. Viser aldri steder eller svar.
import { BASE } from './config.js';

const SANS = '"Avenir Next", "Segoe UI", system-ui, -apple-system, Roboto, sans-serif', TITTEL = 'Caprasimo, "Cooper Black", Georgia, serif';
const FARGE = (p) => (p >= 4000 ? '#37c978' : p >= 2500 ? '#ffd84d' : p >= 1000 ? '#ff9a3d' : '#ff6b5a');
const hentPlakat = (navn) => new Promise((ok) => { const b = new Image(); b.onload = () => ok(b); b.onerror = () => ok(null); b.src = `${BASE}/ill/${navn}.svg`; });

export async function lagBilde({ overtittel, stort, enhet, tittel, poeng = [], oppfordring }) {
  const stil = getComputedStyle(document.body), g = stil.getPropertyValue('--g').trim() || '#0f5c6b', a = stil.getPropertyValue('--a').trim() || '#ffc93c';
  const [plakat] = await Promise.all([hentPlakat(document.body.dataset.ill || 'dagens'), document.fonts?.load(`80px ${TITTEL}`).catch(() => {})]);
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
  const x = c.getContext('2d');
  const boks = (X, Y, w, h, r, farge) => { x.fillStyle = farge; x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); x.fill(); };
  const tekst = (t, y, px, farge, { font = TITTEL, vekt = 400, maks = 960, X = 540 } = {}) => {
    for (; ; px -= 2) { x.font = `${vekt} ${px}px ${font}`; if (px <= 20 || x.measureText(t).width <= maks) break; }
    x.textAlign = 'center'; x.fillStyle = farge; x.fillText(t, X, y);
  };
  boks(0, 0, 1080, 1350, 0, g);
  if (plakat) x.drawImage(plakat, 0, 0, 1080, 702);
  boks(60, 682, 960, 520, 48, 'rgba(0,0,0,.28)'); boks(60, 670, 960, 520, 48, '#fffdf7');
  tekst(overtittel, 748, 46, '#20262b', { font: SANS, vekt: 700, maks: 860 });
  tekst(stort, 932, 190, g, { maks: 860 });
  tekst(enhet, 990, 42, '#5b605c', { font: SANS, vekt: 650, maks: 860 });
  tekst(tittel, poeng.length ? 1070 : 1104, 70, '#20262b', { maks: 860 });
  poeng.forEach((p, i) => boks(540 - (poeng.length * 84 - 12) / 2 + i * 84, 1098, 72, 64, 16, FARGE(p)));
  const bredde = (x.font = `400 46px ${TITTEL}`, x.measureText('koredufra.no').width + 64);
  boks(1020 - bredde, 1236, bredde, 74, 37, a); tekst('koredufra.no', 1288, 46, '#2b1d00', { X: 1020 - bredde / 2 });
  x.textAlign = 'left'; let px = 40; do { x.font = `700 ${px}px ${SANS}`; px -= 2; } while (px > 22 && x.measureText(oppfordring).width > 920 - bredde);
  x.fillStyle = '#fff'; x.fillText(oppfordring, 60, 1286);
  return new Promise((ok, feil) => c.toBlob((b) => (b ? ok(b) : feil(new Error('bilde'))), 'image/png'));
}
