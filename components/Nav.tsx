'use client'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { ThemeToggle } from './ThemeToggle'
import { CONTACT_EMAIL } from '@/lib/projects'

function InlineSvg({ src, className }: { src: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    fetch(src)
      .then((r) => r.text())
      .then((html) => { if (ref.current) ref.current.innerHTML = html })
      .catch(() => {})
  }, [src])
  return <span className={className} ref={ref} />
}

/* Les six liens (marque incluse) visent les sections de l'accueil — comportement uniforme.
   Le préfixe « / » est nécessaire : la nav est montée dans le layout, donc rendue
   aussi sur /archive et /archive/[slug] où une ancre nue ne pointerait vers rien.
   L'archive complète et le calendrier complet s'atteignent depuis leur section
   respective (« Voir l'archive complète », « Voir toutes les dates »), pas depuis
   la nav.

   <a> et non next/link : ce sont des fragments du même document sur l'accueil, que
   le navigateur résout nativement via scroll-behavior: smooth — aucun routage
   client n'est souhaitable ici. Depuis /archive, c'est un chargement de page
   classique qui atterrit sur la bonne section. */
const LINKS = [
  { href: '/#manifeste', n: '01', label: 'Manifeste' },
  { href: '/#adn', n: '02', label: 'Core ADN' },
  { href: '/#archive', n: '03', label: 'Archive' },
  { href: '/#events', n: '04', label: 'Events' },
  { href: '/#contact', n: '05', label: 'Contact' },
]

export function Nav() {
  const [open, setOpen] = useState(false)
  const sheetRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  /* Hors accueil, les liens de section n'ont plus de sens : ils renverraient
     l'utilisateur vers une autre page pour y défiler. Les sous-pages s'orientent
     au fil d'Ariane ; la barre ne garde que la marque et le réglage de thème. */
  const isHome = pathname === '/'

  useEffect(() => {
    if (!open) return

    /* Pas de overflow:hidden sur body : cela changerait scrollHeight, et le rail
       du splat dérive sa position de scrollY/scrollHeight — la caméra sauterait.
       On bloque le geste sur le panneau à la place. */
    const block = (e: Event) => {
      if (sheetRef.current?.contains(e.target as Node)) e.preventDefault()
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    const onResize = () => { if (window.innerWidth > 700) setOpen(false) }

    document.addEventListener('touchmove', block, { passive: false })
    document.addEventListener('wheel', block, { passive: false })
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('touchmove', block)
      document.removeEventListener('wheel', block)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  if (!isHome) {
    return (
      <nav className="nav nav--bare">
        <a className="nav-mark" href="/#hero" aria-label="Neocore — accueil">
          <InlineSvg src="/assets/neocore-mark.svg" className="mark" />
        </a>
        <div className="nav-links">
          <ThemeToggle />
        </div>
      </nav>
    )
  }

  return (
    <>
      <nav className="nav">
        <a className="nav-mark" href="/#hero" aria-label="Neocore — accueil" onClick={() => setOpen(false)}>
          <InlineSvg src="/assets/neocore-mark.svg" className="mark" />
        </a>
        <div className="nav-links">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href}>{l.label}</a>
          ))}
          <ThemeToggle />
          <button
            className="nav-burger"
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={open}
            aria-controls="nav-sheet"
            onClick={() => setOpen((v) => !v)}
          >
            <span />
          </button>
        </div>
      </nav>

      <div
        id="nav-sheet"
        className="nav-sheet"
        ref={sheetRef}
        data-open={open}
        aria-hidden={!open}
      >
        {LINKS.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
            <span className="n">{l.n}</span>
            {l.label}
          </a>
        ))}
        <div className="sheet-foot">
          <span className="note">{CONTACT_EMAIL}</span>
        </div>
      </div>
    </>
  )
}
