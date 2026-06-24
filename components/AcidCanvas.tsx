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

/* S-curve frame path — same coefficients as the original acide-app.js */
const S_COEFF = [
  [1.10, 0], [0.38, 0], [0.62, 0.34], [0.34, 0.46], [0.06, 0.58], [0.00, 0.92], [0.00, 1.42],
]
const S_COEFF_M = [
  [1.42, 0], [0.92, 0], [0.58, 0.06], [0.46, 0.34], [0.34, 0.62], [0.00, 0.38], [0.00, 1.10],
]
function sCorner(
  px: number, py: number, ax: number, ay: number, bx: number, by: number,
  k: number, coeff: number[][]
): string {
  const r = (v: number) => Math.round(v * 100) / 100
  const pt = (c: number[]) => [r(px + (ax * c[0] + bx * c[1]) * k), r(py + (ay * c[0] + by * c[1]) * k)]
  const [p0, c1, c2, m, c3, c4, p1] = coeff.map(pt)
  return ['L', ...p0, 'C', ...c1, ...c2, ...m, 'C', ...c3, ...c4, ...p1].join(' ')
}
function framePath(w: number, h: number): string {
  const K = Math.min(300, w * 0.30, h * 0.42)
  return [
    'M', Math.round(K * 1.42 * 100) / 100, 0,
    sCorner(w, 0, -1, 0, 0, 1, K, S_COEFF_M),
    sCorner(w, h, 0, -1, -1, 0, K, S_COEFF),
    sCorner(0, h, 1, 0, 0, -1, K, S_COEFF_M),
    sCorner(0, 0, 0, 1, 1, 0, K, S_COEFF),
    'Z',
  ].join(' ')
}
function fitFrames() {
  for (const layer of document.querySelectorAll<HTMLElement>('.frame-layer')) {
    const svg = layer.querySelector('svg')
    const path = layer.querySelector('path')
    if (!svg || !path) continue
    const w = Math.max(80, layer.clientWidth)
    const h = Math.max(80, layer.clientHeight)
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
    path.setAttribute('d', framePath(w, h))
  }
}

export function AcidCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!ref.current) return
    const canvas = ref.current

    let acid: Awaited<ReturnType<typeof import('../lib/acide-engine').createAcid>> | null = null

    import('../lib/acide-engine').then(({ createAcid }) => {
      acid = createAcid(canvas)

      /* bichromie fixe : gris clair / gris clair */
      const primary = '#edeef2'
      const bg = '#c3c3c8'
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
      if (document.fonts?.ready) document.fonts.ready.then(() => { checkReveals(); fitFrames() })
      setTimeout(checkReveals, 350)

      /* frame SVG */
      fitFrames()
      window.addEventListener('resize', fitFrames)
      window.addEventListener('load', fitFrames)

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
      /* cleanup: Three.js renderer is not exposed, rely on GC */
    }
  }, [])

  return <canvas ref={ref} id="acid" />
}
