'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/* Système de révélation partagé par toutes les routes.
   Extrait de AcidCanvas : les révélations ne doivent pas attendre le chargement
   de Three.js, et doivent être réévaluées à chaque navigation client. */
export function Reveals() {
  const pathname = usePathname()

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('anim')
    if (new URLSearchParams(location.search).has('still')) root.classList.add('still')

    /* Sur la piste d'un chapitre narratif, une station arrive par la droite :
       elle se révèle en entrant dans l'écran, pas quand la section y entre. */
    function check() {
      const vh = window.innerHeight
      const vw = window.innerWidth
      for (const el of document.querySelectorAll<HTMLElement>('.reveal:not(.in)')) {
        const r = el.getBoundingClientRect()
        if (r.top >= vh * 0.9 || r.bottom <= -40) continue
        if (el.closest('.narr[data-mode="pinned"] .narr-track') && (r.left >= vw * 0.94 || r.right <= 0)) continue
        el.classList.add('in')
      }
    }

    let ticking = false
    function onScroll() {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => { check(); ticking = false })
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    /* Les cartes de l'archive remontent quand le filtre change : sans observer
       elles resteraient à opacity 0 jusqu'au prochain scroll.
       check() direct et non onScroll : les mutations sont rares, et passer par
       le throttle rAF laisserait les cartes masquées tant que l'onglet est
       en arrière-plan (rAF y est suspendu). */
    const mo = new MutationObserver(() => check())
    mo.observe(document.body, { childList: true, subtree: true })

    /* check() dans la même tâche que l'ajout de .anim : le navigateur ne peint
       pas entre les deux, les éléments déjà visibles n'ont donc pas de flash. */
    check()
    const t = window.setTimeout(check, 350)
    if (document.fonts?.ready) document.fonts.ready.then(check)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      mo.disconnect()
      window.clearTimeout(t)
    }
  }, [pathname])

  return null
}
