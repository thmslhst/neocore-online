import Link from 'next/link'

export type Crumb = { label: string; href?: string }

/* Remplace la nav de sections sur les sous-pages : c'est le seul repère de
   navigation, il doit donc rester en haut du document et non dans le panneau
   centré. Le dernier item est la page courante — pas de lien. */
export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav className="crumbs reveal" aria-label="Fil d'Ariane">
      <ol>
        {items.map((c, i) => {
          const last = i === items.length - 1
          return (
            <li key={c.label + i}>
              {c.href && !last ? (
                <Link href={c.href}>{c.label}</Link>
              ) : (
                <span aria-current={last ? 'page' : undefined}>{c.label}</span>
              )}
              {!last && <span className="crumb-sep" aria-hidden="true">/</span>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
