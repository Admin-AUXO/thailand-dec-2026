import { GM, trip } from './data';
import { kindIcon } from './soft';

const q = (s: string) => GM + encodeURIComponent(s);

const map = new Map<string, string>();
for (const p of trip.pins) {
  if (/airbnb/i.test(p.name)) continue;
  map.set(p.name, p.url);
}
const pin = (name: string) => map.get(name) || q(`${name} Thailand`);

const ALIAS: Record<string, string> = {
  'Golden Mount': 'Wat Saket Golden Mount',
  'Wat Saket': 'Wat Saket Golden Mount',
  'Pak Khlong Talat': 'Pak Khlong Talat flower market',
  'Southern Bus Terminal': 'Southern Bus Terminal Sai Tai Mai',
  'Sai Tai Mai': 'Southern Bus Terminal Sai Tai Mai',
  WesTory: 'WesTory Poshtel',
  'OK Bike': 'OK Bike Rental',
  'River Kwai bridge': 'Bridge over the River Kwai',
  'Kanchanaburi Skywalk': 'Skywalk Kanchanaburi',
  'River Vibe': 'River Vibe rooftop',
  'Sampeng Night Market': 'Sampeng Market',
  'S-Cape': 'S-Cape@Rim Khwae',
  'Railway Centre': 'Thailand-Burma Railway Centre',
  'War Cemetery': 'Kanchanaburi War Cemetery',
  'Chung Kai': 'Chung Kai War Cemetery',
  'Joke Bangkok': 'Joke Bangkok Huai Khwang',
  'Pa Paen': 'Pa Paen jungle food',
  'Sittisang Cafe': 'Sittisang Cafe',
  Suvarnabhumi: 'Suvarnabhumi Airport'
};

const SEARCH: Record<string, string> = {
  'Nai Mong': 'Nai Mong Hoi Thod Bangkok',
  'Lim Lao Ngow': 'Lim Lao Ngow Chinatown Bangkok',
  'Guay Jub Ouan Pochana': 'Guay Jub Ouan Pochana Bangkok',
  'Guay Jub Ouan': 'Guay Jub Ouan Pochana Bangkok',
  SookSiam: 'SookSiam ICONSIAM',
  'Wat Pho': 'Wat Pho Bangkok',
  'Wat Arun': 'Wat Arun Bangkok',
  'Soi Nana': 'Soi Nana Chinatown Bangkok',
  'Talat Noi': 'Talat Noi Bangkok',
  'Lhong 1919': 'Lhong 1919 Bangkok',
  'MRT Wat Mangkon': 'MRT Wat Mangkon',
  'MRT Huai Khwang': 'MRT Huai Khwang',
  'Khlong Ong Ang': 'Khlong Ong Ang Walking Street Bangkok',
  'Saphan Taksin': 'BTS Saphan Taksin',
  'Phra That Cave': 'Phra That Cave Kanchanaburi',
  'Erawan National Park': 'Erawan National Park Kanchanaburi',
  'Erawan Falls': 'Erawan Waterfall Kanchanaburi',
  'Srinakarind Dam': 'Srinakarind Dam Kanchanaburi',
  'Khunpol Erawan Coffee': 'Khunpol Erawan Coffee Kanchanaburi',
  'RaftDara Café': 'RaftDara Cafe Kanchanaburi',
  'Song Khwae Road': 'Song Khwae Road Kanchanaburi',
  'Si Sawat Hospital': 'Si Sawat Hospital Kanchanaburi',
  'Yadee Pharmacy': 'Yadee Pharmacy Kanchanaburi',
  'Suthat Pharmacy': 'Suthat Pharmacy Kanchanaburi',
  'Central Pattaya': 'Central Pattaya',
  'Royal Garden Plaza': 'Royal Garden Plaza Pattaya',
  'Pattaya Night Bazaar': 'Pattaya Night Bazaar',
  'Jomtien Night Market': 'Jomtien Night Market',
  'Thepprasit Night Market': 'Thepprasit Night Market',
  'Pratumnak Big Buddha': 'Big Buddha Pattaya',
  'Big Buddha': 'Big Buddha Pattaya',
  'Jim Thompson': 'Jim Thompson Bangkok',
  'Benjakitti': 'Benjakitti Forest Park',
  'Stash BKK': 'Stash BKK On Nut',
  SuperRich: 'SuperRich exchange Suvarnabhumi Airport Rail Link',
  'The Quarter Ramkhamhaeng': 'The Quarter Ramkhamhaeng',
  'ARL Ramkhamhaeng': 'ARL Ramkhamhaeng station',
  Terminal21: 'Terminal 21 Bangkok',
  'Terminal 21': 'Terminal 21 Asok Bangkok'
};

for (const [a, n] of Object.entries(ALIAS)) if (!map.has(a)) map.set(a, pin(n));
for (const [a, s] of Object.entries(SEARCH)) if (!map.has(a)) map.set(a, q(s));
map.set('MuvMi', 'https://muvmi.co/');

const escRx = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const names = [...map.keys()].sort((a, b) => b.length - a.length);
const RX = new RegExp(`(?<![\\w@/.-])(?:${names.map(escRx).join('|')})(?![\\w@])|\\+66[\\d ]{8,13}\\d|(?<!\\d)(?:1155|1669)(?!\\d)`, 'g');
const SKIP = /^(a|small|button|summary|script|style|textarea|svg|h1|h2|label|figcaption|title)$/;
const VOID = /^(br|img|input|hr|meta|link|path|circle)$/;
const BLOCK = /^(div|section|li|p|details)$/;

