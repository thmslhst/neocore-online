export function Hero({ line1, line2 }: { line1: string; line2: string }) {
  return (
    <section className="panel" id="hero" data-prog="0" data-screen-label="Accueil">
      <div className="wrap">
        <div className="hero-center">
          <h1 className="display h-xl hero-title reveal d1">
            <span className="line">{line1}</span>
            <span className="line"><span className="em">{line2}</span></span>
          </h1>
        </div>
      </div>
    </section>
  )
}
