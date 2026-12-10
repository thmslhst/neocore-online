import { EmText } from './EmText'
import type { Home } from '@/lib/sanity/queries'

export function CoreADN({ home }: { home: Home }) {
  return (
    <section className="panel" id="adn" data-screen-label="Core ADN">
      <div className="wrap">
        <div className="adn-head reveal">
          <p className="rule-head"><span className="lbl">{home.adnLabel}</span><span className="idx">02</span></p>
          <h2 className="display h-lg"><EmText value={home.adnHeading} /></h2>
        </div>
        <div className="pillars">
          {/* l'id porte la clé de caméra de la station (lib/splat-rail.ts) */}
          {home.pillars.map((p, i) => (
            <article key={p.idx} id={`adn-${i + 1}`} className="pillar reveal">
              <span className="p-idx"><i>{p.idx}</i></span>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </article>
          ))}
        </div>
      </div>
      {/* tracé par le rail du scan (lib/splat-rail.ts) : vide si le scan n'a pas chargé */}
      <svg id="station-links" className="station-links" aria-hidden="true" />
    </section>
  )
}
