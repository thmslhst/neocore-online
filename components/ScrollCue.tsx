'use client'
import { useEffect, useState } from 'react'

export function ScrollCue() {
  const [gone, setGone] = useState(false)

  useEffect(() => {
    if (window.scrollY > 0) { setGone(true); return }
    const hide = () => setGone(true)
    window.addEventListener('scroll', hide, { once: true, passive: true })
    return () => window.removeEventListener('scroll', hide)
  }, [])

  return (
    <a className="scroll-cue" href="#manifeste" aria-label="Défiler" data-gone={gone || undefined}>
      <span className="scroll-line" />
    </a>
  )
}
