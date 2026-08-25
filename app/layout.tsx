import type { Metadata, Viewport } from 'next'
import './globals.css'
import { AcidCanvas } from '@/components/AcidCanvas'
import { SplatCanvas } from '@/components/SplatCanvas'
import { AcidVeil } from '@/components/AcidVeil'
import { Nav } from '@/components/Nav'
import { EdgeIndicators } from '@/components/EdgeIndicators'
import { AcidCursor } from '@/components/AcidCursor'
import { Reveals } from '@/components/Reveals'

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
      <body data-mode="dark" data-tint="off">
        {/* L'ordre du DOM est porteur : les canvas avant .flow pour que le
            mix-blend-mode:difference du texte atteigne les calques WebGL
            (contexte d'empilement plat). */}
        <AcidCanvas />
        <SplatCanvas />
        <AcidVeil />
        <Nav />

        {children}

        <EdgeIndicators />
        <AcidCursor />
        <Reveals />
      </body>
    </html>
  )
}
