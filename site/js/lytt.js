// Avspilling av lydeksempler på dialektsidene: én spiller av gangen, starter på trykk.
const audio = new Audio();
let current = null;
const stop = () => { current?.classList.remove('spiller'); current?.closest('.lydeksempel, li')?.classList.remove('spiller'); current = null; };
audio.addEventListener('ended', stop);
audio.addEventListener('pause', () => { if (audio.ended) return; current?.closest('.lydeksempel, li')?.classList.remove('spiller'); });
audio.addEventListener('timeupdate', () => current?.style.setProperty('--p', audio.currentTime / (audio.duration || 1)));
document.querySelectorAll('.spillerknapp[data-mp3]').forEach((b) => b.addEventListener('click', () => {
  const wrap = b.closest('.lydeksempel, li');
  if (current === b && !audio.paused) { audio.pause(); return; }
  if (current !== b) { stop(); audio.src = b.dataset.mp3; current = b; }
  wrap?.classList.add('spiller');
  audio.play().catch(() => {});
  try { window.goatcounter?.count({ path: 'hendelse/lydeksempel', title: 'lydeksempel', event: true }); } catch {}
}));
