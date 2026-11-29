import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(fileURLToPath(new URL('..', import.meta.url)), 'dist');
const NO_TOC = new Set(['days', 'quest', 'pack', 'phrases', 'more', 'history', 'her', 'spend', 'notes', 'journal', 'letters', 'tools', 'food', 'eat']);
const plain = (s) => s.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\u2011/g, '-').replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();

for (const site of ['her', 'trip']) {
  const entries = [];
  const root = join(dist, site);
  for (const page of readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
    const file = join(root, page, 'index.html');
    if (!existsSync(file)) continue;
    let html = readFileSync(file, 'utf8');
    const start = html.indexOf('<main');
    const end = html.indexOf('</main>');
    let main = html.slice(start, end);
    if (main.includes('id="finder-data"')) continue;
    const name = plain((/<title>([^<]*)/.exec(html) || ['', ''])[1]).split(' · ')[0];
    const toc = [];
    let n = 0;
    let group = '';
    main = main.replace(/<(h2|h3|summary|div|span)((?:\s[^>]*)?)>/g, (hit, tag, attrs, at) => {
      const cls = (/class="([^"]*)"/.exec(attrs) || ['', ''])[1].split(' ')[0];
      if ((tag === 'div' && cls !== 'what' && cls !== 'mk') || (tag === 'span' && cls !== 'en')) return hit;
      const close = main.indexOf(`</${tag}>`, at);
      const text = plain(main.slice(at, close));
      if (!text) return hit;
      const id = (/\sid="([^"]+)"/.exec(attrs) || [])[1] || `k${++n}`;
      const head = tag !== 'div' && tag !== 'span';
      if (head) {
        if (tag !== 'h3') group = text;
        if (tag === 'h2' || tag === 'summary' || (tag === 'h3' && /class="card/.test(main.slice(main.lastIndexOf('<section', at), at)))) toc.push([id, tag, text.replace(/ · \d+$/, '').replace(/ (booked|to book)$/, '').replace(/^\d+\.\s*/, '').split(/: | \(/)[0]]);
      }
      const next = plain(main.slice(close, close + 700).replace(/<button class="more[\s\S]*/, '')).replace(/ Maps /g, ' ').slice(0, 90).replace(/ \S*$/, '');
      entries.push([page, id, text.slice(0, 90), head ? '' : next, group && group !== text ? group.slice(0, 40) : '', name]);
      return / id="/.test(hit) ? hit : `<${tag}${attrs} id="${id}">`;
    });
    const tops = toc.filter((x) => x[1] === 'h2');
    const list = tops.length >= 3 ? tops : toc;
    if (!NO_TOC.has(page) && list.length >= 3) {
      const nav = `<nav class="toc" aria-label="On this page">${list.map(([id, , t]) => `<a href="#${id}">${t.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</a>`).join('')}</nav>`;
      main = main.replace(/(<div class="pg-[a-z]+"[^>]*>)/, `$1${nav}`);
    }
    writeFileSync(file, html.slice(0, start) + main + html.slice(end));
  }
  const more = join(root, 'more', 'index.html');
  const data = `<script type="application/json" id="finder-data">${JSON.stringify(entries).replaceAll('<', '\\u003c')}</script>`;
  const h = readFileSync(more, 'utf8');
  if (!h.includes('id="finder-data"')) writeFileSync(more, h.replace('</main>', `${data}</main>`));
  console.log(`${site}: ${entries.length} searchable items`);
}
