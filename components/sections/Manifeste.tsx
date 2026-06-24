export function Manifeste() {
  return (
    <section className="panel" id="manifeste" data-prog="0.28" data-screen-label="Manifeste">
      <div className="wrap">
        <p className="rule-head reveal"><span className="lbl">Manifeste</span><span className="idx">01</span></p>
        <blockquote className="display h-lg manifeste-q reveal d1">
          Le numérique n&apos;est pas célébré comme progrès, mais étudié comme{' '}
          <span className="em">trace, ruine, mythe.</span>
        </blockquote>
        <div className="manifeste-row">
          <p className="lede reveal d2">
            Neocore se pense comme un laboratoire techno-archéologique: un espace où l&apos;on observe,
            exhume et met en scène les vestiges du numérique contemporain — comme si notre présent
            technologique était déjà une civilisation passée.
          </p>
          <div className="manifeste-meta reveal d3">
            <div>
              <span className="note accent">VISION</span>
              <span className="meta-desc">Interroger la place sacrée &amp; totalisante de la technologie.</span>
            </div>
            <div>
              <span className="note accent">MISSION</span>
              <span className="meta-desc">Créer des espaces de fascination &amp; de doute.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
