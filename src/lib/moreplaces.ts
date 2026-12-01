import { sections, mdi } from './data';

export type Kind = 'eat' | 'bake' | 'bar';
export type Place = { k: Kind; name: string; rest: string; url: string };
export type Base = { title: string; when: string; n: number; places: Place[] };

const PRIVATE = /cannabis|weed|dispensar|420|fat buds|fairly good|dank|stash/i;
const kindOf = (head: string, text: string): Kind => {
  if (/\bbars?\b|pubs?|fun evening|live music/i.test(head)) return 'bar';
  if (/bakery|dessert|coffee|cafe|breakfast/i.test(head)) return 'bake';
  if (head) return 'eat';
  return /coffee|cafe|bakery|pastr/i.test(text) ? 'bake' : 'eat';
};

const MAP = /\s*\[Map\]\((https?:[^)]+)\)\.?/;

export const bases: Base[] = (() => {
  const secs = sections('pins-and-stops.md');
  const i = secs.findIndex((s) => /^More places/.test(s.title));
  if (i < 0) return [];
  const out: Base[] = [];
  for (let j = i + 1; j < secs.length && secs[j].level === 3; j++) {
    const m = /^(\d+)\.\s*(.*?)(?:\s*\((.*)\))?$/.exec(secs[j].title);
    if (!m) continue;
    let head = '';
    const places: Place[] = [];
    for (const line of secs[j].body.split('\n')) {
      const h = /^\*\*([^*]+)\*\*\s*$/.exec(line.trim());
      if (h) { head = h[1]; continue; }
      const b = /^- (.*)$/.exec(line);
      if (!b || PRIVATE.test(b[1])) continue;
      const link = MAP.exec(b[1]);
      const text = b[1].replace(MAP, '').replace(/\s*Ratings? not found(?: \(check\))?\.?/gi, '').replace(/\s*Hours(?: and closed days)? not confirmed \(check\)\.?/gi, '').replace(/\s*\(check\)/g, '').replace(/\s*Hours(?: and closed days)? not confirmed\.?/gi, '').replace(/\bG[\s\u00a0\u2060]+(?:about[\s\u00a0\u2060]+)?(\d\.\d)(?:[\s\u00a0\u2060]+to[\s\u00a0\u2060]+(\d\.\d))?[\s\u00a0\u2060]+\(([\d,]+)[\s\u00a0\u2060]+reviews\)/g, (_m: string, a: string, b: string, c: string) => '★' + a + (b ? '–' + b : '') + ' (' + c + ')').replace(/^\s*([a-z])/, (m: string) => m.toUpperCase()).replace(/\s{2,}/g, ' ');
      const html = mdi(text);
      const nm = /^<strong>(.*?)<\/strong>[\s,.:;]*/.exec(html);
      places.push({ k: kindOf(head, text), name: nm ? nm[1] : '', rest: (nm ? html.slice(nm[0].length) : html).replace(/^([a-z])/, (m: string) => m.toUpperCase()), url: link ? link[1] : '' });
    }
    out.push({ n: +m[1], title: m[2], when: m[3] || '', places });
  }
  return out;
})();

export const desserts: string[][] = (() => {
  const s = sections('pins-and-stops.md').find((x) => /^Desserts to try/.test(x.title));
  if (!s) return [];
  return s.body.split('\n').filter((l) => l.startsWith('|') && !/^\|[\s\-|]+\|$/.test(l)).slice(1).map((l) => l.split('|').slice(1, -1).map((c) => mdi(c.trim())));
})();
