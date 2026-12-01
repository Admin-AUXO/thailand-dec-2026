import { trip, herPhrases } from './data';
import { dayRows } from './tripdata';
import { todayDays as herDays } from './her';
import { buildPlan } from './schedule';

export const tripPlan = { days: trip.days.map((d: any) => ({ date: d.date, label: d.label, b: buildPlan(d.date, dayRows(d)) })) };

const words = herPhrases.flatMap((s: any) => s.cards || []).filter((c: any) => c.show !== false && c.thai && c.pron).slice(0, 40).map((c: any) => ({ en: c.en, pron: c.pron, thai: c.thai }));
export const herPlan = { days: herDays.map((d: any) => ({ date: d.date, label: d.label, b: buildPlan(d.date, d.rows) })), words };
