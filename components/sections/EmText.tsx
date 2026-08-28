import type { Emphasis } from '@/lib/sanity/queries'

/* Titre à accent : « Une » + .em « mémoire vivante » + « de nos oeuvres. ».
   Les espaces de jonction sont réinsérés ici plutôt que saisis dans le CMS, où
   un espace de bord se perd au premier copier-coller. */
export function EmText({ value }: { value?: Emphasis }) {
  if (!value) return null
  const { before, em, after } = value
  return (
    <>
      {before ? `${before} ` : ''}
      {em ? <span className="em">{em}</span> : null}
      {after ? ` ${after}` : ''}
    </>
  )
}
