export type SiteKey = 'her' | 'trip';
export const SITES = {
  her: {
    key: 'her' as const,
    app: 'thailand-her',
    name: 'Thailand · her guide',
    short: 'Her Thailand',
    color: '#BE185D',
    dark: '#F9A8D4',
    bg: '#FFF1F5',
    tabs: [
      ['today', 'Today', '', 'sun'],
      ['days', 'Days', 'days/', 'cal'],
      ['quest', 'Quest', 'quest/', 'star'],
      ['pack', 'Pack', 'pack/', 'bag'],
      ['phrases', 'Phrases', 'phrases/', 'chat']
    ]
  },
  trip: {
    key: 'trip' as const,
    app: 'thailand-trip',
    name: 'Thailand trip 4–16 Dec',
    short: 'Trip',
    color: '#C2410C',
    dark: '#FDBA74',
    bg: '#FFF7ED',
    tabs: [
      ['today', 'Today', '', 'sun'],
      ['days', 'Days', 'days/', 'cal'],
      ['places', 'Places', 'places/', 'pin'],
      ['phrases', 'Phrases', 'phrases/', 'chat'],
      ['more', 'More', 'more/', 'grid']
    ]
  }
};
export const ICONS: Record<string, string> = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 016 0"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'
};
