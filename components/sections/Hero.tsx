import { FrameLayer } from '../FrameLayer'

export function Hero() {
  return (
    <section className="panel" id="hero" data-prog="0" data-screen-label="Accueil">
      <FrameLayer />
      <div className="wrap">
        <div className="hero-center">
          <h1 className="display h-xl hero-title reveal d1">
            <span className="line">Exhumons</span>
            <span className="line"><span className="em">le présent.</span></span>
          </h1>
        </div>
      </div>
    </section>
  )
}
