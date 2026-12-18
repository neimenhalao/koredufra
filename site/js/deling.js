// Deling: tekst med lenke, og resultatbilde. Bildet lages på forhånd, slik at navigator.share
// kalles direkte i trykket (Safari på iPhone krever det).
import { $ } from './felles.js';

const mobil = () => matchMedia('(pointer: coarse)').matches;

async function kopier(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {}
  const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;opacity:0';
  document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} t.remove(); return ok;
}
async function delTekst(text, status) {
  if (navigator.share && mobil()) {
    try { await navigator.share({ text }); return; } catch (e) { if (e?.name === 'AbortError') return; }
  }
  status.textContent = (await kopier(text)) ? 'Kopiert! Lim inn i familiechatten.' : 'Klarte ikke å kopiere. Prøv bildet i stedet.';
}

export const deleknapper = (tekst = 'Del og utfordre', klasse = ' hoved') => `<div class="deleknapper"><button id="del" class="knapp${klasse}">${tekst}</button><button id="delbilde" class="knapp" disabled>Del som bilde</button></div><p class="kopiert" id="kopiert" role="status"></p>`;

// lagBilde: () => Promise<Blob>. onDel kalles én gang per trykk på en av deleknappene.
export function bindDeling({ text, lagBilde, filnavn, onDel }) {
  const status = $('#kopiert'), bk = $('#delbilde');
  $('#del').addEventListener('click', () => { onDel(); delTekst(text, status); });
  lagBilde().then((blob) => {
    const fil = new File([blob], filnavn, { type: 'image/png' });
    const kanDele = mobil() && !!navigator.share && !!navigator.canShare?.({ files: [fil] });
    bk.textContent = kanDele ? 'Del som bilde' : 'Lagre som bilde';
    bk.disabled = false;
    bk.addEventListener('click', () => {
      onDel();
      if (kanDele) { navigator.share({ files: [fil], text }).catch((e) => { if (e?.name !== 'AbortError') delTekst(text, status); }); return; }
      const a = document.createElement('a'), url = URL.createObjectURL(blob);
      a.href = url; a.download = filnavn; a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000);
      status.textContent = 'Bildet er lagret.';
    });
  }).catch(() => { bk.hidden = true; });
}

export function tilResultat(el) {
  scrollTo(0, 0);
  el.focus({ preventScroll: true });
}
