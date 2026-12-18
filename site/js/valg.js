// Spill med svaralternativer. Alene: ti spørsmål, og samme spørsmål til den du utfordrer. To spillere: delt skjerm, førstemann til fem.
import { $, esc, rolig } from './felles.js';
import { lagSporsmaal, radFor, tilfeldig, nyttFro, lagUtfordring, lesQuizUtfordring, quizTittel, quizDuell } from './quizlogikk.js';
import { rot, type, url, hentData, hendelse, fase, spillere, startkort, tilStart, utfordret, feilmelding, soloresultat, duellresultat } from './quizfelles.js';

const ANTALL = 10, MAAL = 5;
let data, utf = null;
const form = (s) => (s.form ? `<svg class="fl-form" viewBox="0 0 100 100" role="img" aria-label="Omrisset av en kommune"><path d="${s.form}"/></svg>` : '');
const spor = (s, merke, ekstra = '') => (s.stor ? `<${merke} class="fl-q ${s.stor[3]}"${ekstra}><span class="over">${s.stor[0]}</span> <span class="stor-ord">${esc(s.stor[1])}</span>${s.stor[2] ? ` <span class="over">${s.stor[2]}</span>` : ''}${s.stor[3] === 'prat' ? '<i class="avatar" aria-hidden="true"></i>' : ''}</${merke}>` : `<${merke} class="fl-q"${ekstra}>${esc(s.q)}</${merke}>`);
// Figuren i hvert av to kort. Den er like stor i begge til svaret kommer.
const menneske = (x, y, t, h) => `<path d="M${x - 15} ${y}v-24q0-20 15-20t15 20v24z" fill="${t}"/><circle cx="${x}" cy="${y - 54}" r="12" fill="${h}"/>`;
const FIG = {
  fjell: '<path d="M4 104L62 4l66 100z" fill="#6b4a86"/><path d="M62 4l66 100H92L76 52z" fill="#50346a"/><path d="M62 4L36 49l12 7 9-9 10 11 10-9 13 6z" fill="#fff"/><path d="M62 4l14 48 14 3z" fill="#d9cfe6"/>',
  flest: menneske(28, 100, '#2f7bf0', '#f7c19b') + menneske(104, 100, '#2f9e6b', '#a86a43') + menneske(66, 104, '#d7263d', '#f7c19b'),
  oyer: '<path d="M4 88q6-44 46-50 34-22 58 10 18 10 20 40z" fill="#4fa84a"/><path d="M76 33q20 0 32 15 18 10 20 40H96q4-36-20-55z" fill="#3a8a3b"/><path d="M34 62h26v24H34z" fill="#d7263d"/><path d="M29 64l18-16 18 16z" fill="#3b2a33"/><path d="M0 88h132q-8 14-66 14T0 88z" fill="#e2c88e"/>',
  nord: '<path d="M60 20h12v204H60z" fill="#e9c48a"/><path d="M66 0l17 26H49z" fill="#d7263d"/><path d="M46 60h40M46 100h40M46 140h40M46 180h40" stroke="#e9c48a" stroke-width="6" stroke-linecap="round"/><g class="naal"><circle cx="66" cy="200" r="22" fill="#d7263d" stroke="#fffdf7" stroke-width="6"/><circle cx="66" cy="200" r="7" fill="#fffdf7"/></g>',
};
const fig = (s, i) => (FIG[type] ? `<i class="fig ${type}" style="--v:${s.andel[i]}" aria-hidden="true"><svg viewBox="${type === 'nord' ? '14 0 104 224' : '0 0 132 104'}" preserveAspectRatio="xMidYMax meet">${FIG[type]}</svg></i>` : '');
const knapper = (s) => `<div class="fl-alt${s.alt.length === 2 ? ' to' : ''}${FIG[type] ? ' scene' : ''}">${s.alt.map((a, i) => `<button class="fl-svar" data-i="${i}"><span${FIG[type] && Math.max(...a.split(/[ -]/).map((x) => x.length)) > 11 ? ' class="lang"' : ''}>${esc(a)}</span>${fig(s, i)}${s.verdier?.[i] ? `<small>${esc(s.verdier[i])}</small>` : ''}</button>`).join('')}</div>`;
const vis = (boks, s, valgt) => boks.querySelectorAll('.fl-svar').forEach((k, i) => { k.disabled = true; k.classList.toggle('riktig', i === s.riktig); k.classList.toggle('feil', i === valgt && i !== s.riktig); });

