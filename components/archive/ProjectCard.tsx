import Link from 'next/link'
import type { Category, Project } from '@/lib/projects'
import { imgSrc, imgSrcSet } from '@/lib/image'

/* Carte partagée par la section Archive de l'accueil et l'index /archive.
   Pas d'opacity/transform sur .p-meta : il contient du texte en
   mix-blend-mode:difference (h3, .p-line).
   `plate` (accueil) : catégorie, titre et année sont inscrits dans le cadre,
   en couleur pleine — .visual porte le fondu d'opacity et le backdrop-filter
   du survol, un texte en difference y serait isolé. */
export function ProjectCard({
  project,
  category,
  delay = '',
  plate = false,
}: {
  project: Project
  category: Category
  delay?: string
  plate?: boolean
}) {
  const classes = ['project', 'reveal', plate && 'plate', delay].filter(Boolean).join(' ')
  return (
    <Link className={classes} href={`/archive/${project.slug}`}>
      <div className="visual">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imgSrc(project.cover, 960)}
          srcSet={imgSrcSet(project.cover)}
          sizes="(max-width: 720px) 100vw, 33vw"
          alt={project.coverAlt || project.title}
          className="visual-thumb"
        />
        <span className="cross c-tr" />
        <span className="cross c-bl" />
        {plate ? (
          <>
            <span className="plate-cat">{category.label}</span>
            <span className="plate-year">{project.year}</span>
            <h3 className="plate-title">{project.title}</h3>
          </>
        ) : (
          project.frame && <span className="frameno">{project.frame}</span>
        )}
      </div>
      {!plate && (
        <div className="p-meta">
          <span className="p-cat">{category.label}</span>
          <h3>{project.title}</h3>
          <div className="p-line">
            <span>{project.year}</span>
            <span className="sep" />
            <span>{project.venue} · {project.city}</span>
          </div>
          <p className="p-summary">{project.summary}</p>
        </div>
      )}
    </Link>
  )
}
