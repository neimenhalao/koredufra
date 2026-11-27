// Varsler i Actions-loggen når det er få ferdige dagsrunder igjen. Feiler bygget når bufferen er tom.
import { readFile } from 'node:fs/promises';
const cfg = await readFile('site/js/config.js', 'utf8');
const START = cfg.match(/START = '([\d-]+)'/)[1];
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Oslo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const [y, m, d] = today.split('-').map(Number), [a, b, c] = START.split('-').map(Number);
const n = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(a, b - 1, c)) / 864e5) + 1;
const days = JSON.parse(await readFile('data/schedule.json', 'utf8')).days.length;
const left = days - n;
console.log(`Dag ${n} i dag, ${days} dager i planen, buffer ${left} dager`);
if (left < 1) { console.log('::error::Ingen ferdige dagsrunder for i morgen. Lag flere klipp (se DRIFT.md).'); process.exit(1); }
if (left < 14) console.log(`::warning::Bare ${left} dager igjen i planen. Lag flere klipp (se DRIFT.md).`);
