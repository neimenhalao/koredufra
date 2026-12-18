// Tegner plakaten til hvert spill: site/ill/<spill>.svg (400 × 260). Fargene til spillene ligger i FARGER.
// Kjør: node tools/lag-plakater.mjs   Kjør så node tools/make-og-spill.mjs, som bruker plakatene i delingsbildene.
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { VIEWBOX, FYLKER } from '../site/js/norge.js';

// g: flaten rundt (hvit tekst skal kunne leses på den), a: knapper og pynt
export const FARGER = {
  dagens: { g: '#0f5c6b', a: '#ffc93c' }, duell: { g: '#4b2e9e', a: '#ffb03a' }, 'hvor-ligger-det': { g: '#1a5ca6', a: '#ffcf3f' },
  'hvilket-ar': { g: '#7a4f1d', a: '#ffd27a' }, 'ekte-eller-oppdiktet': { g: '#a3286f', a: '#ffd23f' }, 'hvor-er-folk-fra': { g: '#ad4a10', a: '#ffd04a' },
  dialektord: { g: '#3c6a24', a: '#ffd447' }, 'hvor-bor-det-flest': { g: '#a32f2b', a: '#ffc845' }, test: { g: '#b02a57', a: '#ffd04a' },
  'kjenn-kommunen': { g: '#0b7558', a: '#ffd23f' }, 'hvilket-fylke': { g: '#2f4b8f', a: '#ffc93c' }, 'hoyeste-fjell': { g: '#8c3b63', a: '#ffc65c' },
  'storste-oy': { g: '#08748c', a: '#ffd54a' }, 'lengst-nord': { g: '#1f3166', a: '#9df0c4' }, 'hvor-langt': { g: '#9c4522', a: '#ffd05a' },
  'nord-sor': { g: '#27608a', a: '#ffd04a' }, 'fritt-spill': { g: '#8e2430', a: '#ffcf5c' },
};

