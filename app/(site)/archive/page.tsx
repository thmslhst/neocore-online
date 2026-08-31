import type { Metadata } from 'next'
import { Breadcrumb } from '@/components/Breadcrumb'
import { ArchiveIndex } from '@/components/archive/ArchiveIndex'
import { EmText } from '@/components/sections/EmText'
import { pageMetadata } from '@/lib/metadata'
import { getPage, getProjects, getSettings } from '@/lib/sanity/queries'

export async function generateMetadata(): Promise<Metadata> {
  const [settings, page] = await Promise.all([getSettings(), getPage('archivePage')])
  return pageMetadata(settings, { title: 'Archive', description: page.lede })
}

export default async function ArchivePage() {
  const [projects, page] = await Promise.all([getProjects(), getPage('archivePage')])

  return (
    <main className="flow">
      <Breadcrumb items={[{ label: 'Accueil', href: '/' }, { label: 'Archive' }]} />

      <section className="panel flush pp-top" id="archive" data-screen-label="Archive">
        <div className="wrap">
          <div className="archive-head reveal">
            <p className="rule-head"><span className="lbl">Archive</span><span className="idx">03</span></p>
            <h2 className="display h-lg" style={{ marginTop: 16 }}>
              <EmText value={page.heading} />
            </h2>
            <p className="lede archive-intro">{page.lede}</p>
          </div>

          <ArchiveIndex projects={projects} />
        </div>
      </section>
    </main>
  )
}
