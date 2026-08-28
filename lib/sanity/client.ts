import { createClient } from 'next-sanity'
import { apiVersion, dataset, projectId } from './env'

/* Fenêtre de fraîcheur en production, en secondes. Les routes la répètent en
   `revalidate` — Next l'analyse statiquement et refuse une constante importée.
   Chaque requête la repose aussi : next-sanity pose `cache: 'force-cache'` par
   défaut, qui l'emporterait sinon sur le réglage de la route et régénérerait la
   page sans jamais réinterroger Sanity. */
export const REVALIDATE = 60

/* En développement on ne met rien en cache : pendant la saisie dans le Studio,
   attendre soixante secondes pour voir sa correction est intenable. */
const revalidate = process.env.NODE_ENV === 'development' ? 0 : REVALIDATE

const client = createClient({ projectId, dataset, apiVersion, useCdn: true })

export function sanityFetch<T>(query: string): Promise<T> {
  return client.fetch<T>(query, {}, { next: { revalidate } })
}
