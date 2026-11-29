import { trip, mdi, placeLink, tel, sections, md } from './data';

import { quest, labels as herLabels } from './her';

const plain = (s: string) => s.replace(/\*\*/g, '');

export const stays = trip.stays.map((s: any) => {
  const nums = [...s.date.matchAll(/\d+/g)].map((m: any) => +m[0]);
  return { ...s, from: nums[0], to: s.date.includes('–') ? nums[1] : nums[0] };
});
export const stayFor = (dom: number) => dom < 16 && stays.find((s: any) => dom >= s.from && dom <= s.to);

const lead = (s: string) => {
  const m = /^\(([^()]*)\)[:;,.]?\s*/.exec(s);
  if (!m) return s;
  const rest = s.slice(m[0].length);
  return m[1] + (rest ? '. ' + rest.charAt(0).toUpperCase() + rest.slice(1) : '');
};

export const dayRows = (d: any) =>
  d.rows.map((r: any) => ({
    time: plain(r.time),
    what: mdi(r.what),
    notes: r.notes ? mdi(lead(r.notes)) : '',
    url: placeLink(r.what),
    tel: tel(r.what + ' ' + r.notes)
  }));

export const todayDays = trip.days.map((d: any) => {
  const dom = +d.label.split(' ')[1];
  const s = stayFor(dom);
  return {
    id: d.id,
    date: d.date,
    label: d.label,
    title: d.title.charAt(0).toUpperCase() + d.title.slice(1),
    leg: d.leg,
    rows: dayRows(d),
    stay: s ? { name: s.name, en: s.en, th: s.th, url: s.url } : null
  };
});

export const herData = { cards: quest.cards, badges: quest.badges, max: quest.max, labels: herLabels };

const STALE = /ayutthaya|maeklong|villa|vic 3|qlub|khao luang|galaxy|phra sumen|wat suthat|khao san|connex|golden foyer|฿8,000|wed 9 driver|weed|cannabis/i;
const WANT = ['Clothes', 'Shoes', 'Toiletries and health', 'Cabin backpack', 'Coming home'];
const slug = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const pl = (x: string) => x.replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim();

export const packSections = () => {
  const labels: Record<string, string> = {};
  const groups: { title: string; items: { id: string; t: string; d: string }[] }[] = [];
  for (const sec of sections('packing.md')) {
    if (!WANT.includes(sec.title)) continue;
    const items: { id: string; t: string; d: string }[] = [];
    let first = true;
    for (const line of sec.body.split('\n')) {
      if (/^\|[\s\-|]+\|\s*$/.test(line)) continue;
      if (line.startsWith('|')) {
        const cells = line.split('|').slice(1, -1).map((c) => c.trim());
        if (first) { first = false; continue; }
        const t = pl(cells[0]);
        const rest = cells.slice(1).map(pl).filter(Boolean);
        const d = rest.length > 1 ? rest[0] : rest[0] && !STALE.test(rest[0]) ? rest[0] : '';
        if (t && !STALE.test(t)) items.push({ id: `pk-h-${slug(sec.title)}-${slug(t)}`, t, d: d && !STALE.test(d) ? d : '' });
      } else {
        first = true;
        const m = /^- (.*)$/.exec(line);
        if (m && !STALE.test(m[1])) { const t = pl(m[1]).split(/\. /)[0]; items.push({ id: `pk-h-${slug(sec.title)}-${slug(t)}`, t, d: '' }); }
      }
    }
    if (items.length) groups.push({ title: sec.title, items });
  }
  groups.forEach((g) => g.items.forEach((i) => (labels[i.id] = i.t)));
  return { groups, labels };
};
