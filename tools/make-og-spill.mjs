// Lager delingsbildene (1200 × 630) til spillene: plakat på toppen, navn og oppfordring under. site/og/<id>.png, site/og.png og site/og-test.png.
// Tegnes av installert Chrome i egen, midlertidig profil, så skriften Caprasimo blir med. Kjør tools/lag-plakater.mjs først hvis plakatene er endret.
import { mkdir, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import sharp from 'sharp';
import { FARGER } from './lag-plakater.mjs';
import { SMASPILL } from './sider/flerspill.mjs';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const kjor = promisify(execFile), url = (f) => pathToFileURL(resolve(f)).href;
const BILDER = [
  ...SMASPILL.map((g) => [g.slug, g.navn, g.oppfordring, `site/og/${g.slug}.png`]),
  ['dagens', 'Kor e du frå?', 'Hør fem ekte nordmenn. Gjett hvor de kommer fra.', 'site/og.png'],
  ['test', 'Dialekttesten', 'Hvor kommer du fra? Testen gjetter ut fra hvordan du snakker.', 'site/og-test.png'],
  ['duell', 'Dialektduell', 'To spillere, én skjerm. Hvem hører best?', 'site/og/duell.png'],
  ['nord-sor', 'Nord eller sør?', 'Hør to stemmer. Hvem kommer lengst nord fra?', 'site/og/nord-sor.png'],
  ['fritt-spill', 'Fritt spill', 'Velg landsdel og gjett dialekten så mye du vil.', 'site/og/fritt-spill.png'],
];
await mkdir('site/og', { recursive: true });
const tmp = await mkdtemp(join(tmpdir(), 'og-'));
const lag = async ([id, navn, tekst, ut]) => {
  const { g, a } = FARGER[id], html = join(tmp, `${id}.html`), png = join(tmp, `${id}.png`);
  await writeFile(html, `<!doctype html><meta charset="utf-8"><style>@font-face{font-family:C;src:url(${url('site/fonts/caprasimo.woff2')})}*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:${g};font-family:"Segoe UI",sans-serif;display:flex;align-items:center;gap:52px;padding:44px}
.p{flex:none;width:610px;height:542px;border:12px solid #fffdf7;border-radius:44px;background:url(${url(`site/ill/${id}.svg`)}) 50%/cover;box-shadow:0 14px 0 rgba(0,0,0,.28)}
h1{font:400 84px/1.02 C;color:#fff;text-wrap:balance}p{font-size:35px;line-height:1.3;color:#fff;margin:24px 0 36px;font-weight:600;text-wrap:balance}b{display:inline-block;background:${a};color:#20262b;font:400 36px/1 C;padding:20px 30px;border-radius:20px;box-shadow:0 8px 0 rgba(0,0,0,.28)}</style><div class="p"></div><div style="flex:1;min-width:0"><h1>${navn}</h1><p>${tekst}</p><b>koredufra.no</b></div><script>document.fonts.load("84px C").then(()=>{const h=document.querySelector("h1");for(let s=84;h.scrollWidth>h.clientWidth&&s>40;s-=2)h.style.fontSize=s+"px"})</script>`);
  await kjor(CHROME, ['--headless=new', `--user-data-dir=${join(tmp, `p-${id}`)}`, '--no-first-run', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=1', '--window-size=1200,630', `--screenshot=${png}`, pathToFileURL(html).href], { timeout: 40000 });
  await sharp(png).extract({ left: 0, top: 0, width: 1200, height: 630 }).png({ palette: true, quality: 85 }).toFile(ut);
};
for (let i = 0; i < BILDER.length; i += 6) await Promise.all(BILDER.slice(i, i + 6).map(lag));
await rm(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 400 }).catch(() => {});
console.log(`${BILDER.length} delingsbilder`);
