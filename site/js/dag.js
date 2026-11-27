// Dagnummer etter norsk tid. Delt mellom spillet og delingssidene /dag/N/.
import { START } from './config.js';

export function osloDate(d = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Oslo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}
export function dayNumber(iso = osloDate()) {
  const [y, m, d] = iso.split('-').map(Number), [sy, sm, sd] = START.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(sy, sm - 1, sd)) / 864e5) + 1;
}
// Poeng for ett klipp: full pott innenfor 25 km, deretter avtagende med avstanden.
export const points = (km) => (km <= 25 ? 5000 : Math.round(5000 * Math.exp(-(km - 25) / 300)));
export const square = (p) => (p >= 4000 ? '🟩' : p >= 2500 ? '🟨' : p >= 1000 ? '🟧' : '🟥');
