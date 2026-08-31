import type { MetadataRoute } from 'next'
import { SITE_NAME } from '@/lib/metadata'
import { getSettings } from '@/lib/sanity/queries'

/* icon-maskable-512 garde la marque dans le cercle de sécurité des 80 % —
   Android recadre l'icône `maskable`, pas l'icône `any`. */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const s = await getSettings()
  return {
    name: s.homeTitle,
    short_name: SITE_NAME,
    description: s.siteDescription,
    lang: 'fr',
    start_url: '/',
    display: 'standalone',
    background_color: '#0a0b0d',
    theme_color: '#0a0b0d',
    icons: [
      { src: '/assets/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/assets/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
