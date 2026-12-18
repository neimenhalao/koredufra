// Enkel statisk server for dist/ (som GitHub Pages: mappe → index.html, ellers 404.html)
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const port = Number(process.env.PORT || process.argv[2] || 4322);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg' };

// Test av forbigående feil: FEIL=app.js:2,22.json:1 svarer 503 de første gangene
const feil = (process.env.FEIL || '').split(',').filter(Boolean).map((x) => { const [fil, n] = x.split(':'); return { fil, n: Number(n) }; });

createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/koredufra(?=\/|$)/, '') || '/';
  for (const x of feil) if (x.n > 0 && p.endsWith(x.fil)) { x.n--; res.writeHead(503); return res.end(); }
  let f = path.join(root, p);
  if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
  try {
    if ((await stat(f)).isDirectory()) f = path.join(f, 'index.html');
    const body = await readFile(f);
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(await readFile(path.join(root, '404.html')).catch(() => 'Ikke funnet'));
  }
}).listen(port, () => console.log(`Kor e du frå? på http://localhost:${port}`));
