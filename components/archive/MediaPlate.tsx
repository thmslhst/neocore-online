import type { Media } from '@/lib/projects'

const KIND_LABEL: Record<Media['kind'], string> = {
  photo: 'Photo',
  croquis: 'Croquis',
  video: 'Vidéo',
}

/* Planche visuelle : chaque média garde le cadrage « labo » des vignettes
   d'archive — filet, croix de repérage, numéro de plan. */
export function MediaPlate({ media }: { media: Media[] }) {
  if (media.length === 0) return null

  return (
    <div className="media-plate">
      {media.map((m, i) => (
        <figure
          key={m.src + i}
          className={`media-item reveal${m.span === 'wide' ? ' is-wide' : ''}${i % 2 ? ' d1' : ''}`}
        >
          <div className="visual">
            {m.kind === 'video' ? (
              <video className="media-el" controls preload="metadata" poster={m.poster} playsInline>
                <source src={m.src} />
              </video>
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img className="media-el" src={m.src} alt={m.alt} loading="lazy" />
            )}
            <span className="cross c-tr" />
            <span className="cross c-bl" />
            <span className="frameno">{String(i + 1).padStart(3, '0')}</span>
          </div>
          <figcaption className="media-cap">
            <span className="media-kind">{KIND_LABEL[m.kind]}</span>
            <span>{m.alt}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
