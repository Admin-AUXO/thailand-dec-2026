import icons from './icons.json';

export type SiteKey = 'her' | 'trip';
export const SITES = {
  her: {
    key: 'her' as const,
    app: 'thailand-her',
    name: 'Thailand · her guide',
    short: 'Her Thailand',
    color: '#2F6F73',
    dark: '#8CC7C4',
    bg: '#FFF1F5',
    tabs: [
      ['today', 'Today', '', 'sun'],
      ['days', 'Days', 'days/', 'cal'],
      ['quest', 'Quest', 'quest/', 'star'],
      ['journal', 'Journal', 'journal/', 'book'],
      ['more', 'More', 'more/', 'grid']
    ]
  },
  trip: {
    key: 'trip' as const,
    app: 'thailand-trip',
    name: 'Thailand trip 4–16 Dec',
    short: 'Trip',
    color: '#35577D',
    dark: '#9DB8D8',
    bg: '#FFF7ED',
    tabs: [
      ['today', 'Today', '', 'sun'],
      ['days', 'Days', 'days/', 'cal'],
      ['places', 'Places', 'places/', 'pin'],
      ['spend', 'Money', 'spend/', 'wallet'],
      ['more', 'More', 'more/', 'grid']
    ]
  }
};
export const ICONS: Record<string, string> = icons.tabs;
