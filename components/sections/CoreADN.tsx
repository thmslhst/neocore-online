import { EmText } from './EmText'
import type { Home } from '@/lib/sanity/queries'

export function CoreADN({ home }: { home: Home }) {
  return (
    <section className="panel" id="adn" data-prog="0.5" data-screen-label="Core ADN">
      <div className="wrap">
        <div className="adn-head reveal">
          <p className="rule-head"><span className="lbl">{home.adnLabel}</span><span className="idx">02</span></p>
          <h2 className="display h-lg"><EmText value={home.adnHeading} /></h2>
        </div>
        <div className="pillars">
          {home.pillars.map((p, i) => {
            /* le décalage d'apparition suit la position, il n'est pas éditorial */
            const delay = ['', 'd1', 'd2'][i % 3]
            return (
              <article key={p.idx} className={`pillar reveal${delay ? ' ' + delay : ''}`}>
                <span className="p-idx"><i>{p.idx}</i></span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
