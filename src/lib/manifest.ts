import { SITES } from './site';

export function manifest(site: 'her' | 'trip') {
  const S = SITES[site];
  const root = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${site}/`;
  const body = {
    id: root,
    name: S.name,
    short_name: S.short,
    description: 'Private trip guide',
    start_url: root,
    scope: root,
    display: 'standalone',
    orientation: 'portrait',
    background_color: S.bg,
    theme_color: S.color,
    icons: [
      { src: `${root}icon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: `${root}icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: `${root}icon-maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ]
  };
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/manifest+json' } });
}
