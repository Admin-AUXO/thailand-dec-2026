import { GM, trip, her, herPhrases, images, img } from './data';

const t = (c: any) => (typeof c === 'string' ? c : c.t);
const strip = (s: string) => s.replace(/<[^>]+>/g, '');

export const quest = her.quest;
export const days = her.days;

export const stays = (her.blocks.stays[0]?.rows ?? []).map((r: any[]) => {
  const nights = t(r[0]);
  const nums = [...nights.matchAll(/\d+/g)].map((m) => +m[0]);
  const addr = t(r[2]);
  const known = trip.stays.find((s: any) => /S-Cape/.test(s.name) && /S-Cape/.test(strip(t(r[1]))));
  const th = known ? known.th : (addr.match(/[\u0E00-\u0E7F][^·]*/) || [''])[0].trim();
  const link = typeof r[1] === 'object' ? r[1].u || '' : '';
  const url = /google\.[^/]+\/maps/.test(link) ? link : link ? GM + encodeURIComponent(addr.split('·')[0].trim()) : '';
  return { nights, from: nums[0], to: nums[nums.length - 1], name: strip(t(r[1])), desc: typeof r[1] === 'object' ? r[1].s : '', url, addr: addr.split('·')[0].trim(), th, inout: t(r[3]) };
});

export function stayFor(dom: number) {
  return stays.find((s: any) => dom >= s.from && dom <= s.to);
}

export const todayDays = days.map((d: any) => {
  const dom = +d.label.split(' ')[1];
  const stay = stayFor(dom);
  const rows = d.sections.flatMap((s: any) =>
    s.rows.map((r: any[]) => ({
      time: strip(t(r[0])),
      what: t(r[1]),
      notes: [typeof r[1] === 'object' && r[1].s ? r[1].s : '', r[2] ? t(r[2]) : ''].filter(Boolean).join('. ').replace(/\.\. /g, '. '),
      url: typeof r[1] === 'object' ? r[1].u || '' : '',
      tel: ''
    }))
  );
  return { id: d.id, date: d.date, label: d.label, title: d.sections.map((s: any) => s.title).join(' · '), leg: d.leg, rows, stay: stay ? { name: stay.name, en: stay.addr, th: stay.th, url: stay.url } : null };
});

export const labels: Record<string, string> = {};
quest.cards.forEach((c: any) => {
  c.items.forEach((i: any) => (labels[i.id] = i.t));
  labels[`nt-${c.id}`] = `Best moment, ${c.label} ${c.title}`;
});
days.forEach((d: any) => (labels[`nt-day-${d.id.replace(' ', '').toLowerCase()}`] = `Best moment, ${d.label}`));
quest.pack.forEach((g: any) => g.items.forEach((i: any) => (labels[i.id] = i.t)));
quest.badges.forEach((b: any) => (labels[b.id] = b.t));
quest.journal.forEach((j: any) => (labels[`jr-${j.id}`] = j.t || "Journal"));

export const creditList = () => {
  const used = new Set<string>();
  [...days.flatMap((d: any) => d.photos), ...Object.values(her.blocks).flatMap((b: any) => b.filter((x: any) => x.type === 'photos').flatMap((x: any) => x.items))].forEach((i: any) => used.add(i.img));
  return [...used].filter((k) => img(k) && images[k]?.credit).map((k) => images[k].credit);
};
export { herPhrases };

export const dash = {
  days: days.map((d: any) => {
    const n = d.label.split(' ')[1];
    return { key: d.id.replace(' ', '').toLowerCase(), items: quest.cards.filter((c: any) => c.kind === 'day' && (c.label.match(/\d+/) || [''])[0] === n).flatMap((c: any) => c.items.map((i: any) => i.id)) };
  }),
  all: quest.cards.flatMap((c: any) => c.items.map((i: any) => i.id)),
  pack: quest.pack.flatMap((g: any) => g.items.map((i: any) => i.id))
};
days.forEach((d: any) => (labels[`nt-mood-${d.id.replace(' ', '').toLowerCase()}`] = `Mood, ${d.label}`));