export const placeFor = (text: string): string => {
  RX.lastIndex = 0;
  const m = RX.exec(text.replace(/<[^>]+>/g, ''));
  return m && !/^(\+|1155$|1669$)/.test(m[0]) ? map.get(m[0]) || '' : '';
};

const tidy = (s: string) =>
  s
    .replace(/(\d) (min|km|m|h|hours?|minutes?|baht|pts|points|reviews)\b/g, '$1\u00a0$2')
    .replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun) (\d{1,2})\b/g, '$1\u00a0$2')
    .replace(/\b(\d{1,2}) (Dec)\b/g, '$1\u00a0$2');

const range = (s: string) => s.replace(/(\d)–(?=[\d£฿])/g, '$1\u2060–\u2060');

export function autolink(html: string): string {
  let skip = 0;
  let raw = 0;
  let seen = new Set<string>();
  const out = html
    .split(/(<[^>]*>)/)
    .map((part) => {
      if (part.startsWith('<')) {
        const m = /^<(\/?)([a-z0-9]+)/i.exec(part);
        if (!m) return part;
        const tag = m[2].toLowerCase();
        if (BLOCK.test(tag) && !m[1] && /class="(tl|mrow|ev|card|day)/.test(part)) seen = new Set();
        if (/^(script|style|textarea)$/.test(tag)) raw += m[1] ? -1 : 1;
        if (SKIP.test(tag) && !VOID.test(tag) && !part.endsWith('/>')) skip += m[1] ? -1 : 1;
        return part;
      }
      if (skip > 0 || !part.trim()) return raw > 0 ? part : tidy(part);
      return range(tidy(part)).replace(RX, (hit) => {
        if (/^(\+|1155$|1669$)/.test(hit)) return `<a class="al" href="tel:${hit.replace(/ /g, '')}">${hit}</a>`;
        const url = map.get(hit)!;
        if (seen.has(url)) return hit;
        seen.add(url);
        return `<a class="al" href="${url.replace(/&/g, '&amp;')}" target="_blank" rel="noopener">${hit}</a>`;
      });
    })
    .join('');
  return emphasise(out)
    .replace(/<(h2|summary)([^>]*)>\d+\.\s+/g, '<$1$2>')
    .replace(/>\s*\d{1,2}\.\d{3,}, ?\d{2,3}\.\d{3,}\s*<\/a>/g, '>Open in Maps</a>');
}

const nb = (s: string) => s.replace(/7-Eleven/g, '7\u2011Eleven').replace(/S-Cape/g, 'S\u2011Cape').replace(/jungle-food/g, 'jungle\u2011food').replace(/([Tt])uk-tuk/g, '$1uk\u2011tuk');

function emphasise(html: string): string {
  let off = 0;
  return html
    .split(/(<[^>]*>)/)
    .map((part) => {
      if (part.startsWith('<')) {
        const m = /^<(\/?)(a|button|summary|script|style|textarea|svg|h1|h2|h3|label|b|strong|title)\b/i.exec(part);
        if (m && !part.endsWith('/>')) off += m[1] ? -1 : 1;
        return part;
      }
      if (off > 0) return nb(part);
      return nb(part)
        .replace(/[£฿₹]\u00a0?\d[\d,.]*\d*(?:[\u2060]?–[\u2060]?[£฿₹]?\d[\d,.]*)?(?<![.,])/g, '<b class="n">$&</b>')
        .replace(/(?<![\d:])\d{1,2}:\d{2}(?:[\u2060]?–[\u2060]?\d{1,2}:\d{2})?(?![\d:])/g, '<b class="n">$&</b>');
    })
    .join('');
}

export const linkRows = (days: any[]) =>
  days.map((d) => ({ ...d, rows: d.rows.map((r: any) => ({ ...r, what: nb(r.what), url: r.url || placeFor(r.what), ic: kindIcon(r.what), notes: r.notes ? autolink(r.notes) : '' })) }));

export const SERVICES = [
  ['Arrival card (TDAC)', 'https://tdac.immigration.go.th/', 'Free official form, within 3 days before you land'],
  ['Thai Airways', 'https://www.thaiairways.com/', 'Check-in and flight status'],
  ['Grab', 'https://www.grab.com/th/en/', 'Cars and bikes'],
  ['Bolt', 'https://bolt.eu/', 'Often the cheaper car'],
  ['MuvMi', 'https://muvmi.co/', 'Shared electric tuk-tuks'],
  ['Air quality', 'https://air4thai.pcd.go.th/webV3/', 'Official Thai haze readings'],
  ['Weather', 'https://www.tmd.go.th/', 'Thai Met Department'],
  ['Buses', 'https://12go.asia/en', 'Timetables and tickets']
];

export const listingFor = (name: string, md: string): string => {
  const key = /ratchada/i.test(name) ? 'Ratchadaphisek' : /chinatown/i.test(name) ? 'Chinatown Garden Loft' : '';
  if (!key) return '';
  const m = [...md.matchAll(/\[([^\]]+)\]\((https:\/\/www\.airbnb[^)]+)\)/g)].find((x) => x[1].includes(key));
  return m ? m[2] : '';
};
