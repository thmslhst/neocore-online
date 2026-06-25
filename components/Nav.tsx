'use client'
import { useEffect, useRef } from 'react'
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

export function Nav() {
  return (
    <nav className="nav">
      <a className="nav-mark" href="#hero" aria-label="neocore — accueil">
        <InlineSvg src="/assets/neocore-mark.svg" className="mark" />
      </a>
      <div className="nav-links">
        <a href="#manifeste">Manifeste</a>
        <a href="#adn">Core ADN</a>
        <a href="#archive">Archive</a>
        <a href="#contact">Contact</a>
        <ThemeToggle />
      </div>
    </nav>
  )
}
