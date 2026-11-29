import icons from './icons.json';

export const HOME = { her: { sym: '£', per: 44.5 }, trip: { sym: '₹', per: 1 / 2.74 } } as Record<string, { sym: string; per: number }>;

export const SOFT: Record<string, string> = icons.soft;
export const HUB: Record<string, string> = icons.hub;
export const UI: Record<string, string> = icons.ui;

const KIND: [RegExp, string][] = [
  [/\bland\b|\blands\b|flight|departures|airport|flies|suvarnabhumi/i, 'fly'],
  [/check[ -]?(in|out)|pack\b|drop the bags|at the loft|hotel|back to the loft|stay through/i, 'stay'],
  [/sunset|sunrise/i, 'sun'],
  [/breakfast|lunch|dinner|street food|brunch|drink|caf[eé]|beer/i, 'food'],
  [/\bwork\b/i, 'work'],
  [/bike|scooter|night ride|\bride\b/i, 'ride'],
  [/grab\b|tuk-tuk|bus\b|coach|mrt|arl|train (to|back)|private car|moto\b|walk or/i, 'move'],
  [/waterfall|erawan|pool|swim|kayak|beach|onsen|massage/i, 'water'],
  [/temple|wat |mount|bridge|cemetery|museum|cave|swing|centre|skywalk|climb/i, 'sight'],
  [/market|mall|iconsiam|shop|chatuchak/i, 'shop'],
  [/night|bar\b|rooftop|soi nana/i, 'night']
];
export const kindIcon = (text: string) => {
  const t = text.replace(/<[^>]+>|\*\*|\[|\]\([^)]*\)/g, '');
  const hit = KIND.find((k) => k[0].test(t));
  return SOFT[hit ? hit[1] : 'other'];
};
