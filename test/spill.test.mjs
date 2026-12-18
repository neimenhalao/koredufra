import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lesUtfordring, lesRadUtfordring, malForDag, duell, tittel, radTittel, delingstekst, radTekst, velgPar, velgFem, trinn, MIN_GRADER, spillbare, regnStatistikk, gyldigeGjett, sekTilMidnatt, klokke, LAND } from '../site/js/logikk.js';
import { lagSpillfil } from '../tools/sider/spill.mjs';

const klipp = JSON.parse(readFileSync(new URL('../data/klipp.json', import.meta.url)));
const schedule = JSON.parse(readFileSync(new URL('../data/schedule.json', import.meta.url)));
const byId = new Map(klipp.map((k) => [k.id, k]));
const alleDager = schedule.days.flatMap((ids, i) => ids.map((id) => ({ ...byId.get(id), day: i + 1 })));
const spillfil = (todayN) => lagSpillfil({ published: alleDager, schedule, todayN });
// forutsigbar tilfeldighet
const lagRnd = (s) => () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);

test('utfordringen godtar bare hele tall fra 0 til 25000', () => {
  assert.equal(lesUtfordring('#p=18340'), 18340);
  assert.equal(lesUtfordring('#p=0'), 0);
  assert.equal(lesUtfordring('#p=25000'), 25000);
  for (const h of ['', '#', '#p=', '#p=25001', '#p=99999', '#p=250000', '#p=-1', '#p=1.5', '#p=1e4', '#p=0x10', '#p=007', '#p= 5', '#p=5 ', '#p=5\n', '#p=<b>1</b>', '#p=18340&x=1', '#P=5', 'p=5', '#p=١٢', null, undefined, 5]) assert.equal(lesUtfordring(h), null, String(h));
  assert.equal(lesRadUtfordring('#r=7'), 7);
  for (const h of ['#r=0', '#r=1000', '#r=x', '#p=7']) assert.equal(lesRadUtfordring(h), null);
});

test('/dag/N/ tar med utfordringen, og den følger dagen over midnatt', () => {
  assert.equal(malForDag(22, 22, '#p=18340'), '/?dag=22#p=18340');
  assert.equal(malForDag(22, 23, '#p=18340'), '/?dag=22#p=18340');
  assert.equal(malForDag(22, 22, ''), '/');
  assert.equal(malForDag(21, 22, '#p=<x>'), '/?dag=21');
  assert.equal(malForDag(23, 22, '#p=100'), '/');
  assert.equal(malForDag(21, 22, '#p=1', '/koredufra'), '/koredufra/?dag=21#p=1');
});

test('titler og duell', () => {
  const navn = [0, 4999, 5000, 10000, 15000, 19000, 23000, 25000].map((p) => tittel(p).navn);
  assert.equal(navn[0], navn[1]); assert.equal(navn[6], navn[7]); assert.equal(new Set(navn).size, 6);
  assert.equal(new Set([0, 1, 4, 8, 13].map((n) => radTittel(n).navn)).size, 5);
  assert.equal(duell(100, 50).seier, true); assert.equal(duell(50, 50).seier, null); assert.equal(duell(10, 50).seier, false);
});

test('delingsteksten har ruter og lenke, men ingen steder', () => {
  const guesses = [5000, 3000, 1200, 10, 4100].map((p) => ({ p, km: 1 }));
  const t = delingstekst({ dag: 22, guesses, url: 'https://koredufra.no' });
  assert.match(t, /🟩🟨🟧🟥🟩/); assert.ok(t.endsWith('https://koredufra.no/dag/22/#p=13310')); assert.ok(t.length < 140);
  assert.doesNotMatch(t, /bommet|km/i);
  assert.equal(lesUtfordring(new URL(t.split('\n').at(-1)).hash), 13310);
  assert.ok(radTekst({ rad: 7, url: 'https://koredufra.no' }).endsWith('/nord-sor/#r=7'));
});

test('spill.json har aldri klipp fra i dag eller senere', () => {
  for (const todayN of [1, 2, 22, 30, schedule.days.length, schedule.days.length + 3]) {
    const { klipp: ut } = spillfil(todayN);
    const kommende = new Set(schedule.days.slice(todayN - 1).flat());
    assert.equal(ut.length, Math.min(todayN - 1, schedule.days.length) * 5);
    for (const k of ut) { assert.ok(k.dag < todayN); assert.ok(!kommende.has(k.id)); assert.equal(schedule.days[k.dag - 1][k.nr], k.id); assert.ok(LAND[k.land]); }
  }
  // et klipp som er brukt før, men står i planen igjen, holdes tilbake
  const gjenbruk = { days: [['538134f12e'], ['538134f12e']] };
  assert.equal(lagSpillfil({ published: [{ ...byId.get('538134f12e'), day: 1 }], schedule: gjenbruk, todayN: 2 }).klipp.length, 0);
});

