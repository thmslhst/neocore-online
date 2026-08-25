import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'neocore',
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
      <body data-mode="dark" data-tint="off">
        {children}
      </body>
    </html>
  )
}
