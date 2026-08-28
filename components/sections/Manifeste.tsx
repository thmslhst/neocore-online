import { EmText } from './EmText'
import type { Home } from '@/lib/sanity/queries'

export function Manifeste({ home }: { home: Home }) {
  return (
    <section className="panel" id="manifeste" data-prog="0.28" data-screen-label="Manifeste">
      <div className="wrap">
        <p className="rule-head reveal"><span className="lbl">{home.manifesteLabel}</span><span className="idx">01</span></p>
        <blockquote className="display h-lg manifeste-q reveal d1">
          <EmText value={home.manifesteQuote} />
        </blockquote>
        <div className="manifeste-row">
          <p className="lede reveal d2">{home.manifesteLede}</p>
          <div className="manifeste-meta reveal d3">
            {home.manifesteMeta.map((m) => (
              <div key={m.title}>
                <h3>{m.title}</h3>
                <span className="meta-desc">{m.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