test('gårsdagens klipp er ikke med før gårsdagen er spilt', () => {
  const { klipp: ut } = spillfil(22);
  assert.ok(spillbare(ut, 22, false).every((k) => k.dag < 21));
  assert.equal(spillbare(ut, 22, true).length, ut.length);
});

test('nord eller sør: tydelig forskjell, og vanskeligere etter hvert', () => {
  const { klipp: ut } = spillfil(22), rnd = lagRnd(7);
  for (let runde = 0; runde < 20; runde++) {
    const brukt = new Set();
    for (let rad = 0; rad < 60; rad++) {
      const [a, b] = velgPar(ut, rad, brukt, rnd), d = Math.abs(a.lat - b.lat);
      brukt.add(a.id); brukt.add(b.id);
      assert.ok(d >= MIN_GRADER); assert.notEqual(a.id, b.id);
      if (rad < 12) assert.ok(d >= trinn(rad).min && d <= trinn(rad).maks);
    }
  }
  assert.ok(trinn(0).min > trinn(4).min && trinn(4).min > trinn(20).min);
  assert.equal(velgPar([], 0), null);
  assert.equal(velgPar([{ id: 'a', lat: 60 }, { id: 'b', lat: 60.5 }], 0), null);
  assert.ok(velgPar([{ id: 'a', lat: 60 }, { id: 'b', lat: 61.5 }], 0, new Set(['a', 'b'])));
});

test('fritt spill: fem ulike, nye først, og null når landsdelen har for få', () => {
  const { klipp: ut } = spillfil(22), brukt = new Set(), rnd = lagRnd(3);
  for (let i = 0; i < 10; i++) { const fem = velgFem(ut, 'alle', brukt, rnd); assert.equal(new Set(fem.map((k) => k.id)).size, 5); fem.forEach((k) => { assert.ok(!brukt.has(k.id)); brukt.add(k.id); }); }
  assert.ok(velgFem(ut, 'nord', brukt, rnd).every((k) => k.land === 'nord'));
  assert.equal(velgFem(spillfil(3).klipp, 'sor', new Set(), rnd), null);
});

test('statistikk tåler gamle og ødelagte lagringer', () => {
  const g = (p, l) => ({ p, km: 1, ...(l && { l }) });
  const dager = [{ n: 1, guesses: [g(5000), g(5000), g(4000), g(0), g(0)] }, { n: 2, guesses: [1, 2, 3, 4, 5].map(() => g(1000, 'ost')) }, { n: 3, guesses: [g(5000)] }];
  const s = regnStatistikk(dager, (n, i) => (i < 3 ? 'nord' : undefined), { last: 2, streak: 2, best: 4 }, 3);
  assert.deepEqual([s.antall, s.snitt, s.beste.n, s.rad, s.lengst, s.land[0].land], [2, 9500, 1, 2, 4, 'nord']);
  assert.equal(regnStatistikk(dager, () => null, { last: 2, streak: 2, best: 4 }, 4).rad, 0);
  for (const v of [null, {}, { guesses: 'x' }, { guesses: [null] }, { guesses: [{ p: '1' }] }]) assert.deepEqual(gyldigeGjett(v), []);
});

test('nedtelling til midnatt i Oslo, også når klokka stilles', () => {
  assert.equal(sekTilMidnatt(new Date('2026-12-18T22:59:59Z')), 1);
  assert.equal(sekTilMidnatt(new Date('2026-12-18T23:00:00Z')), 86400);
  assert.equal(sekTilMidnatt(new Date('2027-03-27T23:00:00Z')), 23 * 3600);
  assert.equal(sekTilMidnatt(new Date('2026-10-24T22:00:00Z')), 25 * 3600);
  assert.equal(klokke(3661), '01:01:01');
});

test('stedsnavn: ingen overlapp, flere ved zoom, riktig fylke og sted', async () => {
  const { plasserNavn, fylkeVed, beskrivSted, nivaa, STIL } = await import('../site/js/sted.js');
  const { STEDER } = await import('../site/js/steder.js');
  const { project } = await import('../site/js/proj.js');
  const st = STEDER.map(([navn, lon, lat], nr) => { const [x, y] = project(lon, lat); return { navn, x, y, nr }; });
  let forrige = 0;
  for (const s of [4.6, 2.5, 1.2, 0.5]) {
    const r = plasserNavn(st, s);
    assert.ok(r.size > forrige); forrige = r.size;
    const b = [...r].map(([p, side]) => { const { tegn, f, h = f * 0.6 } = STIL[nivaa(p)], w = p.navn.length * tegn, x = p.x / s, y = p.y / s; return side === 'h' ? [x - 3, x + 7 + w, y, h] : [x - 7 - w, x + 3, y, h]; });
    for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) assert.ok(Math.abs(b[i][2] - b[j][2]) >= b[i][3] + b[j][3] - 1e-9 || b[i][0] >= b[j][1] || b[j][0] >= b[i][1], `overlapp ved ${s}`);
  }
  assert.equal(fylkeVed(...project(5.85, 61.45)), 'Vestland');
  assert.equal(fylkeVed(...project(0, 60)), null);
  assert.equal(beskrivSted(st, ...project(5.85, 61.45)), 'Vestland, nær Førde');
});

