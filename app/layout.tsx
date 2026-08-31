import type { Metadata, Viewport } from 'next'
import { pageMetadata, SITE_NAME } from '@/lib/metadata'
import { getSettings } from '@/lib/sanity/queries'

/* metadataBase reste en dur : c'est l'adresse de déploiement, pas du contenu. */
export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  return {
    metadataBase: new URL('https://neocore.org'),
    ...pageMetadata(s, { title: s.homeTitle, description: s.siteDescription, ogTitle: s.homeTitle }),
    title: {
      default: s.homeTitle,
      template: `%s — ${SITE_NAME}`,
    },
  }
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
