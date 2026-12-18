// SVG-kart over Norge med panorering, zoom og nål. Kartmotoren er gjenbrukt fra Tidsbilde.
import { VIEWBOX, FYLKER, NABO } from './norge.js';
import { project, unproject } from './proj.js';
import { STEDER } from './steder.js';
import { plasserNavn, grenseFor, beskrivSted, nivaa, STIL } from './sted.js';

const NS = 'http://www.w3.org/2000/svg';
const FYLKESNAVN = [
  ['Finnmark', 25.3, 69.75], ['Troms', 19.6, 69.05], ['Nordland', 14.6, 66.75], ['Trøndelag', 11.6, 64.05], ['Møre og Romsdal', 8.3, 62.75],
  ['Vestland', 6.6, 60.95], ['Innlandet', 9.9, 61.55], ['Rogaland', 6.45, 59.2], ['Agder', 7.7, 58.6], ['Telemark', 8.5, 59.45],
  ['Buskerud', 9.1, 60.2], ['Vestfold', 10.05, 59.3], ['Akershus', 11.2, 60.15], ['Østfold', 11.3, 59.4],
];
// Alle steder som kan få navn på kartet, viktigste først. Fylkesnavnene kommer rett etter de største byene.
const STED = STEDER.map(([navn, lon, lat], nr) => { const [x, y] = project(lon, lat); return { navn, x, y, nr }; });
const FYLKE = FYLKESNAVN.map(([navn, lon, lat]) => { const [x, y] = project(lon, lat); return { navn: navn.toUpperCase(), x, y, fylke: true }; });
const NAVN = [...STED.slice(0, 11), ...FYLKE, ...STED.slice(11)];
const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };

export class NorgesKart {
  constructor(host, { onPick, navn } = {}) {
    this.host = host; this.onPick = onPick; this.locked = false;
    this.navnfilter = navn; // navn: (sted) => bool, for spill der kartet ikke kan røpe svaret
    this.svg = el('svg', { class: 'kart', role: onPick ? 'application' : 'img', 'aria-label': 'Kart over Norge. Trykk der du tror personen kommer fra. Med tastatur: piltastene flytter nåla, pluss og minus zoomer, Enter gjetter.' });
    if (onPick) this.svg.setAttribute('tabindex', '0');
    this.g = el('g');
    this.g.append(el('path', { d: NABO, class: 'nabo' }));
    for (const f of FYLKER) { const p = el('path', { d: f.d, class: 'fylke' }); const t = el('title'); t.textContent = f.name; p.append(t); this.g.append(p); }
    this.byer = el('g', { class: 'byer' });
    this.byer.setAttribute('aria-hidden', 'true');
    this.navn = new Map(); // sted → elementer, laget første gang navnet får plass
    this.lag = el('g');
    this.svg.append(this.g, this.byer, this.lag);
    host.append(this.svg);
    this.full = [...VIEWBOX];
    this.vb = [...VIEWBOX];
    this.apply();
    this.#events();
    new ResizeObserver(() => this.apply()).observe(this.svg);
  }

  apply() {
    this.svg.setAttribute('viewBox', this.vb.join(' '));
    // hold markører og tekst like store på skjermen
    const s = this.scale();
    this.svg.style.setProperty('--s', s);
    this.lag.querySelectorAll('[data-r]').forEach((c) => c.setAttribute('r', c.dataset.r * s));
    this.svg.querySelectorAll('.fylke').forEach((p) => p.style.strokeWidth = 0.8 * s);
    this.lag.querySelectorAll('line').forEach((l) => { l.style.strokeWidth = 2.2 * s; l.style.strokeDasharray = `${6 * s} ${4 * s}`; });
    this.lag.querySelectorAll('.fasitnavn').forEach((t) => { t.style.fontSize = 13 * s + 'px'; t.setAttribute('dy', -t.dataset.dy * s); t.style.strokeWidth = 3.5 * s; });
    this.lag.querySelectorAll('.pinnebokstav').forEach((t) => { t.style.fontSize = 12 * s + 'px'; t.setAttribute('dy', 4.3 * s); });
    this.#ramme ||= requestAnimationFrame(() => { this.#ramme = 0; this.#tegnNavn(this.scale()); });
  }