test('de åtte største byene vises alltid i oversikten på mobil', async () => {
  const { VIEWBOX } = await import('../site/js/norge.js');
  const { plasserNavn, grenseFor } = await import('../site/js/sted.js');
  const { STEDER } = await import('../site/js/steder.js');
  const { project } = await import('../site/js/proj.js');
  const st = STEDER.map(([navn, lon, lat], nr) => { const [x, y] = project(lon, lat); return { navn, x, y, nr }; });
  for (const s of [3.2, 4, 4.4, 4.63, 4.66, 4.8, 5, 5.5, 5.7]) {
    const navn = [...plasserNavn(st, s, [], grenseFor(VIEWBOX)).keys()].map((x) => x.navn);
    for (const by of ['Oslo', 'Bergen', 'Trondheim', 'Stavanger', 'Kristiansand', 'Tromsø', 'Bodø', 'Ålesund']) assert.ok(navn.includes(by), `${by} mangler ved ${s}`);
  }
});

test('hentJson prøver på nytt ved 503 og nettfeil, men ikke ved 404', async () => {
  const { hentJson } = await import('../site/js/felles.js');
  const ekte = globalThis.fetch;
  const kjor = async (svar) => { let n = 0; globalThis.fetch = async () => { const s = svar[Math.min(n++, svar.length - 1)]; if (s === 'nett') throw new TypeError('nett'); return { ok: s === 200, status: s, json: async () => 'data' }; }; const ut = await hentJson('x', 3, 1).catch((e) => 'feil ' + e.message); return [ut, n]; };
  try {
    assert.deepEqual(await kjor([503, 200]), ['data', 2]);
    assert.deepEqual(await kjor(['nett', 503, 200]), ['data', 3]);
    assert.deepEqual(await kjor([404]), ['feil 404', 1]);
    assert.deepEqual(await kjor([503]), ['feil 503', 3]);
    assert.deepEqual(await kjor(['nett']), ['feil nett', 3]);
  } finally { globalThis.fetch = ekte; }
});

test('duell: nærmest vinner, likt gir poeng til begge, og kilometer avgjør til slutt', async () => {
  const { duellVinner, duellUtfall, duellTittel, duellTekst, duellNavn } = await import('../site/js/logikk.js');
  assert.deepEqual([duellVinner(10, 20), duellVinner(20, 10), duellVinner(5, 5)], [0, 1, null]);
  const kamp = (...km) => duellUtfall(km.map((x) => ({ km: x, vinner: duellVinner(...x) })));
  const n = ['Kari', 'Ola'];
  let u = kamp([1, 2], [1, 2], [9, 2], [9, 2], [1, 2]);
  assert.deepEqual(u, { poeng: [3, 2], km: [21, 10], vinner: 0, paaKm: false }); assert.equal(duellTittel(u, n).navn, 'Kari vant så vidt!');
  u = kamp([9, 1], [9, 1], [9, 1], [9, 1], [9, 1]); assert.equal(u.vinner, 1); assert.equal(duellTittel(u, n).navn, 'Ola vant alt!');
  u = kamp([5, 5], [1, 9], [9, 2], [1, 9], [9, 2]); assert.deepEqual(u.poeng, [3, 3]); assert.equal(u.vinner, 0); assert.equal(duellTittel(u, n).navn, 'Kari vant på målfoto!');
  u = kamp([5, 5], [5, 5]); assert.equal(u.vinner, null); assert.equal(duellTittel(u, n).navn, 'Helt uavgjort!');
  assert.deepEqual(duellUtfall([]).poeng, [0, 0]);
  const t = duellTekst({ utfall: kamp([1, 2]), navn: n, url: 'https://koredufra.no' }); assert.ok(t.endsWith('https://koredufra.no/duell/')); assert.match(t, /Kari 1–0 Ola/);
  assert.deepEqual(duellNavn(['  Kari  N ', '']), ['Kari N', 'Spiller 2']); assert.deepEqual(duellNavn(['Per', 'per']), ['Per 1', 'per 2']);
  assert.equal([...duellNavn(['😀'.repeat(20), 'x'])[0]].length, 14);
});
