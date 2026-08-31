import type { Metadata } from 'next'
import { imgSrc } from './image'
import type { Settings } from './sanity/queries'

/* La marque ne se règle pas dans le Studio : elle suffixe le titre de toutes les
   pages sauf l'accueil, et deux sources pour un nom qui ne change pas
   finiraient par diverger. */
export const SITE_NAME = 'Neocore'

type Page = {
  title: string
  description: string
  /* Le gabarit de titre (`%s — Nom du site`) ne s'applique pas à openGraph. */
  ogTitle?: string
  /* URL d'asset Sanity ; à défaut, l'image de partage des réglages. */
  image?: string
}

/* Next remplace l'objet `openGraph` du parent au lieu de le fusionner : une
   page qui en déclare un doit le déclarer en entier. */
export function pageMetadata(s: Settings, page: Page): Metadata {
  const image = page.image ?? s.ogImage
  return {
    title: page.title,
    description: page.description,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      siteName: SITE_NAME,
      title: page.ogTitle ?? `${page.title} — ${SITE_NAME}`,
      description: page.description,
      ...(image ? { images: [imgSrc(image, 1200)] } : {}),
    },
  }
}
