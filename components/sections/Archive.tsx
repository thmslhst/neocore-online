import Link from 'next/link'
import { PROJECTS, categoryOf } from '@/lib/projects'
import { ProjectCard } from '@/components/archive/ProjectCard'

export function Archive() {
  return (
    <section className="panel" id="archive" data-prog="0.74" data-screen-label="Archive">
      <div className="wrap">
        <div className="archive-head reveal">
          <p className="rule-head"><span className="lbl">Archive</span><span className="idx">03</span></p>
          <h2 className="display h-lg" style={{ marginTop: 16 }}>
            Une <span className="em">mémoire vivante</span> de nos oeuvres.
          </h2>
        </div>

        <div className="archive-grid">
          {PROJECTS.slice(0, 3).map((p, i) => (
            <ProjectCard
              key={p.slug}
              project={p}
              category={categoryOf(p.category)}
              delay={['', 'd1', 'd2'][i]}
            />
          ))}
        </div>

        <Link className="ghost-link reveal" href="/archive">
          Voir l&apos;archive complète <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}
