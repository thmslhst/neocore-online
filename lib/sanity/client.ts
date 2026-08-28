import { createClient } from 'next-sanity'
import { apiVersion, dataset, projectId } from './env'

/* Fenêtre de fraîcheur, en secondes. Les routes l'exportent en `revalidate`, et
   chaque requête la répète : next-sanity pose `cache: 'force-cache'` par défaut,
   qui l'emporterait sinon sur le réglage de la route — la page se régénérerait
   sans jamais réinterroger Sanity. */
export const REVALIDATE = 60

const client = createClient({ projectId, dataset, apiVersion, useCdn: true })

export function sanityFetch<T>(query: string): Promise<T> {
  return client.fetch<T>(query, {}, { next: { revalidate: REVALIDATE } })
}
