'use client'
import { useEffect, useRef, useState } from 'react'
import { ThemeToggle } from './ThemeToggle'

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

const LINKS = [
  { href: '#manifeste', n: '01', label: 'Manifeste' },
  { href: '#adn', n: '02', label: 'Core ADN' },
  { href: '#archive', n: '03', label: 'Archive' },
  { href: '#contact', n: '04', label: 'Contact' },
]

export function Nav() {
  const [open, setOpen] = useState(false)
  const sheetRef = useRef<HTMLDivElement>(null)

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

  return (
    <>
      <nav className="nav">
        <a className="nav-mark" href="#hero" aria-label="neocore — accueil" onClick={() => setOpen(false)}>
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
          <span className="note">contact@neocore.org</span>
        </div>
      </div>
    </>
  )
}