  // Stedsnavn: flere jo lenger inn man zoomer, aldri oppå hverandre eller oppå fasiten.
  // Tegnes høyst én gang per skjermoppdatering, og bare navnene i og rett utenfor utsnittet.
  #navnS = 0; #plassS = 0; #nyeNavn = true; #ramme = 0; #plass = new Map();
  #tegnNavn(s) {
    if (this.#nyeNavn || Math.abs(s / this.#plassS - 1) > 0.03) {
      this.#nyeNavn = false; this.#plassS = s;
      const hindre = [...this.lag.querySelectorAll('.fasitnavn')].map((t) => {
        const x = +t.getAttribute('x'), y = +t.getAttribute('y'), w = (t.textContent.length * 4.2 + 6) * s;
        return { x0: x - w, x1: x + w, y0: y - (+t.dataset.dy + 13) * s, y1: y + 9 * s };
      });
      this.#plass = plasserNavn(this.navnfilter ? NAVN.filter(this.navnfilter) : NAVN, s, hindre, grenseFor(VIEWBOX));
    }
    const nyS = s !== this.#navnS; this.#navnS = s;
    if (nyS) { this.byer.style.fontSize = 10 * s + 'px'; this.byer.style.strokeWidth = 3 * s + 'px'; }
    const w = (this.svg.clientWidth || 300) * s, h = (this.svg.clientHeight || 300) * s, mx = this.vb[0] + this.vb[2] / 2, my = this.vb[1] + this.vb[3] / 2, kant = 130 * s;
    const iBildet = (st) => Math.abs(st.x - mx) < w / 2 + kant && Math.abs(st.y - my) < h / 2 + kant;
    for (const [st, e] of this.navn) if (!this.#plass.has(st) || !iBildet(st)) { e.t.remove(); e.c?.remove(); this.navn.delete(st); }
    for (const [st, side] of this.#plass) {
      if (!iBildet(st)) continue;
      let e = this.navn.get(st); const ny = !e;
      if (ny) {
        e = { n: nivaa(st), t: el('text', { class: st.fylke ? 'fylkesnavn' : `bynavn n${nivaa(st)}` }), c: st.fylke ? null : el('circle', { cx: st.x, cy: st.y, class: `by n${nivaa(st)}` }) };
        e.t.textContent = st.navn; this.navn.set(st, e);
      }
      if (ny || nyS || e.side !== side) {
        e.side = side;
        e.t.setAttribute('x', st.x + (side === 'h' ? 7 : side === 'v' ? -7 : 0) * s); e.t.setAttribute('y', st.y + 0.35 * STIL[e.n].f * s);
        e.t.setAttribute('text-anchor', side === 'h' ? 'start' : side === 'v' ? 'end' : 'middle');
        e.c?.setAttribute('r', STIL[e.n].r * s);
      }
      if (ny) { if (e.c) this.byer.append(e.c); this.byer.append(e.t); }
    }
  }
  // «Vestland, nær Førde» for nåla, til hjelp når man gjetter
  beskrivNaal() { return this.guess ? beskrivSted(STED, ...this.guess) : ''; }
  scale() { const w = this.svg.clientWidth || 300, h = this.svg.clientHeight || 300; return Math.max(this.vb[2] / w, this.vb[3] / h); }

  toMap(cx, cy) {
    const r = this.svg.getBoundingClientRect();
    const s = this.scale();
    // preserveAspectRatio xMidYMid meet
    const ox = this.vb[0] - (r.width * s - this.vb[2]) / 2, oy = this.vb[1] - (r.height * s - this.vb[3]) / 2;
    return [ox + (cx - r.left) * s, oy + (cy - r.top) * s];
  }

