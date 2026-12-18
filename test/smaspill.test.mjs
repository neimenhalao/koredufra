// Tester oppgavene i de små spillene mot de ekte datafilene: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { tilfeldig, lagSporsmaal, radFor, lagUtfordring, lesQuizUtfordring, steder, bilder, strekninger, aarPoeng, kmPoeng, quizTittel, quizDuell } from '../site/js/quizlogikk.js';
import { SMASPILL, ANTALL } from '../tools/sider/flerspill.mjs';

const les = (f) => JSON.parse(readFileSync(`data/spill/${f}.json`, 'utf8'));
const rader = (s) => (radFor[s.type] ? radFor[s.type](les(s.data)) : les(s.data));
const valg = SMASPILL.filter((s) => s.motor === 'valg');

test('svaralternativer: 300 runder av hvert spill har gyldige oppgaver og riktig fasit', () => {
  for (const s of valg) {
    const d = rader(s), verdi = new Map(d.map((r) => [r[0], r[1]]));
    for (let fro = 0; fro < 300; fro++) {
      for (const [i, q] of lagSporsmaal(s.type, d, 10, tilfeldig(fro)).entries()) {
        assert.ok(q && q.alt.length >= 2 && new Set(q.alt).size === q.alt.length && q.riktig >= 0 && q.riktig < q.alt.length, `${s.slug} ${fro}/${i}`);
        assert.ok(q.fakta && !/undefined|NaN/.test(JSON.stringify(q)), `${s.slug} ${fro}/${i}`);
        const r = q.alt[q.riktig];
        if (q.alt.length === 2 && s.type !== 'ekte') assert.ok(verdi.get(r) > verdi.get(q.alt[1 - q.riktig]), `${s.slug}: ${q.alt}`);
        if (s.type === 'fylke') assert.equal(verdi.get(q.q.match(/ligger (.*) i\?/)[1]), r);
        if (s.type === 'ord' || s.type === 'folk') assert.ok(d.some((x) => q.q.includes(x[0]) && x[1] === r));
        if (s.type === 'ekte') assert.equal(q.alt[q.riktig] === 'Ekte' ? 1 : 0, verdi.get(q.q.match(/«(.*)»/)[1]));
      }
    }
  }
});
test('samme frø gir samme oppgaver, og ingen oppgave kommer to ganger i en runde', () => {
  for (const s of valg) {
    const d = rader(s), a = lagSporsmaal(s.type, d, 10, tilfeldig(77));
    assert.deepEqual(a, lagSporsmaal(s.type, d, 10, tilfeldig(77)));
    assert.notDeepEqual(a, lagSporsmaal(s.type, d, 10, tilfeldig(78)));
    for (let f = 0; f < 100; f++) { const q = lagSporsmaal(s.type, d, 10, tilfeldig(f)).map((x) => x.q + (x.form || '') + (x.alt.length === 2 ? [...x.alt].sort() : '')); assert.equal(new Set(q).size, 10, `${s.slug} ${f}`); }
  }
});
test('nærmest: fem ulike runder', () => {
  for (let f = 0; f < 200; f++) {
    const st = steder(les('steder'), tilfeldig(f)); assert.equal(new Set(st.map((x) => x.navn)).size, 5);
    const b = bilder(les('bilder'), tilfeldig(f)); assert.equal(new Set(b.map((x) => x.id)).size, 5);
    const l = strekninger(les('steder'), tilfeldig(f)); assert.equal(l.length, 5); assert.ok(l.every((x) => x.km >= 70 && x.km <= 1700));
  }
  assert.ok(les('bilder').every((b) => existsSync(`site/bilder/${b.id}.webp`) && b.aar >= 1850 && b.aar <= 1970 && b.kilde.startsWith('https://')));
  assert.equal(aarPoeng(0), 5000); assert.equal(aarPoeng(30), 0); assert.equal(kmPoeng(0, 300), 5000); assert.equal(kmPoeng(300, 300), 0);
});
test('utfordringslenke', () => {
  assert.equal(lagUtfordring(46655, 8, 41), '#u=zzz.8.41');
  assert.deepEqual(lesQuizUtfordring('#u=zzz.8.41', 10), { fro: 46655, poeng: 8, sek: 41 });
  assert.deepEqual(lesQuizUtfordring('#u=0.18340', 25000), { fro: 0, poeng: 18340, sek: null });
  for (const h of ['', null, '#u=zzz.11', '#u=zzzz.1', '#u=zz.<b>', '#u=zz.08']) assert.equal(lesQuizUtfordring(h, 10), null);
  assert.equal(quizDuell({ poeng: 8, sek: 40 }, { poeng: 8, sek: 41 }).seier, true);
  assert.equal(quizDuell({ poeng: 7, sek: 4 }, { poeng: 8, sek: 41 }).seier, false);
  assert.equal(quizDuell({ poeng: 7 }, { poeng: 7, sek: null }).seier, null);
  for (const a of [0, 0.19, 0.5, 0.99, 1]) assert.ok(quizTittel(a).navn);
});
test('sidetekster: unike adresser og passe lange beskrivelser', () => {
  assert.equal(new Set(SMASPILL.map((s) => s.slug)).size, SMASPILL.length); assert.equal(ANTALL, SMASPILL.length + 4);
  for (const s of SMASPILL) { assert.ok(s.description.length <= 160, `${s.slug} ${s.description.length}`); assert.ok(existsSync(`site/og/${s.slug}.png`) && existsSync(`data/spill/${s.data}.json`)); }
});
