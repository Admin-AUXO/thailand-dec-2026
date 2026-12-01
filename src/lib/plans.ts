import { trip, herPhrases, img, images } from './data';
import { dayRows } from './tripdata';
import { todayDays as herDays } from './her';
import { buildPlan } from './schedule';
import { QUOTES } from './extras';

export const tripPlan = { days: trip.days.map((d: any) => ({ date: d.date, label: d.label, b: buildPlan(d.date, dayRows(d)) })), quotes: QUOTES };

const WORDS = ['No worries', 'Water, please', 'No ice, please', 'A little spicy', 'Too expensive', 'Hello', 'Thank you', 'Not spicy, please', 'Delicious', 'How much?'];
const pool = herPhrases.flatMap((s: any) => s.cards || []).filter((c: any) => c.thai && c.pron);
const words = WORDS.map((w) => pool.find((c: any) => c.en === w)).filter(Boolean).map((c: any) => ({ en: c.en, pron: c.pron, thai: c.thai }));
export const herPlan = { days: herDays.map((d: any) => ({ date: d.date, label: d.label, b: buildPlan(d.date, d.rows) })), words, quotes: QUOTES };

const COVER: Record<string, [string, string]> = {
  '2026-12-04': ['wat-pho', 'Bangkok'], '2026-12-05': ['w-yaowarat-1', 'Yaowarat, Chinatown'], '2026-12-06': ['w-goldenmount-1', 'Golden Mount at sunrise'],
  '2026-12-07': ['scape-rafts-mountain', 'Raft houses on the Khwae Noi'], '2026-12-08': ['w-erawan-1', 'Erawan Falls'], '2026-12-09': ['scape-balcony-tub', 'Last morning at S-Cape'],
  '2026-12-10': ['night-market', 'Train Night Market Srinakarin'], '2026-12-11': ['w-goldenmount-1', 'Golden Mount'], '2026-12-12': ['w-iconsiam-1', 'ICONSIAM'],
  '2026-12-13': ['street-food-stall', 'Street food'], '2026-12-14': ['thai-tea', 'Thai tea'], '2026-12-15': ['w-yaowarat-2', 'Yaowarat'], '2026-12-16': ['w-flowers-2', 'Pak Khlong Talat']
};
const POS: Record<string, string> = { 'wat-pho': '50% 30%', 'thai-tea': '50% 45%', 'w-flowers-2': '50% 40%', 'scape-rafts-mountain': '50% 60%', 'street-food-stall': '50% 40%' };
export const cover = (date: string) => {
  const c = COVER[date];
  if (!c || !img(c[0])) return null;
  const w = images[c[0]]?.w || 3, h = images[c[0]]?.h || 2, r = w / h;
  return { src: img(c[0]), alt: c[1], w, h, st: `object-position:${POS[c[0]] || '50% 50%'}`, ar: `aspect-ratio:${r >= 1.4 && r <= 1.8 ? (r).toFixed(3) : '3/2'}` };
};