const r = (n) => Math.round(n * 10) / 10;
const sirkel = (x, y, rad, f, e = '') => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}" ${e}/>`;
const boks = (x, y, w, h, rx, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${e}/>`;
const sti = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const strek = (d, f, b, e = '') => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${b}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const toning = (id, a, b, vann = false) => `<linearGradient id="${id}" x2="${vann ? 1 : 0}" y2="${vann ? 0 : 1}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const himmel = (a, b) => `<defs>${toning('h', a, b)}</defs><rect width="400" height="260" fill="url(#h)"/>`;
const sky = (x, y, s, f = '#fff', o = 0.9) => g(`translate(${x} ${y}) scale(${s})`, sti('M0 20a14 14 0 0 1 8-26 22 22 0 0 1 40-6 17 17 0 0 1 24 12 11 11 0 0 1 0 20z', f, `opacity="${o}"`));
const gran = (x, y, s, f, m) => g(`translate(${x} ${y}) scale(${s})`, sti('M-3 0h6v-10h-6z', '#5a3a22') + sti('M0-62 12-40h-6l10 16h-7l11 16h-40l11-16h-7l10-16h-6z', f) + sti('M0-62 12-40h-6l10 16h-7l11 16H0z', m));
const spm = (x, y, s, f) => g(`translate(${x} ${y}) scale(${s})`, strek('M-15-18a16 16 0 1 1 24 15q-9 5-9 15', f, 10) + sirkel(0, 30, 6.5, f));
const boble = (x, y, w, h, f, spiss) => boks(x, y, w, h, Math.min(26, h / 2), f) + sti(spiss, f);
const lyd = (x, y, hs, f, b = 9, gap = 16) => hs.map((h, i) => boks(x + i * gap, y - h / 2, b, h, b / 2, f)).join('');
const maake = (x, y, s, f = '#fff') => g(`translate(${x} ${y}) scale(${s})`, strek('M-16-5q8-9 16 3q8-12 16-3', f, 4));
const flagg = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, boks(-2, -54, 4, 54, 2, '#fff') + sti('M2-54h44v30H2z', '#d7263d') + sti('M14-54h8v30h-8zM2-43h44v8H2z', '#fff') + sti('M16-54h4v30h-4zM2-41h44v4H2z', '#1d3b8b'));
// Norge, forenklet: hver tiende av kystpunktene er nok i plakatstørrelse
const grov = (d, hver, minst) => d.split('M').filter(Boolean).map((ring) => {
  const p = ring.replace(/Z$/, '').split('L').map((q) => q.trim().split(/\s+/).map(Number));
  const bx = Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])), by = Math.max(...p.map((q) => q[1])) - Math.min(...p.map((q) => q[1]));
  if (Math.max(bx, by) < minst) return '';
  const u = p.filter((_, i) => i % hver === 0); return u.length < 4 ? '' : `M${u.map((q) => q.map(Math.round).join(' ')).join('L')}Z`;
}).join('');
const NORGE = FYLKER.map((f) => grov(f.d, 4, 22)), [vx, vy, vw, vh] = VIEWBOX;
const norge = (x, y, hoyde, vri, farger, kant) => g(`translate(${x} ${y}) rotate(${vri}) scale(${r(hoyde / vh * 1000) / 1000}) translate(${-(vx + vw / 2)} ${-(vy + vh / 2)})`, NORGE.map((d, i) => sti(d, farger[i % farger.length], `stroke="${kant || farger[i % farger.length]}" stroke-width="${kant ? 3 : 5}" stroke-linejoin="round"`)).join(''));
// Ansikt: hode med øyne, kinn og munn. Hår, hatt og skjegg tegnes utenpå.
const ansikt = (hud, skygge, { munn = 'smil', ned = 0 } = {}) => sti('M-44-30q0-40 44-40t44 40v22q0 46-44 46t-44-46z', hud) + sti('M14-69q30 6 30 39v22q0 46-44 46q30-12 30-52t-16-55z', skygge)
  + sirkel(-45, -6, 10, hud) + sirkel(45, -6, 10, skygge) + sirkel(-17, -12, 5, '#2b1d18') + sirkel(17, -12, 5, '#2b1d18') + sirkel(-15.5, -14, 1.6, '#fff') + sirkel(18.5, -14, 1.6, '#fff')
  + sirkel(-28, 5, 8, '#f0766a', 'opacity=".55"') + sirkel(28, 5, 8, '#f0766a', 'opacity=".55"') + strek(`M-3 ${-4 + ned}q-5 10 4 11`, skygge === '#8a5536' ? '#6d4027' : '#c9774f', 4)
  + (munn === 'aapen' ? sti('M-13 15h26q0 18-13 18t-13-18z', '#7c1f2b') + sti('M-8 29q8-6 16 0q-8 7-16 0z', '#f0766a') : munn === 'lur' ? strek('M-12 20q14 8 24-5', '#7c1f2b', 5) : strek('M-13 17q13 13 26 0', '#7c1f2b', 5));

const kom = JSON.parse(await readFile('data/spill/kommuner.json', 'utf8'));
const form = (navn) => kom.find((k) => k[0] === navn)[2];
const hus = (x, w, h, f, m, tak = '#4a2b23') => {
  const y = 214 - h; let v = '';
  for (let i = 0; i < Math.floor(w / 22); i++) for (let j = 0; j < Math.floor((h - 20) / 30); j++) v += boks(x + (w - Math.floor(w / 22) * 22) / 2 + i * 22 + 5, y + 10 + j * 30, 12, 17, 1.5, (i * 7 + j * 5 + x) % 3 ? '#fff3cf' : '#ffd35c', 'stroke="#fff" stroke-width="2"');
  return boks(x, y, w, h, 0, f) + sti(`M${x + w - 9} ${y}h9v${h}h-9z`, m) + sti(`M${x - 4} ${y + 1}L${x + w / 2} ${y - w * 0.62}L${x + w + 4} ${y + 1}z`, tak) + sti(`M${x + 5} ${y + 1}L${x + w / 2} ${y - w * 0.46}L${x + w - 5} ${y + 1}z`, f) + sirkel(x + w / 2, y - w * 0.16, 4.5, '#fff3cf') + v;
};
const liten = (x, y, s, hud, topp, haar) => g(`translate(${x} ${y}) scale(${s})`, sti('M-22 60q0-40 22-40t22 40z', topp) + sti('M6 22q16 8 16 38h-12q2-26-4-38z', '#000', 'opacity=".14"') + sirkel(0, 4, 15, hud) + sti('M-16 4q-2-20 16-20t16 20q-8-10-16-10t-16 10z', haar) + sirkel(-5, 6, 2, '#2b1d18') + sirkel(5, 6, 2, '#2b1d18') + strek('M-5 12q5 4 10 0', '#7c1f2b', 2));

