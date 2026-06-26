'use client'
import { useState } from 'react'

const SCHEMES = {
  light: { bg: '#c3c3c8', bgRgb: '195,195,200', primary: '#edeef2' },
  dark:  { bg: '#0a0b0d', bgRgb: '10,11,13',    primary: '#ffffff' },
} as const

export function ThemeToggle() {
  const [dark, setDark] = useState(true)

  function toggle() {
    const next = !dark
    const mode = next ? 'dark' : 'light'
    const scheme = SCHEMES[mode]
    const root = document.documentElement

    root.style.setProperty('--bg', scheme.bg)
    root.style.setProperty('--bg-rgb', scheme.bgRgb)
    root.style.setProperty('--primary', scheme.primary)
    document.body.dataset.mode = mode

    document.dispatchEvent(
      new CustomEvent('neocore:theme', { detail: { mode, primary: scheme.primary } })
    )
    setDark(next)
  }

  return (
    <button
      className="theme-toggle"
      onClick={toggle}
      aria-label={dark ? 'Passer en mode clair' : 'Passer en mode sombre'}
      aria-pressed={dark}
    >
      <span className="tt-track">
        <span className={`tt-pip${!dark ? ' tt-pip--dark' : ''}`} />
      </span>
      <span className={`tt-lbl${dark ? ' tt-on' : ''}`}>NOX</span>
      <span className="tt-sep" />
      <span className={`tt-lbl${!dark ? ' tt-on' : ''}`}>LUX</span>
    </button>
  )
}
