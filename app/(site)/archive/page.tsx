import type { Metadata } from 'next'
import { Breadcrumb } from '@/components/Breadcrumb'
import { ArchiveIndex } from '@/components/archive/ArchiveIndex'
import { getProjects } from '@/lib/sanity/queries'

export const metadata: Metadata = {
  title: 'Archive',
  description:
    "L'archive de neocore — créations artistiques, scénographies et ateliers du laboratoire techno-archéologique.",
}

/* Next analyse cette valeur statiquement : littéral obligatoire. À garder
   alignée sur la constante du même nom dans lib/sanity/client.ts. */
export const revalidate = 60

export default async function ArchivePage() {
  const projects = await getProjects()

  return (
    <main className="flow">
      <Breadcrumb items={[{ label: 'Accueil', href: '/' }, { label: 'Archive' }]} />

      <section className="panel flush pp-top" id="archive" data-screen-label="Archive">
        <div className="wrap">
          <div className="archive-head reveal">
            <p className="rule-head"><span className="lbl">Archive</span><span className="idx">03</span></p>
            <h2 className="display h-lg" style={{ marginTop: 16 }}>
              Le fonds <span className="em">complet.</span>
            </h2>
            <p className="lede archive-intro">
              Chaque pièce est consignée : contexte, planche visuelle, crédits et documentation
              technique. Filtrer par nature d&apos;intervention.
            </p>
          </div>

          <ArchiveIndex projects={projects} />
        </div>
      </section>
    </main>
  )
}
