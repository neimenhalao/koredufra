// Spill med svaralternativer. Alene: ti spørsmål, og samme spørsmål til den du utfordrer. To spillere: delt skjerm, førstemann til fem.
import { $, esc, rolig } from './felles.js';
import { lagSporsmaal, radFor, tilfeldig, nyttFro, lagUtfordring, lesQuizUtfordring, quizTittel, quizDuell } from './quizlogikk.js';
import { rot, type, url, hentData, hendelse, fase, spillere, startkort, tilStart, utfordret, feilmelding, soloresultat, duellresultat } from './quizfelles.js';

const ANTALL = 10, MAAL = 5;
let data, utf = null;
const form = (s) => (s.form ? `<svg class="fl-form" viewBox="0 0 100 100" role="img" aria-label="Omrisset av en kommune"><path d="${s.form}"/></svg>` : '');
const knapper = (s) => `<div class="fl-alt${s.alt.length === 2 ? ' to' : ''}">${s.alt.map((a, i) => `<button class="fl-svar" data-i="${i}"><span>${esc(a)}</span>${s.verdier?.[i] ? `<small>${esc(s.verdier[i])}</small>` : ''}</button>`).join('')}</div>`;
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
      <section class="kort fl-kort"><h2 class="fl-q" tabindex="-1">${esc(s.q)}</h2>${form(s)}${knapper(s)}<p class="fl-fakta" role="status"></p><button class="knapp hoved bred" id="fl-neste" hidden></button></section>`;
    scrollTo(0, 0); $('.fl-q').focus({ preventScroll: true }); t0 = performance.now();
    $('#fl-spill').querySelectorAll('.fl-svar').forEach((k) => k.addEventListener('click', () => velg(+k.dataset.i)));
    $('#fl-neste').addEventListener('click', () => (++i < ANTALL ? ny() : slutt()));
  };
  const velg = (v) => {
    const s = sp[i]; if (svar[i] != null || v >= s.alt.length) return;
    ms += performance.now() - t0; svar[i] = v === s.riktig;
    vis($('#fl-spill'), s, v); rot.querySelector('.fl-kort').classList.add('vist');
    $('.fl-fakta').innerHTML = `<b>${svar[i] ? 'Riktig!' : 'Feil.'}</b> ${esc(s.fakta)}`;
    $('.fl-framdrift .na').className = svar[i] ? 'ok' : 'nei';
    const n = $('#fl-neste'); n.textContent = i === ANTALL - 1 ? 'Se resultatet' : 'Neste →'; n.hidden = false; n.focus({ preventScroll: true });
    n.scrollIntoView({ block: 'nearest', behavior: rolig() ? 'auto' : 'smooth' });
  };
  solo.tast = (n) => velg(n);
  const slutt = () => {
    const poeng = svar.filter(Boolean).length, sek = Math.min(9999, Math.max(1, Math.round(ms / 1000))), meg = { poeng, sek };
    const d = mot && { ...quizDuell(meg, mot), under: `${poeng} riktige på ${sek} sek mot ${mot.poeng}${mot.sek == null ? '' : ` på ${mot.sek} sek`}.` };
    utf = null;
    soloresultat({
      stort: String(poeng), enhet: `av ${ANTALL} på ${sek} sek`, tittel: quizTittel(poeng / ANTALL), rekord: poeng + (poeng ? 1 - sek / 10000 : 0), duell: d,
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
      h.innerHTML = `<div class="dd-inn"><p class="fl-q">${esc(s.q)}</p>${form(s)}${knapper(s)}<p class="fl-fakta"></p></div>`;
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
