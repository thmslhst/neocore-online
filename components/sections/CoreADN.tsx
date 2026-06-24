'use client'
import { useEffect } from 'react'

const PILLARS = [
  { idx: '01', title: 'La lumière comme médium', body: 'Technique, sensible, symbolique. On compose avec le réel: espace, matière, temps.', delay: '' },
  { idx: '02', title: 'Fascination critique', body: 'Séduire pour mieux questionner. Une critique mesurée: ni morale, ni techno-fétichisme.', delay: 'd1' },
  { idx: '03', title: 'Exigence artistique', body: 'Une signature forte et précise — jamais une simple démonstration technique.', delay: 'd2' },
  { idx: '04', title: 'Récupération & hybridation', body: 'Détourner, réparer, assembler, hacker. Écrans, câbles et machines obsolètes deviennent les fragments d\'un futur alternatif.', delay: '' },
  { idx: '05', title: 'Laboratoire culturel ouvert', body: 'On accueille, on co-produit, on partage les savoir-faire.', delay: 'd1' },
  { idx: '06', title: 'Accessibilité & transmission', body: 'Diffuser largement, inviter la curiosité, rendre l\'expérience lisible.', delay: 'd2' },
]

export function CoreADN() {
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return

    const UP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    const LO = 'abcdefghijklmnopqrstuvwxyz'
    const NUM = '0123456789'
    const ACC_LO = 'éèêëàâïîôûùç', ACC_UP = 'ÉÈÀ'
    const pick = (s: string) => s[(Math.random() * s.length) | 0]
    function glyphFor(ch: string): string {
      if (/[a-z]/.test(ch) || ACC_LO.includes(ch)) return pick(LO)
      if (/[A-Z]/.test(ch) || ACC_UP.includes(ch)) return pick(UP)
      if (/[0-9]/.test(ch)) return pick(NUM)
      return ch
    }

    function scramble(h3: HTMLElement) {
      if (h3.dataset.scrambling === '1') return
      const target = h3.dataset.text || (h3.dataset.text = h3.textContent || '')
      h3.dataset.scrambling = '1'
      const start = performance.now()
      const dur = Math.min(360, 18 * target.length + 90)
      function tick(now: number) {
        const t = Math.min(1, (now - start) / dur)
        const resolved = t * (target.length + 2)
        let out = ''
        for (let i = 0; i < target.length; i++) {
          const c = target[i]
          out += i < resolved ? c : glyphFor(c)
        }
        h3.textContent = out
        if (t < 1) requestAnimationFrame(tick)
        else { h3.textContent = target; h3.dataset.scrambling = '0' }
      }
      requestAnimationFrame(tick)
    }

    const cleanup: (() => void)[] = []
    document.querySelectorAll<HTMLElement>('.pillar').forEach((p) => {
      const h3 = p.querySelector<HTMLElement>('h3')
      if (!h3) return
      const handler = () => scramble(h3)
      p.addEventListener('mouseenter', handler)
      cleanup.push(() => p.removeEventListener('mouseenter', handler))
    })
    return () => cleanup.forEach((fn) => fn())
  }, [])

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
