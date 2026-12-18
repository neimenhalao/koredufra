// Delingsbildet for dialekttesten: 1080×1080 PNG, tegnet i nettleseren. Ingenting sendes noe sted.
const S = 1080, FJORD = '#0f4c5c', LAND = '#1b7087', LINJE = '#5fb6c8', SOL = '#ffc23d', LYS = '#d8eef2';
const FONT = "'Avenir Next', 'Segoe UI', system-ui, -apple-system, Roboto, sans-serif";

// Del navnet på linjer og finn den største skriften som får plass
function tilpass(g, navn, bredde, maksLinjer = 3) {
  const ord = navn.split(' ');
  for (let px = 116; px >= 52; px -= 4) {
    g.font = `800 ${px}px ${FONT}`;
    const l = [];
    for (const o of ord) { const med = l.length ? `${l.at(-1)} ${o}` : o; if (l.length && g.measureText(med).width <= bredde) l[l.length - 1] = med; else l.push(o); }
    if (l.length <= maksLinjer && l.every((x) => g.measureText(x).width <= bredde)) return { l, px };
  }
  return { l: [navn], px: 48 };
}

export async function lagBilde({ kart, navn, prosent, neste, rp, topp }) {
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'); if (!g) return null;
  g.fillStyle = FJORD; g.fillRect(0, 0, S, S);

  // Norgeskartet fra siden, til høyre
  const [vx, vy, vw, vh] = kart.querySelector('svg').getAttribute('viewBox').split(' ').map(Number);
  const k = 770 / vh;
  g.save(); g.translate(S - 24 - vw * k, 44); g.scale(k, k); g.translate(-vx, -vy);
  const land = new Path2D(kart.querySelector('.fylke').getAttribute('d'));
  g.fillStyle = LAND; g.fill(land); g.strokeStyle = LINJE; g.globalAlpha = 0.5; g.lineWidth = 1.6; g.stroke(land); g.globalAlpha = 1;
  const punkt = [...kart.querySelectorAll('[data-omr]')].map((e) => ({ s: e.dataset.omr, x: +e.getAttribute('cx'), y: +e.getAttribute('cy') })).sort((a, b) => (a.s === topp) - (b.s === topp));
  for (const p of punkt) {
    const er = p.s === topp;
    g.globalAlpha = er ? 1 : 0.15 + 0.6 * Math.min(1, rp[p.s] / rp[topp]);
    g.beginPath(); g.arc(p.x, p.y, er ? 27 : 12, 0, Math.PI * 2); g.fillStyle = er ? SOL : LYS; g.fill();
    if (er) { g.lineWidth = 5; g.strokeStyle = FJORD; g.stroke(); }
  }
  g.restore(); g.globalAlpha = 1;

  // Teksten til venstre, med mørk kant så den er lesbar over kartet
  const skriv = (t, x, y, font, farge) => { g.font = font; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = FJORD; g.strokeText(t, x, y); g.fillStyle = farge; g.fillText(t, x, y); };
  const x = 64;
  skriv('Dialekttesten tror', x, 122, `600 44px ${FONT}`, LYS);
  skriv('jeg kommer fra', x, 176, `600 44px ${FONT}`, LYS);
  const { l, px } = tilpass(g, navn, 620);
  let y = 190 + px;
  for (const t of l) { skriv(t, x, y, `800 ${px}px ${FONT}`, SOL); y += px * 1.04; }
  y += 56;
  skriv(prosent, x, y, `800 92px ${FONT}`, '#ffffff');
  skriv('sannsynlig', x, y + 50, `600 38px ${FONT}`, LYS);
  for (const [i, [n, p]] of neste.entries()) skriv(`${i + 2}. ${n}: ${p}`, x, 862 + i * 48, `600 34px ${FONT}`, LYS); // under kartet
  g.fillStyle = SOL; g.fillRect(0, 940, S, 140);
  g.fillStyle = '#3b2a00'; g.font = `800 46px ${FONT}`; g.fillText('Hva tror den om deg?', x, 1027);
  g.textAlign = 'right'; g.font = `700 42px ${FONT}`; g.fillText('koredufra.no/test', S - x, 1026);
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
