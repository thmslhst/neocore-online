const PROJECTS = [
  {
    id: 'proj-oracle',
    title: 'en_CORE',
    year: '2025',
    venue: "L'ENVERS DE LA FÊTE · LILLE",
    desc: "en_CORE met en lumière un espace souvent invisible : la régie. Lieu de création technique et artistique, elle devient ici le centre de l'expérience visuelle.",
    credits: "Liturgie d'archives · création",
    frame: 'en_core.JPG',
    image: '/assets/archive/en_core.JPG',
    delay: '',
  },
  {
    id: 'proj-halos',
    title: 'ECHO [0]',
    year: '2025',
    venue: 'LA NUIT DES BASSINS · ARRAS',
    desc: "Une installation interactive qui questionne la place que nous accordons à l'information: comment elle façonne nos choix, comment la désinformation altère nos perceptions, et comment nos outils, réseaux sociaux, IA, algorithmes transforment la vérité en matière malléable.",
    credits: 'Oracle post-numérique · création',
    frame: 'echo0.png',
    image: '/assets/archive/echo0.png',
    delay: 'd1',
  },
  {
    id: 'proj-reset',
    title: 'RE:SET',
    year: '2025',
    venue: 'LE FLOW · LILLE',
    desc: "Dans un univers post-technologique, la Grande Salle du FLOW devient un espace en transition: un lieu où les technologies défaillantes laissent place à la nature et où l'expérience de la soirée devient une forme de libération.",
    credits: 'DJ(re)set · scénographie',
    frame: 'reset.jpg',
    image: '/assets/archive/reset.jpg',
    delay: 'd2',
  },
]

export function Archive() {
  return (
    <section className="panel" id="archive" data-prog="0.74" data-screen-label="Archive">
      <div className="wrap">
        <div className="archive-head reveal">
          <div style={{ flex: 1 }}>
            <p className="rule-head"><span className="lbl">Archive</span><span className="idx">03</span></p>
            <h2 className="display h-lg" style={{ marginTop: 16 }}>
              Une <span className="em">mémoire vivante</span> de nos oeuvres.
            </h2>
          </div>
          <p className="note" style={{ maxWidth: '34ch' }}>
            Chaque pièce documentée — création artistique, scénographie, atelier — consultable par date, lieu ou thématique.
          </p>
        </div>

        <div className="archive-grid">
          {PROJECTS.map((p) => (
            <a key={p.id} className={`project reveal${p.delay ? ' ' + p.delay : ''}`} href="#archive">
              <div className="visual">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt={p.title} className="visual-thumb" />
                <span className="cross c-tr" />
                <span className="cross c-bl" />
                <span className="frameno">{p.frame}</span>
              </div>
              <div className="p-meta">
                <h3>{p.title}</h3>
                <div className="p-line">
                  <span>{p.year}</span>
                  <span className="sep" />
                  <span>{p.venue}</span>
                </div>
                <p className="lede" style={{ fontSize: '13.5px', color: 'var(--fg-dim)', maxWidth: '38ch' }}>
                  {p.desc}
                </p>
                <div className="credits">{p.credits}</div>
              </div>
            </a>
          ))}
        </div>

        <a className="ghost-link reveal" href="#archive">Voir l&apos;archive complète <span aria-hidden="true">→</span></a>
      </div>
    </section>
  )
}
