/* Les deux variables sont publiques et ne changent pas lors du transfert du
   projet Sanity vers l'organisation du client — l'identifiant de projet, le
   dataset et les tokens survivent au transfert. */
function required(value: string | undefined, name: string): string {
  if (!value) throw new Error(`Variable d'environnement manquante : ${name}`)
  return value
}

export const projectId = required(process.env.NEXT_PUBLIC_SANITY_PROJECT_ID, 'NEXT_PUBLIC_SANITY_PROJECT_ID')
export const dataset = required(process.env.NEXT_PUBLIC_SANITY_DATASET, 'NEXT_PUBLIC_SANITY_DATASET')
export const apiVersion = '2025-08-28'
