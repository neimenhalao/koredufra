// Utregningen i dialekttesten. Ren logikk uten nettside, så både site/js/test.js og tools/test-sim.mjs bruker den samme.
export const OTHER = 0.2, NEUTRAL = 0.45, TEMP = 0.9;

export function factor(q, valg, slug) {
  const w = q.valg[valg].o[slug];
  if (w != null) return OTHER + (1 - OTHER) * w;
  return q.valg.some((v) => v.o[slug] != null) ? OTHER : NEUTRAL;
}

// svar[n] = valgt alternativ på spørsmål n, eller null/undefined for «vet ikke»
export function scores(SP, svar, slugs) {
  const log = Object.fromEntries(slugs.map((s) => [s, 0]));
  SP.forEach((q, n) => { if (svar[n] == null) return; for (const s of slugs) log[s] += Math.log(factor(q, svar[n], s)); });
  const max = Math.max(...Object.values(log));
  const e = slugs.map((s) => [s, Math.exp(TEMP * (log[s] - max))]);
  const sum = e.reduce((a, [, v]) => a + v, 0);
  return e.map(([s, v]) => ({ s, p: v / sum })).sort((a, b) => b.p - a.p);
}

// De svarene som pekte sterkest mot området, sammenlignet med de andre områdene.
export function grunner(SP, svar, slug, slugs, antall = 3) {
  const andre = slugs.filter((s) => s !== slug);
  return SP.map((q, n) => {
    if (svar[n] == null || !((q.valg[svar[n]].o[slug] ?? 0) >= 0.5)) return null;
    const snitt = andre.reduce((a, s) => a + Math.log(factor(q, svar[n], s)), 0) / andre.length;
    return { n, vekt: Math.log(factor(q, svar[n], slug)) - snitt, f: q.valg[svar[n]].f };
  }).filter((g) => g && g.vekt > 0.15).sort((a, b) => b.vekt - a.vekt).slice(0, antall);
}
