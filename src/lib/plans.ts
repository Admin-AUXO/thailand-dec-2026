import { trip, herPhrases, img, images } from './data';
import { dayRows } from './tripdata';
import { todayDays as herDays } from './her';
import { buildPlan } from './schedule';

export const tripPlan = { days: trip.days.map((d: any) => ({ date: d.date, label: d.label, b: buildPlan(d.date, dayRows(d)) })) };

const words = herPhrases.flatMap((s: any) => s.cards || []).filter((c: any) => c.show !== false && c.thai && c.pron).slice(0, 40).map((c: any) => ({ en: c.en, pron: c.pron, thai: c.thai }));
export const herPlan = { days: herDays.map((d: any) => ({ date: d.date, label: d.label, b: buildPlan(d.date, d.rows) })), words };

const COVER: Record<string, [string, string]> = {
  '2026-12-04': ['wat-pho', 'Bangkok'], '2026-12-05': ['w-yaowarat-1', 'Yaowarat, Chinatown'], '2026-12-06': ['w-kwainight-2', 'River Kwai at night'],
  '2026-12-07': ['scape-rafts-mountain', 'Raft houses on the Khwae Noi'], '2026-12-08': ['w-erawan-1', 'Erawan Falls'], '2026-12-09': ['scape-balcony-tub', 'Last morning at S-Cape'],
  '2026-12-10': ['night-market', 'Train Night Market Srinakarin'], '2026-12-11': ['w-goldenmount-1', 'Golden Mount'], '2026-12-12': ['w-iconsiam-1', 'ICONSIAM'],
  '2026-12-13': ['street-food-stall', 'Street food'], '2026-12-14': ['thai-tea', 'Thai tea'], '2026-12-15': ['w-yaowarat-2', 'Yaowarat'], '2026-12-16': ['w-flowers-2', 'Pak Khlong Talat']
};
export const cover = (date: string) => { const c = COVER[date]; return c && img(c[0]) ? { src: img(c[0]), alt: c[1], w: images[c[0]]?.w, h: images[c[0]]?.h } : null; };
