import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const base = (process.env.BASE_PATH || '').replace(/\/$/, '');

const SITES = {
  her: { pass: 'HER_PASSPHRASE', salt: 'HER_SALT', color: '#BE185D', secondary: '#F9A8D4', name: 'Her Thailand', title: 'Thailand · private' },
  trip: { pass: 'TRIP_PASSPHRASE', salt: 'TRIP_SALT', color: '#C2410C', secondary: '#FDBA74', name: 'Trip', title: 'Thailand trip · private' }
};

const pnr = JSON.parse(readFileSync(join(root, 'data', 'trip.json'), 'utf8')).pnr.replace(/^PNR\s*/, '').trim();
if (!/^[A-Z0-9]{5,8}$/.test(pnr)) throw new Error('no booking code to guard');
const PRIVATE = new RegExp(/cannabis|(?<![a-z])weed|dispensar|fat buds|prescription|(?<![a-z])PNR|THSB|dating|(?<![a-z])smok/.source + '|' + pnr, 'i');

function walk(d, out = []) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    statSync(p).isDirectory() ? walk(p, out) : out.push(p);
  }
  return out;
}
const posix = (p) => p.split(sep).join('/');

for (const [site, c] of Object.entries(SITES)) {
  const pass = process.env[c.pass];
  const salt = process.env[c.salt];
  if (!pass || !/^[0-9a-f]{32}$/.test(salt || '')) {
    console.error(`missing ${c.pass} or ${c.salt}`);
    process.exit(1);
  }
  const dir = join(dist, site);
  const htmls = walk(dir).filter((f) => f.endsWith('.html'));
  if (site === 'her') {
    for (const f of htmls) {
      const text = readFileSync(f, 'utf8').replace(/<script>[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<img[^>]*>/g, '').replace(/data:image[^"]*/g, '');
      const hit = PRIVATE.exec(text);
      if (hit) {
        console.error(`private word on a her page: ${posix(relative(dist, f))} (${hit[0]})`);
        process.exit(1);
      }
    }
  }
  const cli = join(root, 'node_modules', 'staticrypt', 'cli', 'index.js');
  for (const f of htmls) {
    const args = [
      cli, f, '-d', dirname(f), '--config', 'false', '--salt', salt, '--remember', '30', '--short',
      '--template-title', c.title,
      '--template-instructions', 'Private trip pages. Enter the passphrase.',
      '--template-placeholder', 'Passphrase',
      '--template-button', 'Unlock',
      '--template-remember', 'Remember me on this device',
      '--template-color-primary', c.color,
      '--template-color-secondary', c.secondary
    ];
    execFileSync(process.execPath, args, { cwd: root, env: { ...process.env, STATICRYPT_PASSWORD: pass }, stdio: ['ignore', 'ignore', 'inherit'] });
  }

  const rootUrl = `${base}/${site}/`;
  const head = [
    '<meta name="robots" content="noindex,nofollow">',
    `<meta name="theme-color" content="${c.color}">`,
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="default">',
    `<meta name="apple-mobile-web-app-title" content="${c.name}">`,
    `<link rel="manifest" href="${rootUrl}manifest.webmanifest">`,
    `<link rel="apple-touch-icon" href="${rootUrl}icon-180.png">`,
    `<link rel="icon" type="image/png" href="${rootUrl}icon-192.png">`
  ].join('');
  for (const f of htmls) {
    if (readFileSync(f, 'utf8').includes('id="page-data"') || !readFileSync(f, 'utf8').includes('staticryptConfig')) {
      console.error(`not encrypted: ${posix(relative(dist, f))}`);
      process.exit(1);
    }
    let h = readFileSync(f, 'utf8');
    h = h.replace('<head>', `<head>${head}`).replaceAll('staticrypt_passphrase', `staticrypt_passphrase_${site}`).replaceAll('staticrypt_expiration', `staticrypt_expiration_${site}`);
    writeFileSync(f, h);
  }
  const files = walk(dir)
    .map((f) => posix(relative(dir, f)))
    .filter((f) => f !== 'sw.js')
    .map((f) => (f === 'index.html' ? '' : f.endsWith('/index.html') ? f.slice(0, -10) : f));
  const hash = createHash('sha256');
  for (const f of walk(dir).sort()) if (!f.endsWith('sw.js')) hash.update(readFileSync(f));
  const v = hash.digest('hex').slice(0, 12);
  const FONT = "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap";
  const sw = `const CACHE = 'td26-${site}-${v}';
const SCOPE = self.registration.scope;
const FILES = ${JSON.stringify(files)};
const FONT = ${JSON.stringify(FONT)};
const FC = 'td26-fonts';
const fonts = () => caches.open(FC).then((c) => fetch(FONT).then((res) => { c.put(FONT, res.clone()); return res.text(); }).then((t) => Promise.all((t.match(/https:[^)]+\.woff2/g) || []).map((u) => fetch(u, { mode: 'cors' }).then((f) => c.put(u, f))))).catch(() => {}));
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(new URL(f, SCOPE).href, { cache: 'reload' })))).then(fonts).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('td26-${site}-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com') { e.respondWith(caches.match(r.url, { cacheName: FC }).then((hit) => hit || fetch(r).then((res) => { const cp = res.clone(); caches.open(FC).then((c) => c.put(r.url, cp)); return res; }))); return; }
  if (u.origin !== location.origin || !u.href.startsWith(SCOPE)) return;
  e.respondWith(
    caches.match(r, { ignoreSearch: true }).then((hit) => {
      return hit || fetch(r).catch(() => (r.mode === 'navigate' ? caches.match(SCOPE) : undefined)).then((res) => res || Response.error());
    })
  );
});
`;
  writeFileSync(join(dir, 'sw.js'), sw);
  console.log(`${site}: ${htmls.length} pages encrypted, ${files.length} files cached by the service worker, cache ${v}`);
}