// ---------- alene ----------
function solo(fro = utf ? utf.fro : nyttFro()) {
  const mot = utf && utf.fro === fro ? utf : null;
  const sp = lagSporsmaal(type, data, ANTALL, tilfeldig(fro)), svar = [];
  let i = 0, ms = 0, t0;
  hendelse('start'); fase('spill'); $('#fl-resultat').innerHTML = '';
  const ny = () => {
    const s = sp[i];
    $('#fl-spill').innerHTML = `<p class="fl-framdrift" role="img" aria-label="Spørsmål ${i + 1} av ${ANTALL}">${sp.map((_, j) => `<i class="${j < i ? (svar[j] ? 'ok' : 'nei') : j === i ? 'na' : ''}"></i>`).join('')}</p>
      <section class="fl-kort fl-inn">${spor(s, 'h2', ' tabindex="-1"')}${form(s)}${knapper(s)}</section><div class="fl-stripe" hidden><p class="fl-fakta" role="status"></p><button class="knapp hoved bred" id="fl-neste"></button></div>`;
    scrollTo(0, 0); $('.fl-q').focus({ preventScroll: true }); t0 = performance.now();
    $('#fl-spill').querySelectorAll('.fl-svar').forEach((k) => k.addEventListener('click', () => velg(+k.dataset.i)));
    $('#fl-neste').addEventListener('click', () => (++i < ANTALL ? ny() : slutt()));
  };
  const velg = (v) => {
    const s = sp[i]; if (svar[i] != null || v >= s.alt.length) return;
    ms += performance.now() - t0; svar[i] = v === s.riktig;
    vis($('#fl-spill'), s, v); rot.querySelector('.fl-kort').classList.add('vist');
    let rad = 0; while (svar[i - rad]) rad++;
    $('.fl-stripe').hidden = false; $('.fl-stripe').classList.toggle('nei', !svar[i]);
    $('.fl-fakta').innerHTML = `<b>${svar[i] ? (rad > 2 ? `Riktig! ${rad} på rad` : 'Riktig!') : 'Feil!'}</b> ${esc(s.fakta)}`;
    try { navigator.vibrate?.(svar[i] ? 20 : [40, 40, 40]); } catch {}
    $('.fl-framdrift .na').className = svar[i] ? 'ok' : 'nei';
    const n = $('#fl-neste'); n.textContent = i === ANTALL - 1 ? 'Se resultatet' : 'Neste →'; n.focus({ preventScroll: true });
    if (matchMedia('(min-width: 821px)').matches) n.scrollIntoView({ block: 'nearest', behavior: rolig() ? 'auto' : 'smooth' });
  };
  solo.tast = (n) => velg(n);
  const slutt = () => {
    const poeng = svar.filter(Boolean).length, sek = Math.min(9999, Math.max(1, Math.round(ms / 1000))), meg = { poeng, sek };
    const d = mot && { ...quizDuell(meg, mot), under: `${poeng} riktige på ${sek} sek mot ${mot.poeng}${mot.sek == null ? '' : ` på ${mot.sek} sek`}.` };
    utf = null;
    soloresultat({
      andel: poeng / ANTALL, stort: String(poeng), enhet: `av ${ANTALL} på ${sek} sek`, tittel: quizTittel(poeng / ANTALL), rekord: poeng + (poeng ? 1 - sek / 10000 : 0), duell: d,
      delTekst: `${svar.map((r) => (r ? '🟩' : '🟥')).join('')}\n${poeng} av ${ANTALL} på ${sek} sek`, lenke: url + lagUtfordring(fro, poeng, sek), igjen: () => solo(nyttFro()), igjenTekst: 'Ti nye',
      liste: `<section class="kort fl-liste"><h2>Fasit</h2><ul>${sp.map((s, j) => `<li class="${svar[j] ? 'ok' : 'nei'}">${esc(s.fakta)}</li>`).join('')}</ul></section>`,
    });
  };
  ny();
}