  zoom(f, cx, cy) {
    const [mx, my] = cx == null ? [this.vb[0] + this.vb[2] / 2, this.vb[1] + this.vb[3] / 2] : this.toMap(cx, cy);
    let w = this.vb[2] * f, h = this.vb[3] * f;
    const min = 40, max = this.full[2] * 1.1;
    if (w < min) { h *= min / w; w = min; }
    if (w > max) { h *= max / w; w = max; }
    const k = w / this.vb[2];
    this.vb = [mx - (mx - this.vb[0]) * k, my - (my - this.vb[1]) * k, w, h];
    this.apply();
  }
  // flytt utsnittet så punktet er synlig
  vis(x, y) { const [a, b, w, h] = this.vb; if (x < a || x > a + w || y < b || y > b + h) { this.vb = [x - w / 2, y - h / 2, w, h]; this.apply(); } }
  reset() { this.vb = [...this.full]; this.apply(); }

  fit(points, pad = 60) {
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
    let x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, w = Math.max(...xs) - x0 + pad, h = Math.max(...ys) - y0 + pad;
    const r = this.svg.getBoundingClientRect(), ar = (r.width || 1) / (r.height || 1);
    if (w / h < ar) { const nw = h * ar; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / ar; y0 -= (nh - h) / 2; h = nh; }
    if (w < 120) { const k = 120 / w; x0 -= (w * k - w) / 2; y0 -= (h * k - h) / 2; w *= k; h *= k; }
    this.vb = [x0, y0, w, h]; this.apply();
  }

