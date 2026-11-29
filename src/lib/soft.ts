export const HOME = { her: { sym: '£', per: 44.5 }, trip: { sym: '₹', per: 1 / 2.74 } } as Record<string, { sym: string; per: number }>;

export const SOFT: Record<string, string> = {
  food: '<path d="M4 11h16a8 8 0 01-16 0z"/><path d="M9 8V5M13 8V5"/>',
  move: '<rect x="5" y="4" width="14" height="13" rx="3"/><path d="M5 11h14M8 17v3M16 17v3"/>',
  ride: '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-6h5l3 6M13 6h3l1 4"/>',
  fly: '<path d="M3 13l18-7-4 15-5-6z"/><path d="M12 15l9-9"/>',
  shop: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 016 0"/>',
  do: '<path d="M4 8h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z"/><path d="M14 8v10"/>',
  stay: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
  sun: '<path d="M3 18h18M7 18a5 5 0 0110 0M12 5v3M4.5 10.5l2 1.5M19.5 10.5l-2 1.5"/>',
  sight: '<path d="M12 3l7 6H5zM7 9v8M12 9v8M17 9v8M4 20h16"/>',
  water: '<path d="M12 4c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z"/>',
  night: '<path d="M19 14.5A8 8 0 119.5 5a6.5 6.5 0 009.5 9.5z"/>',
  work: '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 19h20"/>',
  other: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  edit: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
  bin: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>',
  flag: '<path d="M6 21V4h11l-2 4 2 4H6"/>',
  note: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>',
  money: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
};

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
