'use client'
import { useEffect, useRef } from 'react'

function hexToRgb(hex: string): [number, number, number] {
  const h = String(hex).replace('#', '')
  const x = h.length === 3 ? h.replace(/./g, (c) => c + c) : h.padEnd(6, '0')
  const n = parseInt(x.slice(0, 6), 16) || 0
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
function luma(hex: string): number {
  const [r, g, b] = hexToRgb(hex)
  return (r * 299 + g * 587 + b * 114) / 1000
}


export function AcidCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!ref.current) return
    const canvas = ref.current

    let acid: Awaited<ReturnType<typeof import('../lib/acide-engine').createAcid>> | null = null

    function handleTheme(e: Event) {
      const { mode, primary } = (e as CustomEvent<{ mode: 'light' | 'dark'; primary: string }>).detail
      acid?.setMode(mode)
      acid?.setPrimary(primary)
    }
    document.addEventListener('neocore:theme', handleTheme)

    import('../lib/acide-engine').then(({ createAcid }) => {
      acid = createAcid(canvas)

      /* bichromie par défaut : mode nuit */
      const primary = '#ffffff'
      const bg = '#0a0b0d'
      const root = document.documentElement
      const body = document.body
      root.style.setProperty('--primary', primary)
      root.style.setProperty('--bg', bg)
      root.style.setProperty('--bg-rgb', hexToRgb(bg).join(','))
      const l = luma(bg)
      body.dataset.mode = l > 150 ? 'light' : 'dark'
      body.dataset.tint = l > 14 ? 'on' : 'off'
      acid.setPrimary(primary)
      acid.setMode(l > 150 ? 'light' : 'dark')

      /* reveals */
      root.classList.add('anim')
      const params = new URLSearchParams(location.search)
      if (params.has('still')) root.classList.add('still')

      const reveals = [...document.querySelectorAll<HTMLElement>('.reveal')]
      function checkReveals() {
        const vh = window.innerHeight
        for (const el of reveals) {
          if (el.classList.contains('in')) continue
          const r = el.getBoundingClientRect()
          if (r.top < vh * 0.9 && r.bottom > -40) el.classList.add('in')
        }
      }

      let ticking = false
      function onScroll() {
        if (ticking) return
        ticking = true
        requestAnimationFrame(() => {
          const max = document.documentElement.scrollHeight - window.innerHeight
          const p = max > 0 ? window.scrollY / max : 0
          acid?.setProgress(p)
          checkReveals()
          ticking = false
        })
      }
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onScroll)
      onScroll()

      window.addEventListener('load', () => { checkReveals(); setTimeout(checkReveals, 120) })
      if (document.fonts?.ready) document.fonts.ready.then(() => { checkReveals() })
      setTimeout(checkReveals, 350)

      /* ?sec= jump */
      if (params.get('sec')) {
        const jump = () => {
          const el = document.getElementById(params.get('sec')!)
          if (el) { const r = el.getBoundingClientRect(); window.scrollTo(0, window.scrollY + r.top + 2) }
        }
        window.addEventListener('load', () => setTimeout(jump, 80))
        setTimeout(jump, 500)
      }
    })

    return () => {
      document.removeEventListener('neocore:theme', handleTheme)
      /* Three.js renderer is not exposed, rely on GC */
    }
  }, [])

  return <canvas ref={ref} id="acid" />
}
