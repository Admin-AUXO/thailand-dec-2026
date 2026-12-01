import { bases } from './moreplaces';

export type Opt = { n: string; d: string; u: string };
export type Blk = { id: string; s: number; e: number; k: string; t: string; n: string; u: string; fix?: 1; o?: Opt[] };
export type Row = { time: string; what: string; notes: string; url: string };

const strip = (h: string) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
const tm = (s: string) => {
  const m = /(\d{1,2})[:.](\d{2})/.exec(s);
  return m ? +m[1] * 60 + +m[2] : null;
};

const FIX = /\b(bus|flight|tg ?3\d\d|train|depart|check[- ]?out|check in|land|grab to suvarnabhumi|airport)\b/i;
const kindOf = (t: string) => {
  if (/\b(sleep|bed|lights out)\b/i.test(t)) return 'sleep';
  if (/\b(land|grab|bolt|bus|ride|train|mrt|arl|bts|flight|tuk-tuk|ferry|boat|drive|transfer|to the airport|head to|back to|walk to|swap at|check in|check-in|check out|check-out|pick ?up)\b/i.test(t)) return 'travel';
  if (/\b(bar|drinks?|beer|cocktail|pub|rooftop|nightcap)\b/i.test(t)) return 'drink';
  if (/\b(breakfast|brunch|lunch|dinner|eat|food|street food|snack|coffee|cafe|café|bakery|dessert|noodle|market)\b/i.test(t)) return 'food';
  if (/\b(sunset|sunrise|pool|massage|rest|nap|chill|relax|kayak|stars|slow|shower|freshen|swim|spa|onsen)\b/i.test(t)) return 'chill';
  return 'act';
};
const DUR: Record<string, number> = { travel: 45, food: 60, drink: 90, chill: 60, act: 75, sleep: 30 };
const BUF: Record<string, number> = { travel: 20, food: 10, drink: 0, chill: 0, act: 15, sleep: 0 };

const baseFor = (date: string, mins: number) => {
  const d = +date.slice(8);
  if (d <= 4) return 1;
  if (d === 5) return mins < 16 * 60 ? 1 : 2;
  if (d === 6) return mins < 13 * 60 ? 2 : 3;
  if (d === 7) return mins < 13 * 60 ? 3 : 4;
  if (d === 8) return 4;
  if (d <= 10 || (d === 11 && mins < 8 * 60)) return 5;
  return 6;
};
const want = (k: string, t: string) => (k === 'drink' ? 'bar' : /breakfast|coffee|cafe|café|bakery|dessert|sweet/i.test(t) || k === 'chill' ? 'bake' : 'eat');

function options(date: string, b: Blk): Opt[] | undefined {
  if (!/^(food|drink|chill)$/.test(b.k)) return undefined;
  if (b.k === 'chill' && !/coffee|cafe|café|rest|slow|chill|nap|pool/i.test(b.t)) return undefined;
  const base = bases.find((x) => x.n === baseFor(date, b.s));
  if (!base) return undefined;
  const k = want(b.k, b.t);
  const pool = base.places.filter((p) => p.k === k && p.name && !b.t.toLowerCase().includes(strip(p.name).toLowerCase()));
  const extra = k === 'eat' ? base.places.filter((p) => p.k === 'bake' && p.name) : [];
  const out = [...pool, ...extra].slice(0, 3).map((p) => ({ n: strip(p.name), d: strip(p.rest).replace(/^[\s,.:;–-]+/, '').replace(/\s*\(check[^)]*\)?/gi, '').replace(/^(.{30,150}?[.!])\s.*$/, '$1'), u: p.url }));
  return out.length ? out : undefined;
}

export function buildPlan(date: string, rows: Row[], solo = false): Blk[] {
  const key = date.slice(5).replace('-', '');
  const items: { s: number; r: Row }[] = [];
  let last = 6 * 60;
  for (const r of rows) {
    const s = tm(r.time);
    if (s == null) {
      if (items.length) items[items.length - 1].r = { ...items[items.length - 1].r, notes: [items[items.length - 1].r.notes, strip(r.what) + (r.notes ? ': ' + r.notes : '')].filter(Boolean).join(' · ') };
      continue;
    }
    const st = s < 4 * 60 && last > 12 * 60 ? s + 24 * 60 : s;
    items.push({ s: st, r });
    last = st;
  }
  items.sort((a, b) => a.s - b.s);
  const out: Blk[] = [];
  items.forEach((it, i) => {
    const t = strip(it.r.what);
    const k = kindOf(t);
    const next = items[i + 1] ? items[i + 1].s : null;
    const gap = next == null ? DUR[k] : next - it.s;
    const span = next == null ? DUR[k] : Math.max(Math.min(gap, 15), Math.min(DUR[k], gap - BUF[k]));
    const blk: Blk = { id: `${key}-${i}`, s: it.s, e: it.s + Math.max(10, span), k, t, n: strip(it.r.notes || ''), u: it.r.url || '' };
    if (FIX.test(t) && k === 'travel') blk.fix = 1;
    const o = solo ? undefined : options(date, blk);
    if (o) blk.o = o;
    out.push(blk);
    if (next != null) {
      const free = next - blk.e;
      if (free >= 15) out.push({ id: `${key}-${i}b`, s: blk.e, e: next, k: free > 60 ? 'free' : 'buf', t: free > 60 ? 'Free time' : k === 'travel' ? 'Buffer after the move' : 'Buffer', n: free > 60 ? 'Nothing planned. Rest, wander, or pick an option from the next block.' : 'Room for delays, a toilet stop or a cold drink.', u: '' });
    }
  });
  return out;
}