  #events() {
    const pts = new Map(); let moved = 0, last = null, pinch = null;
    this.svg.addEventListener('pointerdown', (e) => {
      this.svg.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 1) { moved = 0; last = [e.clientX, e.clientY]; }
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); moved = 99; }
    });
    this.svg.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2 && pinch) {
        const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        this.zoom(pinch / d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; return;
      }
      if (pts.size === 1 && last) {
        const dx = e.clientX - last[0], dy = e.clientY - last[1]; moved += Math.abs(dx) + Math.abs(dy);
        if (moved > 6) { const s = this.scale(); this.vb[0] -= dx * s; this.vb[1] -= dy * s; this.apply(); }
        last = [e.clientX, e.clientY];
      }
    });
    const end = (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (pts.size === 0) {
        if (moved <= 6 && !this.locked && e.type === 'pointerup') {
          const [x, y] = this.toMap(e.clientX, e.clientY);
          this.setGuess(x, y);
          this.onPick?.(unproject(x, y));
        }
        pinch = null; last = null;
      }
    };
    this.svg.addEventListener('pointerup', end);
    this.svg.addEventListener('pointercancel', end);
    const retning = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    this.svg.addEventListener('keydown', (e) => {
      if (e.key === '+' || e.key === '-') { const g = this.guess; this.zoom(e.key === '+' ? 1 / 1.6 : 1.6); if (g && e.key === '+') this.vis(...g); e.preventDefault(); return; }
      const d = retning[e.key]; if (!d || this.locked) return;
      e.preventDefault();
      const steg = this.vb[2] / (e.shiftKey ? 12 : 50), [x, y] = this.guess || [this.vb[0] + this.vb[2] / 2, this.vb[1] + this.vb[3] / 2];
      this.setGuess(x + d[0] * steg, y + d[1] * steg); this.vis(...this.guess);
      this.onPick?.(unproject(...this.guess));
    });
    this.svg.addEventListener('wheel', (e) => { if (this.oversikt) return; e.preventDefault(); this.zoom(e.deltaY > 0 ? 1.2 : 1 / 1.2, e.clientX, e.clientY); }, { passive: false });
  }

  // oversikt: siden kan rulles over kartet, så det ikke blir en felle midt i resultatet
  showAll(list) {
    this.clear(); this.oversikt = true; this.svg.style.touchAction = this.host.style.touchAction = 'pan-y';
    const pts = [];
    for (const { lon, lat, glon, glat, merke, klasse = '' } of list) {
      const a = project(lon, lat); pts.push(a);
      if (glon != null) { const g = project(glon, glat); pts.push(g); this.lag.append(el('line', { x1: g[0], y1: g[1], x2: a[0], y2: a[1], class: 'avstand' }), el('circle', { cx: g[0], cy: g[1], class: 'gjett liten', 'data-r': 5 })); }
      this.lag.append(el('circle', { cx: a[0], cy: a[1], class: `fasit ${klasse}`, 'data-r': 7 }));
      const t = el('text', { x: a[0], y: a[1], class: 'fasitnavn', 'data-dy': 13 }); t.textContent = merke; this.lag.append(t);
    }
    this.#nyeNavn = true;
    // minst 32 px luft, så navnet over det øverste punktet får plass også på lave kart
    const ys = pts.map((p) => p[1]), h = this.svg.getBoundingClientRect().height || 300;
    this.locked = true; this.fit(pts, Math.max(80, ((Math.max(...ys) - Math.min(...ys)) * 32) / Math.max(60, h - 64)));
  }
  clear() { this.lag.replaceChildren(); this.#nyeNavn = true; this.guess = null; this.oversikt = false; this.svg.style.touchAction = this.host.style.touchAction = ''; }
  setGuess(x, y) {
    this.lag.querySelectorAll('.gjett, .pinnebokstav').forEach((e) => e.remove());
    this.lag.append(...this.#naal(x, y, this.spiller, this.bokstav)); this.guess = [x, y]; this.apply();
  }
  // spiller og bokstav brukes i Duell: nåla får spillerens farge og forbokstav
  spiller = ''; bokstav = '';
  #naal(x, y, klasse, bokstav) {
    const c = el('circle', { cx: x, cy: y, class: `gjett ${klasse}`, 'data-r': bokstav ? 10 : 7 });
    if (!bokstav) return [c];
    const t = el('text', { x, y, class: 'pinnebokstav' }); t.textContent = bokstav; return [c, t];
  }
  // Duell: fasiten og begge nålene. gjett: [{ ll: [lon, lat], klasse, bokstav }]
  showDuell(lon, lat, gjett, label) {
    this.clear();
    const a = project(lon, lat), pkt = gjett.map((g) => project(...g.ll));
    pkt.forEach((p, i) => this.lag.append(el('line', { x1: p[0], y1: p[1], x2: a[0], y2: a[1], class: `avstand ${gjett[i].klasse}` })));
    this.lag.append(el('circle', { cx: a[0], cy: a[1], class: 'fasit', 'data-r': 8 }));
    pkt.forEach((p, i) => this.lag.append(...this.#naal(...p, gjett[i].klasse, gjett[i].bokstav)));
    const t = el('text', { x: a[0], y: a[1], class: 'fasitnavn', 'data-dy': 16 }); t.textContent = label; this.lag.append(t);
    this.fit([a, ...pkt], Math.max(60, ...pkt.map((p) => 0.14 * Math.hypot(a[0] - p[0], a[1] - p[1]))));
  }
  visNavn(filter) { this.navnfilter = filter; this.#nyeNavn = true; this.apply(); }
  guessLonLat() { return this.guess ? unproject(...this.guess) : null; }
  showAnswer(lon, lat, guessLonLat, label) {
    const a = project(lon, lat);
    const items = [];
    if (guessLonLat) {
      const g = project(...guessLonLat);
      items.push(el('line', { x1: g[0], y1: g[1], x2: a[0], y2: a[1], class: 'avstand' }));
    }
    items.push(el('circle', { cx: a[0], cy: a[1], class: 'fasit', 'data-r': 8 }));
    this.lag.prepend(...items);
    this.#nyeNavn = true;
    if (label) { const t = el('text', { x: a[0], y: a[1], class: 'fasitnavn', 'data-dy': 16 }); t.textContent = label; this.lag.append(t); this.apply(); }
    // luft nok til at stedsnavnet over nåla ikke kuttes
    const g = guessLonLat && project(...guessLonLat);
    this.fit(g ? [a, g] : [a], g ? Math.max(60, 0.14 * Math.hypot(a[0] - g[0], a[1] - g[1])) : 60);
  }
}
