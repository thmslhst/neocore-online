import type { Metadata, Viewport } from 'next'

export const metadata: Metadata = {
  metadataBase: new URL('https://neocore.org'),
  title: {
    default: 'neocore',
    template: '%s — neocore',
  },
  description: 'neocore — collectif d\'arts visuels. Laboratoire techno-archéologique : la lumière et la technologie comme médium.',
}

/* viewportFit: cover — le fond WebGL doit peindre sous les encoches / la barre d'accueil. */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0a0b0d',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body data-mode="dark" data-tint="off">{children}</body>
    </html>
  )
}
