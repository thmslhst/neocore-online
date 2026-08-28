import { createClient } from 'next-sanity'
import { apiVersion, dataset, projectId } from './env'

/* Fenêtre de fraîcheur en production, en secondes. Elle est portée par les
   requêtes et non par un `export const revalidate` de route : next-sanity pose
   `cache: 'force-cache'` par défaut, qui l'emporterait sur le réglage de la
   route — la page se régénérerait sans jamais réinterroger Sanity. Posée ici,
   elle vaut pour les deux, Next alignant la route sur la plus courte de ses
   requêtes. */
export const REVALIDATE = 60

/* En développement, aucun cache : attendre soixante secondes pour voir sa
   correction pendant la saisie dans le Studio est intenable. */
const revalidate = process.env.NODE_ENV === 'development' ? 0 : REVALIDATE

/* useCdn: false — le CDN de Sanity est à cohérence différée et sert encore la
   version précédente plusieurs dizaines de secondes après une publication. Next
   est déjà la couche de cache ici : garder le CDN devant lui n'apporte rien et
   rend la fenêtre de fraîcheur imprévisible. */
const client = createClient({ projectId, dataset, apiVersion, useCdn: false })

export function sanityFetch<T>(query: string): Promise<T> {
  return client.fetch<T>(query, {}, { next: { revalidate } })
}
