import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { marked, Renderer } from 'marked';
import sharp from 'sharp';

const DIR = join(process.cwd(), 'data');
const json = (n: string) => JSON.parse(readFileSync(join(DIR, n), 'utf8'));

export const meta = json('meta.json');
export const her = json('her.json');
export const herPhrases = json('her-phrases.json');
export const trip = json('trip.json');
export const tripPhrases = json('trip-phrases.json');
export const poses = json('poses.json');
export const care = json('care.json');
export const images = json('images.json') as Record<string, { w: number; h: number; credit: string }>;

const uri = new Map<string, string>();
const th = new Map<string, string>();
await Promise.all(
  Object.keys(images).map(async (k) => {
    const p = join(DIR, 'img', `${k}.jpg`);
    if (!existsSync(p)) return;
    const buf = await sharp(p).webp({ quality: 62, effort: 6 }).toBuffer();
    uri.set(k, `data:image/webp;base64,${buf.toString('base64')}`);
    const tb = await sharp(p).resize({ width: 560, withoutEnlargement: true }).webp({ quality: 55, effort: 6 }).toBuffer();
    th.set(k, `data:image/webp;base64,${tb.toString('base64')}`);
  })
);
export const img = (k: string): string => uri.get(k) ?? '';
export const thumb = (k: string): string => th.get(k) ?? '';

export const GM = 'https://www.google.com/maps/search/?api=1&query=';
export const RATE = meta.rate as number;
export const LEGS = meta.legs as Record<string, string>;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

marked.use({
  gfm: true,
  breaks: false,
  renderer: {
    table(this: Renderer, token: any) {
      const heads = token.header.map((h: any) => this.parser.parseInline(h.tokens).replace(/<[^>]+>/g, ''));
      const rows = token.rows
        .map((r: any[]) => {
          const cells = r.map((c, i) => {
            const html = this.parser.parseInline(c.tokens);
            if (i === 0) return `<div class="mk">${html}</div>`;
            if (/^\s*[–-]\s*$/.test(html)) return '';
            if (/^[£฿₹]$/.test(heads[i] || '')) return `<div class="mv">${/^\s*(?:<[^>]+>)?\s*\d/.test(html) ? html.replace(/\d/, heads[i] + '$&') : html}</div>`;
            const lab = heads[i] && !/^(what|notes?|details?)$/i.test(heads[i]) ? `<small>${esc(heads[i])}</small>` : '';
            return html.trim() ? `<div class="mv">${lab}${html}</div>` : '';
          });
          return `<div class="mrow">${cells.join('')}</div>`;
        })
        .join('');
      return `<div class="mtable">${rows}</div>`;
    },
    link(this: Renderer, token: any) {
      const t = this.parser.parseInline(token.tokens);
      const ext = /^https?:/.test(token.href);
      if (!ext && !/^(tel:|#)/.test(token.href)) return t.replace(/^pins-and-stops\.md$/, 'Food').replace(/\.md$/, '');
      return `<a href="${esc(token.href)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`;
    }
  }
});

export const md = (s: string) => marked.parse(s, { async: false }) as string;
export const mdi = (s: string) => marked.parseInline(s, { async: false }) as string;

const files = new Map<string, string>();
export function mdFile(name: string, drop?: RegExp): string {
  const key = name + (drop ? drop.source : '');
  if (!files.has(key)) {
    let t = readFileSync(join(DIR, 'md', name), 'utf8').replace(/\r\n?/g, '\n');
    if (drop) t = t.split('\n').filter((l) => !drop.test(l)).join('\n');
    files.set(key, t);
  }
  return files.get(key)!;
}

type Sec = { level: number; title: string; body: string };
export function sections(name: string, drop?: RegExp): Sec[] {
  const lines = mdFile(name, drop).split('\n');
  const out: Sec[] = [];
  let cur: Sec | null = null;
  for (const l of lines) {
    const m = /^(#{1,3}) (.*)$/.exec(l);
    if (m) {
      cur = { level: m[1].length, title: m[2].trim(), body: '' };
      out.push(cur);
    } else if (cur) cur.body += l + '\n';
  }
  return out;
}

export function pick(name: string, test: RegExp, opts: { sub?: boolean; drop?: RegExp; skip?: RegExp } = {}): string {
  const secs = sections(name, opts.drop);
  const i = secs.findIndex((s) => test.test(s.title));
  if (i < 0) return '';
  const base = secs[i];
  let body = `## ${base.title.replace(/^\d+\.\s*/, '')}\n${base.body}`;
  if (opts.sub !== false) {
    for (let j = i + 1; j < secs.length && secs[j].level > base.level; j++) {
      if (opts.skip && opts.skip.test(secs[j].title)) continue;
      body += `\n${'#'.repeat(secs[j].level)} ${secs[j].title}\n${secs[j].body}`;
    }
  }
  return md(body);
}

export function placeLink(text: string): string {
  const link = /\]\((https?:[^)]*(?:google\.com\/maps|goo\.gl\/maps|maps\.app)[^)]*)\)/.exec(text);
  if (link) return link[1];
  const bolds = [...text.matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1]).filter((b) => !/^(grab|bolt|muvmi|mrt|arl|bts|tuk-tuk|swap)/i.test(b));
  return bolds.length ? GM + encodeURIComponent(bolds[0].replace(/["“”]/g, '') + ' Thailand') : '';
}

export const tel = (text: string) => (/\+66[\d ]{8,14}\d/.exec(text) || [''])[0].replace(/ /g, '');
export const gbp = (baht: number) => `£${(baht / RATE).toFixed(baht / RATE < 10 ? 2 : 0).replace(/\.00$/, '')}`;
