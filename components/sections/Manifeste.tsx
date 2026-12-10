import { EmText } from './EmText'
import { NarrativeTrack } from '@/components/NarrativeTrack'
import type { Home } from '@/lib/sanity/queries'

export function Manifeste({ home }: { home: Home }) {
  return (
    <section className="narr" id="manifeste" data-screen-label="Manifeste">
      <div className="narr-frame">
        <div className="narr-head reveal">
          <p className="rule-head"><span className="lbl">{home.manifesteLabel}</span><span className="idx">01</span></p>
          <blockquote className="display h-lg">
            <EmText value={home.manifesteQuote} />
          </blockquote>
        </div>
        <NarrativeTrack>
          {/* l'id porte la clé de caméra de la station (lib/splat-rail.ts) */}
          {home.manifesteMeta.map((m, i) => (
            <article key={m.title} id={`manifeste-${i + 1}`} className="pillar reveal">
              <span className="p-idx"><i>{String(i + 1).padStart(2, '0')}</i></span>
              <h3 className="d1">{m.title}</h3>
              <p className="d2">{m.desc}</p>
            </article>
          ))}
        </NarrativeTrack>
      </div>
    </section>
  )
}
