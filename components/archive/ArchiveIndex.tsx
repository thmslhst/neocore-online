'use client'
import { useMemo, useState } from 'react'
import { CATEGORIES, categoryOf, type CategoryId, type Project } from '@/lib/projects'
import { ProjectCard } from './ProjectCard'

type Filter = CategoryId | 'all'

export function ArchiveIndex({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>('all')

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: projects.length }
    for (const cat of CATEGORIES) c[cat.id] = projects.filter((p) => p.category === cat.id).length
    return c
  }, [projects])

  const shown = filter === 'all' ? projects : projects.filter((p) => p.category === filter)

  return (
    <>
      <div className="filter-rail reveal d1" role="group" aria-label="Filtrer par catégorie">
        <button
          type="button"
          className="filter-chip"
          data-active={filter === 'all'}
          aria-pressed={filter === 'all'}
          onClick={() => setFilter('all')}
        >
          Tout <i>{String(counts.all).padStart(2, '0')}</i>
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            className="filter-chip"
            data-active={filter === c.id}
            aria-pressed={filter === c.id}
            onClick={() => setFilter(c.id)}
          >
            {c.label} <i>{String(counts[c.id]).padStart(2, '0')}</i>
          </button>
        ))}
      </div>

      {shown.length > 0 ? (
        <div className="archive-grid">
          {shown.map((p, i) => (
            <ProjectCard
              key={p.slug}
              project={p}
              category={categoryOf(p.category)}
              delay={['', 'd1', 'd2'][i % 3]}
            />
          ))}
        </div>
      ) : (
        <p className="archive-empty reveal">
          Aucune pièce archivée dans cette catégorie pour le moment.
        </p>
      )}
    </>
  )
}
