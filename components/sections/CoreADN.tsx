const PILLARS = [
  { idx: '01', title: 'La lumière comme médium', body: 'Technique, sensible, symbolique. On compose avec le réel: espace, matière, temps.', delay: '' },
  { idx: '02', title: 'Fascination critique', body: 'Séduire pour mieux questionner. Une critique mesurée: ni morale, ni techno-fétichisme.', delay: 'd1' },
  { idx: '03', title: 'Exigence artistique', body: 'Une signature forte et précise — jamais une simple démonstration technique.', delay: 'd2' },
  { idx: '04', title: 'Récupération & hybridation', body: 'Détourner, réparer, assembler, hacker. Écrans, câbles et machines obsolètes deviennent les fragments d\'un futur alternatif.', delay: '' },
  { idx: '05', title: 'Laboratoire culturel ouvert', body: 'On accueille, on co-produit, on partage les savoir-faire.', delay: 'd1' },
  { idx: '06', title: 'Accessibilité & transmission', body: 'Diffuser largement, inviter la curiosité, rendre l\'expérience lisible.', delay: 'd2' },
]

export function CoreADN() {
  return (
    <section className="panel" id="adn" data-prog="0.5" data-screen-label="Core ADN">
      <div className="wrap">
        <div className="adn-head reveal">
          <p className="rule-head"><span className="lbl">Core ADN</span><span className="idx">02</span></p>
          <h2 className="display h-lg">Six principes qui définissent <span className="em">notre ADN.</span></h2>
        </div>
        <div className="pillars">
          {PILLARS.map((p) => (
            <article key={p.idx} className={`pillar reveal${p.delay ? ' ' + p.delay : ''}`}>
              <span className="p-idx"><i>{p.idx}</i></span>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
