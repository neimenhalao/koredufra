// Stedsnavn på kartet: hvilke navn det er plass til ved hvert zoomnivå, og hvilket fylke og sted nåla står ved.
// Ren logikk uten nettleser (testes med «npm test»).
import { FYLKER } from './norge.js';

const kortFylke = (n) => n.split(' - ')[0];
let ringer;
function fylkesringer() {
  return ringer ||= FYLKER.map((f) => ({
    navn: kortFylke(f.name),
    r: f.d.split('M').filter(Boolean).map((d) => {
      const p = d.replace(/Z\s*$/, '').split('L').map((q) => q.trim().split(/[\s,]+/).map(Number));
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      return { p, x0, y0, x1, y1 };
    }),
  }));
}
export function fylkeVed(x, y) {
  for (const { navn, r } of fylkesringer()) {
    let inne = false;
    for (const { p, x0, y0, x1, y1 } of r) {
      if (x < x0 || x > x1 || y < y0 || y > y1) continue;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [ax, ay] = p[i], [bx, by] = p[j];
        if ((ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inne = !inne;
      }
    }
    if (inne) return navn;
  }
  return null;
}
// Nærmeste sted, men helst et navn folk kjenner: lite kjente steder (langt ned på lista) må ligge merkbart nærmere.
export function naermesteSted(steder, x, y) {
  let best = null, b = Infinity;
  for (const s of steder) { const d = Math.hypot(s.x - x, s.y - y) + (s.nr < 170 ? 0 : s.nr < 380 ? 5 : 14); if (d < b) { b = d; best = s; } }
  return best;
}
export function beskrivSted(steder, x, y) {
  const f = fylkeVed(x, y), s = naermesteSted(steder, x, y);
  if (!s) return f || '';
  return f && f !== s.navn ? `${f}, nær ${s.navn}` : `Nær ${s.navn}`;
}

// Velger navn som får plass uten å overlappe. Alt regnes i skjermpunkter: posisjon / s (km per punkt).
// steder: sortert med de viktigste først. hindre: [{x0,y0,x1,y1}] i kartenheter. Svaret: Map(sted → 'h' | 'v').
const RUTE = 60;
// Tre nivåer, så øyet finner storbyene først: 1 storby, 2 kjent by, 3 mindre sted. f: bokstavhøyde, tegn: bredde per bokstav, luft: avstand til andre navn.
const STORBY = new Set(['Oslo', 'Bergen', 'Trondheim', 'Stavanger', 'Kristiansand', 'Tromsø', 'Bodø', 'Ålesund', 'Drammen', 'Fredrikstad']);
export const nivaa = (st) => (st.fylke ? 0 : STORBY.has(st.navn) ? 1 : st.nr < 46 ? 2 : 3);
export const STIL = [
  { f: 9.5, tegn: 8, luft: 8 },
  { f: 14, h: 6, tegn: 7.8, luft: 0.5, r: 4 }, // lite luft: storbyene skal alltid få plass
  { f: 11.5, tegn: 6.5, luft: 8, r: 2.6 },
  { f: 10.5, tegn: 5.9, luft: 14, r: 1.9 },
];
// Oversikten viser bare kjente navn: hvor mange av stedene (fra toppen av lista) som er med ved hvert nivå
export const antallVed = (s) => (s > 3 ? 46 : s > 1.7 ? 85 : s > 0.9 ? 220 : s > 0.45 ? 450 : Infinity);
// venstre og høyre grense for navn, så de ikke kuttes i oversikten
export const grenseFor = (vb) => [vb[0] - 60, vb[0] + vb[2]];
export function plasserNavn(steder, s, hindre = [], grense = null) {
  const rutenett = new Map(), ut = new Map();
  const ruter = (b, f) => { for (let i = Math.floor(b.x0 / RUTE); i <= Math.floor(b.x1 / RUTE); i++) for (let j = Math.floor(b.y0 / RUTE); j <= Math.floor(b.y1 / RUTE); j++) if (f(`${i},${j}`)) return true; return false; };
  const opptatt = (b) => ruter(b, (k) => rutenett.get(k)?.some((o) => b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0));
  const legg = (b) => ruter(b, (k) => { rutenett.has(k) ? rutenett.get(k).push(b) : rutenett.set(k, [b]); return false; });
  for (const h of hindre) legg({ x0: h.x0 / s, y0: h.y0 / s, x1: h.x1 / s, y1: h.y1 / s });
  for (const st of steder.slice(0, antallVed(s))) {
    const x = st.x / s, y = st.y / s, { f, h = f * 0.6, tegn, luft } = STIL[nivaa(st)], w = st.navn.length * tegn;
    const sider = st.fylke ? [['m', { x0: x - w / 2, x1: x + w / 2 }]] : [['h', { x0: x - 3, x1: x + 7 + w }], ['v', { x0: x - 7 - w, x1: x + 3 }]];
    for (const [side, b] of sider) {
      b.y0 = y - h; b.y1 = y + h;
      if (grense && (b.x0 < grense[0] / s || b.x1 > grense[1] / s)) continue; // navnet ville blitt kuttet i kanten
      if (opptatt({ x0: b.x0 - luft, x1: b.x1 + luft, y0: b.y0 - luft / 2, y1: b.y1 + luft / 2 })) continue;
      legg(b); ut.set(st, side); break;
    }
  }
  return ut;
}
