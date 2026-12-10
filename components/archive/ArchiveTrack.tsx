'use client'
import { useEffect, useRef, type ReactNode } from 'react'

const MIN_CARD_HEIGHT = 160

/* Piste horizontale de l'archive d'accueil. La section s'allonge de la longueur
   qui déborde, son cadre reste collé à l'écran pendant ce temps, et le
   scroll vertical fait défiler la piste.
   Le .pin-view est sticky, donc un contexte d'empilement : aucun texte blend ne
   doit s'y trouver — c'est ce qui autorise le transform sur la piste. La tête
   de section vit dans .pin-head, un calque sticky à part qui porte le blend.
   Le CSS décide s'il y a épinglage (sticky ou non, mouvement réduit) ; si le
   cadre ne tient pas dans la fenêtre, la piste se replie sur un scroll natif. */
export function ArchiveTrack({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const track = ref.current
    const view = track?.closest<HTMLElement>('.pin-view')
    const section = view?.parentElement
    const head = section?.querySelector<HTMLElement>('.pin-head > *')
    if (!track || !view || !section) return

    let top = 0
    let dist = 0

    /* Écrit dans l'événement scroll lui-même et non au rAF suivant : une frame
       de retard se verrait comme un glissement de la piste. */
    function apply() {
      const p = dist > 0 ? Math.min(Math.max((window.scrollY - top) / dist, 0), 1) : 0
      track!.style.transform = p ? `translate3d(${(-p * dist).toFixed(1)}px, 0, 0)` : ''
    }

    /* Le cadre épinglé doit tenir dans la fenêtre : les cartes prennent la
       hauteur que laissent la tête et le lien, au ratio de la carte. Trop peu
       de place (téléphone couché) : pas d'épinglage, scroll natif. */
    function measure() {
      const cs = getComputedStyle(view!)
      const card = track!.firstElementChild as HTMLElement | null
      const headRow = head ? head.offsetHeight + parseFloat(getComputedStyle(head).marginBottom) : 0
      const rest = track!.parentElement!.offsetHeight - track!.offsetHeight + headRow
        + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)
      /* ce que la piste ajoute autour des cartes — la marge de .plate */
      const room = window.innerHeight - rest - (card ? track!.offsetHeight - card.offsetHeight : 0)
      track!.style.removeProperty('--card-max')
      const overflows = track!.scrollWidth > track!.clientWidth
      /* sans débord rien ne s'épingle : les cartes gardent leur largeur pleine */
      const pinnable = overflows && cs.position === 'sticky' && room >= MIN_CARD_HEIGHT && !!card?.offsetHeight
      if (pinnable) track!.style.setProperty('--card-max', `${Math.floor((room * card!.offsetWidth) / card!.offsetHeight)}px`)

      const overflow = Math.max(0, track!.scrollWidth - track!.clientWidth)
      dist = pinnable ? Math.round(overflow) : 0
      section!.style.setProperty('--pin', `${dist}px`)
      track!.dataset.mode = overflow && !pinnable ? 'native' : 'pinned'
      /* .pin centre son cadre dans l'écran ; collé au même écart, le cadre
         reste centré pendant l'épinglage, qui commence avec la section */
      const lead = Math.max(0, section!.clientHeight - view!.offsetHeight - dist) / 2
      section!.style.setProperty('--pin-top', `${lead}px`)
      top = section!.getBoundingClientRect().top + window.scrollY
      apply()
    }

    /* Au clavier, une carte hors champ doit être ramenée : la piste n'est pas
       un conteneur de scroll, c'est la page qu'il faut faire défiler. */
    function onFocus(e: FocusEvent) {
      if (!dist) return
      const card = (e.target as HTMLElement).closest<HTMLElement>('.project')
      if (!card) return
      const x = card.offsetLeft - track!.offsetLeft - (track!.clientWidth - card.offsetWidth) / 2
      window.scrollTo({ top: top + Math.min(Math.max(x, 0), dist), behavior: 'instant' })
    }

    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    ro.observe(track)
    window.addEventListener('scroll', apply, { passive: true })
    window.addEventListener('resize', measure)
    track.addEventListener('focusin', onFocus)
    measure()

    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', apply)
      window.removeEventListener('resize', measure)
      track.removeEventListener('focusin', onFocus)
      section.style.removeProperty('--pin')
      section.style.removeProperty('--pin-top')
    }
  }, [])

  return (
    <div ref={ref} className="archive-track">
      {children}
    </div>
  )
}
