import { EmText } from './EmText'
import { NarrativeTrack } from '@/components/NarrativeTrack'
import type { Home } from '@/lib/sanity/queries'

export function CoreADN({ home }: { home: Home }) {
  return (
    <section className="narr" id="adn" data-screen-label="Core ADN">
      <div className="narr-frame">
        <div className="narr-head reveal">
          <p className="rule-head"><span className="lbl">{home.adnLabel}</span><span className="idx">02</span></p>
          <h2 className="display h-lg"><EmText value={home.adnHeading} /></h2>
        </div>
        <NarrativeTrack>
          {/* l'id porte la clé de caméra de la station (lib/splat-rail.ts) */}
          {home.pillars.map((p, i) => (
            <article key={p.idx} id={`adn-${i + 1}`} className="pillar reveal">
              <span className="p-idx"><i>{p.idx}</i></span>
              <h3 className="d1">{p.title}</h3>
              <p className="d2">{p.body}</p>
            </article>
          ))}
        </NarrativeTrack>
      </div>
    </section>
  )
}