const T = {
  dagens: () => himmel('#1593a0', '#5fd0c4') + sirkel(200, 150, 118, '#8fe3d3', 'opacity=".55"') + sirkel(200, 150, 86, '#c9f5e3', 'opacity=".6"')
    + lyd(22, 128, [26, 60, 96, 48, 74, 30], '#ffc93c', 10, 17) + lyd(290, 128, [30, 74, 48, 96, 60, 26], '#ffc93c', 10, 17)
    + g('translate(200 142) scale(1.2)', sti('M-62 110q0-58 62-58t62 58z', '#d7263d') + sti('M20 54q42 8 42 56H34q2-34-14-56z', '#a81a30') + strek('M-38 82l10-8 10 8 10-8 10 8 10-8 10 8 10-8 8 7', '#fff', 5)
      + boks(-14, 24, 28, 36, 12, '#e39b72') + ansikt('#f7c19b', '#eda87d', { munn: 'smil' })
      + sti('M-48-26q-4-54 48-54t48 54q-10-22-34-26q-34 14-50 4q-8 8-12 22z', '#5b2f1c') + strek('M-53-10q-4-76 53-76t53 76', '#17323a', 10) + boks(-66, -24, 22, 40, 10, '#ffc93c') + boks(44, -24, 22, 40, 10, '#e8a51c')),
  duell: () => `<rect width="400" height="260" fill="#2f7bf0"/>` + sti('M236 0H400V260H164L214 138H178z', '#ff7a2f') + sti('M222 0h24L196 120h36L176 260h-22l46-114h-38z', '#ffe14d')
    + g('translate(96 152) rotate(-5) scale(1.12)', sti('M-60 110q0-58 60-58t60 58z', '#123a8c') + boks(-13, 22, 26, 36, 12, '#d98e66') + ansikt('#f7c19b', '#eda87d', { munn: 'aapen' }) + sti('M-50-24q-2-30 20-42l-6-12 18 4 4-12 14 10 12-12 8 14 16-4-2 12q18 12 14 42q-10-20-30-22q-44 4-68 22z', '#ffd447'))
    + g('translate(306 152) rotate(5) scale(-1.12 1.12)', sti('M-60 110q0-58 60-58t60 58z', '#8c2410') + boks(-13, 22, 26, 36, 12, '#7a4a2e') + ansikt('#a86a43', '#8a5536', { munn: 'aapen' }) + sirkel(0, -76, 22, '#2b1510') + sti('M-48-20q-4-54 48-54t48 54q-12-26-48-26t-48 26z', '#2b1510') + strek('M-46-30q46-22 92 0', '#ffe14d', 8)),
  'hvor-ligger-det': () => himmel('#4db6f2', '#1c78cf') + [36, 92, 148, 204].map((y, i) => strek(`M${-20 + i * 14} ${y}q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0`, '#fff', 3, 'opacity=".22"')).join('')
    + norge(176, 148, 290, 12, ['#0f4f94']) + norge(168, 138, 290, 12, ['#8ed15a', '#a5de6c', '#7cc24c'], '#fff')
    + sti('M262 214q0-9 20-9t20 9-20 9-20-9z', '#083a70', 'opacity=".4"') + sti('M282 212q-52-64-52-98a52 52 0 0 1 104 0q0 34-52 98z', '#f0353f') + sti('M300 66a52 52 0 0 1 34 48q0 34-52 98 30-62 30-98 0-28-12-48z', '#c11f30') + sirkel(282, 114, 22, '#fff') + sti('M246 98q8-20 26-24', 'none', 'stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"'),
  'hvilket-ar': () => himmel('#f3c77a', '#f9e3b0') + sirkel(316, 70, 34, '#fff3cf') + sti('M0 176l56-62 44 40 58-78 70 82 50-46 60 50 62-34v132H0z', '#cf9a55') + sti('M158 76l26 30-20 8-12-6-16 6z', '#fff3cf') + sti('M0 196q120-30 220-10t180-12v86H0z', '#8b5a2b')
    + strek('M200 168L150 262M200 168l50 94M200 168v94', '#3b2212', 9) + g('translate(200 118)', boks(-74, 44, 138, 10, 4, '#6b4023') + sti('M-70-46h36v92h-36z', '#4a2a17') + [0, 1, 2, 3].map((i) => sti(`M${-34 + i * 13} ${-40 + i * 5}l7-3v${86 - i * 10}l-7-3z M${-27 + i * 13} ${-43 + i * 5}l6 5v${76 - i * 10}l-6 5z`, i % 2 ? '#a5342c' : '#c8453a')).join('') + boks(18, -30, 14, 60, 3, '#4a2a17') + boks(30, -19, 24, 38, 5, '#d9a441') + boks(50, -24, 12, 48, 5, '#f0c25e') + sirkel(56, 0, 13, '#24333b') + sirkel(53, -4, 4, '#9fd3de') + boks(-74, -54, 46, 10, 4, '#6b4023') + boks(-62, -22, 20, 44, 3, '#f3c77a'))
    + g('translate(318 178) rotate(9)', boks(-44, -36, 88, 76, 3, '#fffaf0') + boks(-36, -28, 72, 52, 1, '#b98a55') + sti('M-36 24v-16l20-22 16 18 14-12 22 24v8z', '#6e4522')) + g('translate(82 64)', sirkel(0, 0, 26, '#fffaf0') + sirkel(0, 0, 26, 'none', 'stroke="#a5342c" stroke-width="6"') + strek('M0-13V0l10 7', '#3b2212', 5)),
  'ekte-eller-oppdiktet': () => himmel('#ff8fb8', '#ffd0a8') + sky(34, 54, 1) + sky(300, 40, 0.8) + sti('M0 190q90-44 190-20t210-24v114H0z', '#c93d84') + sti('M0 216q120-30 230-8t170-14v66H0z', '#8f2163')
    + gran(44, 222, 1.1, '#2f7d5b', '#23644a') + gran(364, 214, 1.3, '#2f7d5b', '#23644a') + boks(112, 120, 12, 130, 3, '#6d7680') + boks(252, 120, 12, 130, 3, '#59626b')
    + boks(70, 62, 240, 108, 16, '#22262a') + boks(74, 66, 232, 100, 13, '#fff') + boks(82, 74, 216, 84, 8, 'none', 'stroke="#22262a" stroke-width="5"')
    + sirkel(146, 104, 12, '#22262a') + sirkel(208, 104, 12, '#22262a') + sirkel(150, 100, 4, '#fff') + sirkel(212, 100, 4, '#fff') + strek('M132 87q14-9 26-2M198 85q14-7 24 3', '#22262a', 5) + strek('M128 138q20 14 44 6', '#22262a', 6)
    + g('translate(0 10) rotate(-3 176 124)', sti('M166 112q4-10 14-9l186 8q12 3 12 11t-12 11l-190 2q-14-6-10-23z', '#f7a873') + sti('M166 126q100 7 210-1-3 8-10 8l-190 2q-8-2-10-9z', '#e08850') + sti('M352 110q26 2 26 12t-26 11z', '#f27f61')),
  'hvor-er-folk-fra': () => himmel('#ffb347', '#ffdf8e') + sirkel(200, 132, 104, '#fff0bd', 'opacity=".75"') + sti('M0 206q70-44 130-26t140-4 130 14v70H0z', '#d9691f') + sky(24, 58, 0.9) + sky(312, 72, 0.8)
    + g('translate(200 136) scale(1.25)', sti('M-70 110q0-58 70-58t70 58z', '#7c4a2a') + sti('M-70 110q2-40 34-52l36 30 36-30q32 12 34 52h-18q-4-20-14-30l-38 32-38-32q-12 12-14 30z', '#f3e2c0')
      + ansikt('#f7c19b', '#eda87d') + sti('M-46-2q4 10 16 8 16-10 30-2 14-8 30 2 12 2 16-8 4 72-46 78-50-6-46-78z', '#d8622a') + sti('M30 4q12 4 16-6 4 72-46 78 34-22 30-72z', '#b64a1b') + strek('M-11 16q11 8 22 0', '#7c1f2b', 5)
      + sti('M-50-24q-2-52 50-54t50 54z', '#aebac2') + sti('M12-77q38 8 38 53H26q2-32-14-53z', '#87959f') + boks(-54, -32, 108, 13, 5, '#e0a92e') + boks(-6, -78, 12, 50, 3, '#e0a92e') + sti('M-7-24h14l-3 22h-8z', '#e0a92e') + [-42, -24, 24, 42].map((x) => sirkel(x, -25.5, 3, '#fff3cf')).join('')),
  dialektord: () => himmel('#b9e36a', '#eef7b4') + sti('M0 200q110-34 210-14t190-16v90H0z', '#6fae3a') + sti('M0 226q130-24 400-6v40H0z', '#4d8a2a')
    + boble(196, 26, 178, 104, '#fff', 'M214 118l-26 34 58-24z') + strek('M222 62h54M222 82h66M222 102h40', '#d7263d', 10) + spm(328, 72, 1.15, '#1a5ca6')
    + g('translate(112 154) scale(1.2)', sti('M-64 110q0-58 64-58t64 58z', '#234c9a') + [...'012345'].map((i) => sti(`M${-50 + i * 18} 92l7-9 7 9-7 9z`, '#fff')).join('') + strek('M-58 76q58-16 116 0', '#d7263d', 7) + ansikt('#f7cfae', '#eeb58c', { munn: 'aapen' })
      + sirkel(0, -84, 20, '#e6e3ea') + sti('M-49-18q-4-58 49-58t49 58q-8-30-49-34-41 4-49 34z', '#f4f1f6') + sirkel(-17, -12, 14, 'none', 'stroke="#d7263d" stroke-width="4"') + sirkel(17, -12, 14, 'none', 'stroke="#d7263d" stroke-width="4"') + strek('M-3-13q3-3 6 0', '#d7263d', 4)),
  'hvor-bor-det-flest': () => himmel('#8fd3f0', '#e4f6f5') + sky(26, 46, 0.9) + sky(306, 34, 0.8) + sti('M0 150l70-70 60 54 70-84 80 92 60-46 60 50v80H0z', '#a5cfd8')
    + hus(-12, 66, 92, '#f2b632', '#d4971c') + hus(56, 70, 116, '#c8352f', '#a32520') + hus(128, 62, 100, '#fff6e2', '#e4d6b8') + hus(192, 72, 124, '#d9662b', '#b64f1b') + hus(266, 64, 98, '#c8352f', '#a32520') + hus(332, 72, 112, '#f2b632', '#d4971c')
    + boks(0, 212, 400, 48, 0, '#6b4a3a') + [[28, '#f7c19b', '#1f6fd1', '#5b2f1c'], [76, '#a86a43', '#ffc93c', '#2b1510'], [122, '#f7c19b', '#2f9e6b', '#ffd447'], [170, '#e0a87f', '#d7263d', '#3b2212'], [216, '#f7c19b', '#7b4fc9', '#d8622a'], [262, '#a86a43', '#17a2b0', '#2b1510'], [310, '#f7c19b', '#ff7a2f', '#f4f1f6'], [360, '#e0a87f', '#1f6fd1', '#5b2f1c']].map(([x, h, t, k], i) => liten(x, 200 + (i % 2) * 8, 1.15, h, t, k)).join(''),
  test: () => himmel('#ff7d8e', '#ffc0a0') + sirkel(200, 130, 130, '#ffd9bd', 'opacity=".5"')
    + sti('M74 112q36-58 86-58 24 0 40 16 16-16 40-16 50 0 86 58-10 104-126 104T74 112z', '#d7263d') + sti('M240 54q50 0 86 58-10 104-126 104 96-22 92-108-18-40-52-54z', '#ae1730') + sti('M100 116q30-28 100-28t100 28q-14 76-100 76t-100-76z', '#5c0d1d')
    + sti('M118 104q34-16 82-16t82 16q-10 22-82 22t-82-22z', '#fff') + [150, 175, 200, 225, 250].map((x) => strek(`M${x} 91v32`, '#e4dfe6', 2.5)).join('') + sti('M134 168q10-30 44-28 12 0 22 8 10-8 22-8 34-2 44 28-22 24-66 24t-66-24z', '#ff8f9c') + strek('M200 150v34', '#e0637a', 4)
    + lyd(10, 120, [20, 48, 30], '#fff', 9, 17) + lyd(346, 120, [30, 48, 20], '#fff', 9, 17) + strek('M118 92q22-24 44-24', '#ff8f9c', 8),
  'kjenn-kommunen': () => himmel('#3ccf9c', '#a5efc9') + [0, 1, 2, 3, 4].map((i) => strek(`M${-40 + i * 100} 280L${80 + i * 100} -20`, '#fff', 26, 'opacity=".13"')).join('')
    + g('translate(88 22) scale(2.1)', g('translate(5 6)', sti(form('Bergen'), '#0b7558', 'opacity=".55"')) + sti(form('Bergen'), '#fff', 'stroke="#fff" stroke-width="2" stroke-linejoin="round"')) + spm(196, 124, 1.7, '#e4405a')
    + strek('M308 196l46 46', '#7a4a22', 22) + sirkel(278, 166, 46, '#bdf3ff', 'opacity=".55"') + sirkel(278, 166, 46, 'none', 'stroke="#ffc93c" stroke-width="13"') + strek('M252 152q8-16 24-18', '#fff', 7),
  'hvilket-fylke': () => himmel('#8fb8ff', '#dbe8ff') + norge(352, -52, 560, 4, ['#24407f']) + norge(345, -60, 560, 4, ['#f2b632', '#e4405a', '#2f9e6b', '#ff7a2f', '#7b4fc9', '#17a2b0', '#d9487d'], '#fff')
    + g('translate(84 74)', sirkel(4, 6, 56, '#24407f') + sirkel(0, 0, 56, '#fff') + sti('M38 34l46 26-28-52z', '#fff') + spm(2, -5, 1.6, '#e4405a')),
  'hoyeste-fjell': () => himmel('#ff8d6b', '#ffe0a3') + sirkel(292, 96, 42, '#fff4c9') + sky(20, 76, 0.9, '#fff', 0.8) + sti('M0 196l70-74 50 40 80-60 90 76 60-40 50 40v82H0z', '#c86a86')
    + sti('M-20 260L146 40l150 220z', '#5a2f63') + sti('M146 40l150 220h-92l-30-92-14-40z', '#43224d') + sti('M146 40l-50 66 18 10 14-14 16 18 16-16 14 12 18-8z', '#fff') + sti('M146 40l14 64 14 12 18-8z', '#e3d3ea')
    + sti('M190 260l106-132 124 132z', '#7b3f78') + sti('M296 128l124 132h-80l-22-66z', '#5f2f60') + sti('M296 128l-34 42 14 8 14-12 14 14 12-12 18 6z', '#fff') + flagg(146, 42, 0.66) + sti('M0 244q120-24 220-8t180-8v32H0z', '#2d1738') + gran(40, 250, 0.7, '#4f2a56', '#3b1f43') + gran(70, 252, 0.5, '#4f2a56', '#3b1f43') + gran(366, 248, 0.8, '#4f2a56', '#3b1f43'),
  'storste-oy': () => himmel('#7fe0ec', '#e9fbe8') + sirkel(70, 62, 30, '#ffd54a') + sky(270, 40, 1) + maake(150, 60, 0.9) + maake(190, 84, 0.6) + boks(0, 170, 400, 90, 0, '#16a3bd')
    + sti('M18 178q16-70 92-74 34-30 72 4 60 6 70 70z', '#4fa84a') + sti('M150 92q22-2 32 16 60 6 70 70h-60q6-56-42-86z', '#3a8a3b') + sti('M8 178h256q-8 16-128 16T8 178z', '#d9c08a')
    + g('translate(86 108)', sti('M-4 18h52v34H-4z', '#d7263d') + sti('M34 18h14v34H34z', '#ab1a2f') + sti('M-10 20L22-6l32 26z', '#3b2a33') + boks(6, 26, 13, 13, 1, '#fff3cf', 'stroke="#fff" stroke-width="2.5"') + boks(28, 28, 11, 24, 1, '#fff')) + gran(176, 148, 0.8, '#256b3a', '#1c552d') + gran(202, 160, 0.6, '#256b3a', '#1c552d')
    + sti('M300 180q6-26 40-28t46 28z', '#7a8b92') + g('translate(342 154)', sti('M-12 0l4-62H8l4 62z', '#fff') + sti('M-11-14h22l1 14h-24zM-9-44H9l1 14h-20z', '#d7263d') + boks(-10, -76, 20, 14, 2, '#ffe14d') + sti('M-13-76L0-90l13 14z', '#d7263d')) + sti('M18-9z', '#fff')
    + [206, 226, 246].map((y, i) => strek(`M${-20 + i * 22} ${y}q20-10 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0`, '#fff', 4, 'opacity=".4"')).join('') + g('translate(262 212) rotate(-3)', sti('M-34 0h68l-12 20h-44z', '#fff') + sti('M-30 7h60l-3 5h-54z', '#d7263d') + boks(-12, -16, 22, 16, 3, '#ffc93c')),
  'lengst-nord': () => himmel('#101c4a', '#2c5a8c') + [[40, 30], [90, 70], [150, 24], [246, 40], [320, 26], [366, 78], [20, 96], [296, 84]].map(([x, y], i) => sirkel(x, y, i % 3 ? 2 : 3, '#fff')).join('')
    + `<defs>${toning('n', '#7dffc0', '#7dffc000')}${toning('m', '#b99bff', '#b99bff00')}</defs>` + sti('M-10 60Q70 0 140 52T290 40T410 20V110Q330 130 280 120T130 140T-10 150z', 'url(#n)', 'opacity=".75"') + sti('M-10 100Q60 60 150 96T300 80T410 70V150Q320 170 270 150T120 180T-10 180z', 'url(#m)', 'opacity=".55"')
    + sti('M0 200l60-54 50 40 40-30 50 44 70-60 60 46 70-40v114H0z', '#dfeaff') + sti('M60 146l50 40-30 14zM270 140l60 46-40 10zM150 156l50 44-30 4z', '#9db7e6') + sti('M0 232q140-30 400-6v34H0z', '#fff')
    + g('translate(200 138)', sirkel(4, 6, 74, '#0a1233', 'opacity=".45"') + sirkel(0, 0, 74, '#e0a92e') + sirkel(0, 0, 62, '#fffaf0') + [0, 45, 90, 135, 180, 225, 270, 315].map((v) => g(`rotate(${v})`, boks(-2, -57, 4, v % 90 ? 8 : 13, 2, '#1f3166'))).join('') + g('rotate(18)', sti('M0-46L13 0h-26z', '#e4253f') + sti('M0-46L13 0H0z', '#b51530') + sti('M0 46L13 0h-26z', '#1f3166') + sti('M0 46L13 0H0z', '#142149')) + sirkel(0, 0, 6, '#fff') + boks(-8, -90, 16, 18, 5, '#e0a92e')),
  'hvor-langt': () => himmel('#ff9c5a', '#ffe7a8') + sirkel(200, 128, 50, '#fff4c9') + sti('M0 160l60-62 50 44 60-70 60 78 60-60 60 50 50-34v160H0z', '#c65f57') + sti('M170 72l22 28-12 8-12-8-18 8z', '#ffeede') + sti('M0 172q200-30 400 0v88H0z', '#5c8a3c')
    + sti('M196 162h12q-30 22 18 38t40 60H96q10-40 64-56t36-42z', '#3d3a46') + strek('M202 166q-12 18 8 30', '#ffe14d', 3, 'stroke-dasharray="7 8"') + strek('M214 200q4 20-28 54', '#ffe14d', 6, 'stroke-dasharray="14 14"')
    + g('translate(316 244)', boks(-5, -150, 10, 150, 3, '#7a4a22') + sti('M-66-142h108l20 18-20 18H-66z', '#fff') + sti('M62-98H-46l-20 18 20 18H62z', '#ffd23f') + strek('M-52-124h44M6-124h26', '#2b1d18', 8) + strek('M-38-80h30M8-80h40', '#2b1d18', 8))
    + g('translate(96 206)', sti('M-46 30q-4-20 12-22l12-20h40l18 20q18 2 14 22z', '#d7263d') + sti('M24-12l16 20q14 2 10 22H36q4-30-12-42z', '#a81a30') + sti('M-18-6h14v14h-22zM2-6h14l12 14H2z', '#bdeef5') + sirkel(-24, 31, 10, '#22262a') + sirkel(28, 31, 10, '#22262a') + sirkel(-24, 31, 4, '#cfd6da') + sirkel(28, 31, 4, '#cfd6da') + boks(-24, -22, 46, 9, 3, '#f2b632') + boks(-16, -32, 28, 11, 3, '#2f7bf0')),
  'nord-sor': () => `<defs>${toning('p', '#2b4f9e', '#8fc1ee')}${toning('q', '#ffb03a', '#ffe9a3')}</defs><rect width="400" height="260" fill="url(#p)"/>` + sti('M220 0h180v260H180z', 'url(#q)') + sirkel(326, 70, 36, '#fff6cf')
    + [[30, 40], [80, 24], [130, 60], [178, 30], [52, 92], [156, 104]].map(([x, y]) => sirkel(x, y, 4, '#fff')).join('') + sti('M0 190l50-60 40 34 44-54 58 76-12 74H0z', '#fff') + sti('M134 110l58 76-30 10zM50 130l40 34-24 12z', '#bcd6f3') + sti('M188 200q90-30 212-10v70H180z', '#3aa564') + sti('M184 226q100-16 216 0v34H180z', '#f3d9a0') + gran(28, 236, 0.9, '#2c6b7a', '#20525e') + gran(160, 240, 0.8, '#2c6b7a', '#20525e')
    + boble(50, 74, 120, 82, '#e4253f', 'M82 144l-8 34 38-28z') + lyd(72, 115, [24, 46, 30, 52, 20], '#fff', 9, 17) + boble(230, 96, 120, 82, '#1a5ca6', 'M308 166l10 34-40-28z') + lyd(252, 137, [20, 52, 30, 46, 24], '#fff', 9, 17),
  'fritt-spill': () => himmel('#ffd58a', '#fff0c9') + [0, 1, 2, 3].map((i) => sirkel(200, 140, 190 - i * 34, i % 2 ? '#ffd58a' : '#ffc25c', 'opacity=".6"')).join('') + boks(0, 222, 400, 38, 0, '#7a4326') + boks(0, 222, 400, 8, 0, '#95552f')
    + strek('M118 70Q200 18 282 70', '#3b2212', 11) + strek('M284 66L330 14', '#9aa5ab', 5) + sirkel(330, 14, 6, '#d7263d') + boks(78, 68, 250, 160, 24, '#7d1620') + boks(72, 62, 250, 160, 24, '#d7263d') + boks(84, 74, 120, 136, 14, '#fff3d6') + [0, 1, 2, 3, 4, 5, 6].map((i) => boks(94, 86 + i * 17, 100, 8, 4, '#c79a5b')).join('')
    + boks(216, 76, 94, 46, 8, '#17323a') + [0, 1, 2, 3, 4, 5, 6].map((i) => boks(225 + i * 12, 86, 3, i % 2 ? 9 : 15, 1, '#ffe9a3')).join('') + boks(256, 80, 4, 38, 2, '#ff7a2f') + boks(224, 108, 78, 4, 2, '#5fd0c4') + [[240, 162], [288, 162]].map(([x, y]) => sirkel(x + 2, y + 3, 20, '#8f1822') + sirkel(x, y, 20, '#ffd35c') + sirkel(x, y, 13, '#f2b632') + strek(`M${x} ${y}l7-10`, '#3b2212', 5)).join('') + [0, 1, 2, 3].map((i) => boks(222 + i * 22, 194, 17, 11, 3, i === 1 ? '#ffd35c' : '#fff3d6')).join('')
    + g('translate(44 120) rotate(-12)', strek('M0 30V-12l26-8v40', '#7d1620', 7) + sirkel(-8, 31, 10, '#7d1620') + sirkel(18, 22, 10, '#7d1620')) + g('translate(360 110) rotate(10)', strek('M0 26v-40q4 12 16 16', '#7d1620', 7) + sirkel(-8, 27, 10, '#7d1620')),
};

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  await mkdir('site/ill', { recursive: true });
  for (const [navn, f] of Object.entries(T)) await writeFile(`site/ill/${navn}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" width="800" height="520">${f()}</svg>`.replace(/ \/>/g, '/>'));
  console.log(`${Object.keys(T).length} plakater`);
}
