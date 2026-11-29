import icons from './icons.json';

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
export const ICONS: Record<string, string> = icons.tabs;
