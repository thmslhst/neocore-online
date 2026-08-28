import type { MetadataRoute } from 'next'

/* icon-maskable-512 garde la marque dans le cercle de sécurité des 80 % —
   Android recadre l'icône `maskable`, pas l'icône `any`. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Neocore — collectif d\'arts visuels',
    short_name: 'Neocore',
    description: 'Laboratoire techno-archéologique : la lumière et la technologie comme médium.',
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
