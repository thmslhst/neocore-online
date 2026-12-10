import Link from 'next/link'
import { categoryOf, type Project } from '@/lib/projects'
import type { Home } from '@/lib/sanity/queries'
import { ProjectCard } from '@/components/archive/ProjectCard'
import { ArchiveTrack } from '@/components/archive/ArchiveTrack'
import { EmText } from './EmText'

export function Archive({ home, projects }: { home: Home; projects: Project[] }) {
  return (
    <section className="pin" id="archive" data-screen-label="Archive">
      <div className="panel pin-head">
        <div className="archive-head reveal">
          <p className="rule-head"><span className="lbl">{home.archiveLabel}</span><span className="idx">03</span></p>
          <h2 className="display h-lg" style={{ marginTop: 16 }}>
            <EmText value={home.archiveHeading} />
          </h2>
        </div>
      </div>

      <div className="panel pin-view">
        <div className="pin-body">
          <ArchiveTrack>
            {projects.map((p, i) => (
              <ProjectCard
                key={p.slug}
                project={p}
                category={categoryOf(p.category)}
                delay={['', 'd1', 'd2'][i] ?? ''}
                plate
              />
            ))}
          </ArchiveTrack>

          <Link className="ghost-link reveal" href="/archive">
            {home.archiveCta} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