// ---------- duell: delt skjerm ----------
let snudd = true;
function duell() {
  const navn = spillere(), poeng = [0, 0], sp = lagSporsmaal(type, data, 40, tilfeldig(nyttFro()));
  let i = -1, laast = true, ur;
  hendelse('duell-start'); fase('duell'); $('#fl-resultat').innerHTML = '';
  const d = document.createElement('div');
  d.className = 'dd'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', `Duell mellom ${navn[0]} og ${navn[1]}`);
  d.innerHTML = `${[1, 0].map((s) => `<section class="dd-halv s${s + 1}" data-s="${s}"></section>`).join('')}
    <div class="dd-midt"><button class="dd-knapp" id="dd-snu"></button><p class="dd-stilling" aria-live="polite"></p><button class="dd-knapp" id="dd-lukk">Avslutt</button></div>`;
  document.body.append(d); document.documentElement.classList.add('dd-aapen');
  const halv = [0, 1].map((s) => d.querySelector(`[data-s="${s}"]`));
  const stilling = () => { d.querySelector('.dd-stilling').innerHTML = navn.map((n, s) => `<span class="s${s + 1}"><span class="dl-navn">${esc(n)}</span><b>${poeng[s]}</b></span>`).join(''); };
  const snu = () => { d.classList.toggle('snudd', snudd); $('#dd-snu').textContent = snudd ? 'Sitt ved siden av' : 'Sitt overfor'; };
  const lukk = () => { clearTimeout(ur); d.remove(); document.documentElement.classList.remove('dd-aapen'); removeEventListener('keydown', esk); };
  const esk = (e) => { if (e.key === 'Escape') { lukk(); tilStart(); } };
  addEventListener('keydown', esk);
  $('#dd-snu').addEventListener('click', () => { snudd = !snudd; snu(); });
  $('#dd-lukk').addEventListener('click', () => { lukk(); tilStart(); });
  const melding = (f) => halv.forEach((h, s) => { h.innerHTML = `<div class="dd-inn">${f(s)}</div>`; });
  const ny = () => {
    const s = sp[++i]; laast = false;
    halv.forEach((h, p) => {
      h.className = `dd-halv s${p + 1}`;
      h.innerHTML = `<div class="dd-inn">${spor(s, 'div')}${form(s)}${knapper(s)}<p class="fl-fakta"></p></div>`;
      // pointerdown, så den som trykker først faktisk vinner. click dekker tastatur og skjermleser.
      h.querySelectorAll('.fl-svar').forEach((k) => ['pointerdown', 'click'].forEach((t) => k.addEventListener(t, (e) => { e.preventDefault(); svar(p, +k.dataset.i); })));
    });
  };
  const svar = (p, v) => {
    if (laast) return; laast = true;
    const s = sp[i], riktig = v === s.riktig, vinner = riktig ? p : 1 - p;
    poeng[vinner]++; stilling();
    halv.forEach((h, q) => {
      vis(h, s, q === p ? v : -1); h.firstChild.classList.add('vist'); h.classList.add(q === vinner ? 'vant' : 'tapte');
      h.querySelector('.fl-fakta').innerHTML = `<b>${q === p ? (riktig ? 'Riktig! Poeng til deg.' : `Feil. Poeng til ${esc(navn[vinner])}.`) : riktig ? `${esc(navn[p])} var raskest.` : `${esc(navn[p])} svarte feil. Poeng til deg!`}</b> ${esc(s.fakta)}`;
    });
    ur = setTimeout(() => {
      if (poeng[vinner] < MAAL && i < sp.length - 1) return ny();
      lukk(); duellresultat({ navn, utfall: { poeng, km: [0, 0], vinner }, under: `Førstemann til ${MAAL}. Dere trengte ${i + 1} spørsmål.`, omkamp: duell });
    }, 2800);
  };
  stilling(); snu(); $('#dd-lukk').focus({ preventScroll: true });
  let n = 3;
  const tell = () => {
    if (!n) return ny();
    melding((s) => `<p class="dd-navn">${esc(navn[s])}</p><p class="dd-tell">${n}</p><p>Førstemann til ${MAAL}. Feil svar gir poenget til den andre.</p>`);
    n--; ur = setTimeout(tell, 900);
  };
  tell();
}

addEventListener('keydown', (e) => { if (rot.dataset.fase === 'spill' && /^[1-4]$/.test(e.key)) solo.tast?.(+e.key - 1); });
try {
  data = await hentData(); if (radFor[type]) data = radFor[type](data);
  utf = lesQuizUtfordring(location.hash, ANTALL);
  if (utf) utfordret(`slå ${utf.poeng} av ${ANTALL}${utf.sek == null ? '' : ` på ${utf.sek} sek`}`);
  startkort({ solo: () => solo(), duell });
} catch { feilmelding(); }
