import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumb } from '@/components/Breadcrumb'
import { MediaPlate } from '@/components/archive/MediaPlate'
import { categoryOf, neighbours, pressMailto } from '@/lib/projects'
import { getProjects } from '@/lib/sanity/queries'
import { imgSrc, imgSrcSet } from '@/lib/image'

/* Next analyse cette valeur statiquement : littéral obligatoire. À garder
   alignée sur la constante du même nom dans lib/sanity/client.ts. */
export const revalidate = 60

/* Un projet ajouté dans le CMS entre deux builds n'est pas listé ici : il est
   rendu à la demande, dynamicParams étant actif par défaut. */
export async function generateStaticParams() {
  const projects = await getProjects()
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const p = (await getProjects()).find((x) => x.slug === slug)
  if (!p) return { title: 'Projet introuvable' }
  return {
    title: p.title,
    description: p.summary,
    openGraph: { title: `${p.title} — neocore`, description: p.summary, images: [imgSrc(p.cover, 1280)] },
  }
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const projects = await getProjects()
  const p = projects.find((x) => x.slug === slug)
  if (!p) notFound()

  const cat = categoryOf(p.category)
  const { prev, next } = neighbours(projects, p.slug)

  return (
    <main className="flow">
      <Breadcrumb
        items={[
          { label: 'Accueil', href: '/' },
          { label: 'Archive', href: '/archive' },
          { label: p.title },
        ]}
      />

      <article className="panel flush pp-top" data-screen-label={p.title}>
        <div className="wrap">
          <div className="pp-head reveal">
            <h1 className="display h-lg pp-title">{p.title}</h1>
          </div>

          <dl className="spec reveal d1">
            <div className="spec-row">
              <dt className="spec-k">Dates</dt>
              <dd className="spec-v">{p.dates}</dd>
            </div>
            <div className="spec-row">
              <dt className="spec-k">Lieu</dt>
              <dd className="spec-v">{p.venue}</dd>
            </div>
            <div className="spec-row">
              <dt className="spec-k">Ville</dt>
              <dd className="spec-v">{p.city}</dd>
            </div>
            <div className="spec-row">
              <dt className="spec-k">Nature</dt>
              <dd className="spec-v">{cat.label}</dd>
            </div>
          </dl>
        </div>
      </article>

      <section className="panel flush">
        <div className="wrap">
          <div className="pp-row">
            <div className="pp-col" aria-labelledby="pp-desc-h">
              <p className="rule-head reveal" id="pp-desc-h">
                <span className="lbl">Description</span><span className="idx">01</span>
              </p>
              <div className="pp-desc reveal d1">
                {p.description.map((t, i) => (
                  <p className="lede" key={i}>{t}</p>
                ))}
              </div>
            </div>

            {p.media.length > 0 && (
              <div className="pp-col" aria-labelledby="pp-plate-h">
                <p className="rule-head reveal" id="pp-plate-h">
                  <span className="lbl">Planche</span><span className="idx">02</span>
                </p>
                <MediaPlate media={p.media} />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="panel flush">
        <div className="wrap">
          <div className="pp-row pp-row-even">
            <div className="pp-col" aria-labelledby="pp-cred-h">
              <p className="rule-head reveal" id="pp-cred-h">
                <span className="lbl">Crédits</span><span className="idx">03</span>
              </p>
              <div className="credit-list reveal d1">
                {p.credits.map((c) => (
                  <div className="credit-row" key={c.role + c.name}>
                    <span className="credit-role">{c.role}</span>
                    <span className="credit-name">{c.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pp-col" aria-labelledby="pp-files-h">
              <p className="rule-head reveal" id="pp-files-h">
                <span className="lbl">Fichiers</span><span className="idx">04</span>
              </p>
              <div className="pp-actions reveal d1">
                {p.link && (
                  <a className="ghost-link" href={p.link.href} target="_blank" rel="noopener noreferrer">
                    {p.link.label} <span aria-hidden="true">↗</span>
                  </a>
                )}
                {/* Le brief demande un lien mail par projet pour recevoir DP, FT, visuels. */}
                <a className="ghost-link" href={pressMailto(p)}>
                  Demander le dossier <span aria-hidden="true">→</span>
                </a>
              </div>
              <p className="note pp-note reveal d2">Dossier de presse · Fiche technique · Visuels HD</p>
            </div>
          </div>
        </div>
      </section>

      {(prev || next) && (
        <nav className="panel flush pp-nav-panel" aria-label="Autres projets">
          <div className="wrap">
            <div className="pp-nav reveal">
              {prev ? (
                <Link className="pn pn-prev" href={`/archive/${prev.slug}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="pn-thumb"
                    src={imgSrc(prev.cover, 320)}
                    srcSet={imgSrcSet(prev.cover)}
                    sizes="120px"
                    alt=""
                    aria-hidden="true"
                  />
                  <span className="pn-text">
                    <span className="pn-label"><span aria-hidden="true">←</span> Précédent</span>
                    <span className="pn-title">{prev.title}</span>
                  </span>
                </Link>
              ) : <span />}
              {next ? (
                <Link className="pn pn-next" href={`/archive/${next.slug}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="pn-thumb"
                    src={imgSrc(next.cover, 320)}
                    srcSet={imgSrcSet(next.cover)}
                    sizes="120px"
                    alt=""
                    aria-hidden="true"
                  />
                  <span className="pn-text">
                    <span className="pn-label">Suivant <span aria-hidden="true">→</span></span>
                    <span className="pn-title">{next.title}</span>
                  </span>
                </Link>
              ) : <span />}
            </div>
          </div>
        </nav>
      )}
    </main>
  )
}
