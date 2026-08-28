'use client'
import { useState } from 'react'
import type { Media } from '@/lib/projects'
import { imgSrc, imgSrcSet } from '@/lib/image'

const KIND_LABEL: Record<Media['kind'], string> = {
  photo: 'Photo',
  croquis: 'Croquis',
  video: 'Vidéo',
}

const pad = (n: number) => String(n).padStart(3, '0')

/* Planche visuelle : un seul plan à l'écran, gardant le cadrage « labo » des
   vignettes d'archive — filet, croix de repérage, numéro de plan. La pellicule
   de vignettes et les flèches n'apparaissent qu'à partir de deux médias. */
export function MediaPlate({ media }: { media: Media[] }) {
  const [index, setIndex] = useState(0)
  if (media.length === 0) return null

  const multi = media.length > 1
  const active = media[index] ?? media[0]
  const go = (step: number) => setIndex((n) => (n + step + media.length) % media.length)

  return (
    <div
      className="plate"
      onKeyDown={(e) => {
        if (!multi) return
        if (e.key === 'ArrowRight') { e.preventDefault(); go(1) }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
      }}
    >
      <figure className="media-item reveal">
        <div className="visual">
          {active.kind === 'video' ? (
            /* la clé remonte l'élément à chaque plan : la lecture s'arrête d'elle-même */
            <video key={active.src} className="media-el" controls preload="metadata" poster={active.poster ? imgSrc(active.poster, 1280) : undefined} playsInline>
              <source src={active.src} />
            </video>
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={active.src}
              className="media-el"
              src={imgSrc(active.src, 1280)}
              srcSet={imgSrcSet(active.src)}
              sizes="(max-width: 960px) 100vw, 50vw"
              alt={active.alt}
              loading={index === 0 ? 'eager' : 'lazy'}
            />
          )}
          <span className="cross c-tr" />
          <span className="cross c-bl" />
          <span className="frameno">{pad(index + 1)}{multi ? ` / ${pad(media.length)}` : ''}</span>
          {multi && (
            <>
              <button type="button" className="plate-arrow plate-arrow--prev" onClick={() => go(-1)} aria-label="Média précédent">
                <span aria-hidden="true">←</span>
              </button>
              <button type="button" className="plate-arrow plate-arrow--next" onClick={() => go(1)} aria-label="Média suivant">
                <span aria-hidden="true">→</span>
              </button>
            </>
          )}
        </div>
        <figcaption className="media-cap" aria-live="polite">
          <span className="media-kind">{KIND_LABEL[active.kind]}</span>
          <span>{active.alt}</span>
        </figcaption>
      </figure>

      {multi && (
        <div className="plate-strip reveal d1" role="group" aria-label="Médias du projet">
          {media.map((m, i) => (
            <button
              key={m.src + i}
              type="button"
              className="plate-thumb"
              data-active={i === index}
              aria-pressed={i === index}
              aria-label={`${KIND_LABEL[m.kind]} ${pad(i + 1)} — ${m.alt}`}
              onClick={() => setIndex(i)}
            >
              {/* une vidéo sans image d'attente n'a pas de vignette : m.src est un fichier vidéo */}
              {(m.kind === 'video' ? m.poster : m.src) && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={imgSrc((m.kind === 'video' ? m.poster : m.src) as string, 240)} alt="" loading="lazy" />
              )}
              {m.kind === 'video' && <span className="plate-thumb-kind" aria-hidden="true">▶</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
