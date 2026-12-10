'use client'
import { useEffect, useRef, type ReactNode } from 'react'

/* part de chaque trajet où la station reste immobile sur la ligne de lecture,
   de chaque côté : le récit marque un temps avant de passer à la suivante */
const DWELL = 0.18

/* scroll minimal par station, en hauteurs d'écran : sur téléphone une station
   ne fait que la largeur de l'écran, elle passerait en un coup de pouce */
const MIN_STEP_SCROLL = 0.75

function ease(u: number) {
  const v = Math.min(Math.max((u - DWELL) / (1 - 2 * DWELL), 0), 1)
  return v * v * (3 - 2 * v)
}

function contentHeight(el: HTMLElement) {
  const first = el.firstElementChild
  const last = el.lastElementChild
  if (!first || !last) return 0
  return last.getBoundingClientRect().bottom - first.getBoundingClientRect().top
}

/* Piste horizontale d'un chapitre narratif (.narr). La section s'allonge du
   trajet de la piste, son cadre reste collé à l'écran, et le scroll vertical
   fait passer les stations une à une sur la ligne de lecture. La tête arrive
   seule : la première station n'entre qu'une fois la section épinglée.
   Le cadre porte lui-même le mix-blend-mode : tout ce qu'il contient se
   compose dans son groupe, d'où le droit au transform sur la piste et à
   l'opacity sur les stations — interdits partout ailleurs autour du texte blend.
   Chaque station reçoit data-pin-y, la position de scroll où elle est lue : le
   rail du scan y accroche sa clé de caméra (lib/splat-rail.ts).
   Sans place pour une station sous la tête, ou en mouvement réduit, le
   chapitre se replie en pile verticale (data-mode="stack"). */
export function NarrativeTrack({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const track = ref.current
    const frame = track?.parentElement
    const section = frame?.parentElement
    if (!track || !frame || !section) return
    const steps = Array.from(track.children) as HTMLElement[]
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')

    /* Les arrêts de la piste : le premier, vide, laisse la tête seule à
       l'écran ; puis une station par arrêt. ys en scroll depuis le haut de la
       section, xs en décalage de la piste. */
    let top = 0
    let ys: number[] = []
    let xs: number[] = []
    let on = -1

    function setOn(next: number) {
      if (next === on) return
      on = next
      steps.forEach((el, i) => el.toggleAttribute('data-on', i === next))
    }

    /* écrit dans l'événement scroll lui-même : une frame de retard se verrait */
    function apply() {
      if (ys.length < 2) return
      const s = Math.min(Math.max(window.scrollY - top, 0), ys[ys.length - 1])
      let i = 0
      while (i < ys.length - 2 && s >= ys[i + 1]) i++
      const e = ease((s - ys[i]) / (ys[i + 1] - ys[i]))
      const x = xs[i] + e * (xs[i + 1] - xs[i])
      track!.style.transform = x ? `translate3d(${(-x).toFixed(1)}px, 0, 0)` : ''
      setOn(Math.round(i + e) - 1)
    }

    function measure() {
      track!.style.transform = ''
      section!.dataset.mode = 'pinned'
      const room = track!.clientHeight
      const need = Math.max(...steps.map(contentHeight))
      const pinned = !reduce.matches && steps.length > 0 && need <= room

      if (!pinned) {
        section!.dataset.mode = 'stack'
        section!.style.removeProperty('--pin')
        ys = []
        xs = []
        on = -1
        for (const el of steps) { el.removeAttribute('data-on'); delete el.dataset.pinY }
        return
      }

      const at = steps.map((el) => el.offsetLeft - steps[0].offsetLeft)
      const slide = steps[0].offsetWidth
      /* px de scroll par px de piste — 100svh et non innerHeight : stable
         quand la barre d'URL se replie */
      const k = Math.max(1, (frame!.clientHeight * MIN_STEP_SCROLL) / slide)
      /* hors champ à droite, losange de l'index compris */
      const away = frame!.clientWidth - track!.offsetLeft + 24
      xs = [-away, ...at]
      ys = [0, ...at.map((x) => (slide + x) * k)]
      section!.style.setProperty('--pin', `${Math.round(ys[ys.length - 1])}px`)
      top = section!.getBoundingClientRect().top + window.scrollY
      steps.forEach((el, i) => { el.dataset.pinY = String(Math.round(top + ys[i + 1])) })
      on = -1
      apply()
    }

    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    window.addEventListener('scroll', apply, { passive: true })
    window.addEventListener('resize', measure)
    reduce.addEventListener('change', measure)
    measure()

    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', apply)
      window.removeEventListener('resize', measure)
      reduce.removeEventListener('change', measure)
      section.style.removeProperty('--pin')
      delete section.dataset.mode
    }
  }, [])

  return (
    <div ref={ref} className="narr-track">
      {children}
    </div>
  )
}
