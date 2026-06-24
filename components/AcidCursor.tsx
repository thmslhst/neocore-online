'use client'
import { useEffect } from 'react'

const CROSS_PATH = 'M9 4 Q9 1 12 1 L14 1 Q17 1 17 4 L17 5.5 Q17 9 20.5 9 L22 9 Q25 9 25 12 L25 14 Q25 17 22 17 L20.5 17 Q17 17 17 20.5 L17 22 Q17 25 14 25 L12 25 Q9 25 9 22 L9 20.5 Q9 17 5.5 17 L4 17 Q1 17 1 14 L1 12 Q1 9 4 9 L5.5 9 Q9 9 9 5.5 Z'

const HOT = 'a,button,input,textarea,select,label,summary,' +
  '[role=button],[role=radio],[contenteditable=true],.channel,.project,.pillar,' +
  '.ghost-link,.scroll-cue,.nav-mark,.nav-links a'

export function AcidCursor() {
  useEffect(() => {
    if (!window.matchMedia || window.matchMedia('(pointer: coarse)').matches) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const root = document.documentElement
    root.classList.add('acid-on')

    const svgInner = `<svg viewBox="0 0 26 26"><path d="${CROSS_PATH}"></path></svg>`

    const cur = document.createElement('div')
    cur.className = 'acid-cur'
    cur.setAttribute('aria-hidden', 'true')
    cur.innerHTML = svgInner
    document.body.appendChild(cur)

    const cur2 = document.createElement('div')
    cur2.className = 'acid-cur acid-cur-mini'
    cur2.setAttribute('aria-hidden', 'true')
    cur2.innerHTML = svgInner
    document.body.appendChild(cur2)

    let mx = innerWidth / 2, my = innerHeight / 2
    let cx = mx, cy = my
    let c2x = mx, c2y = my
    let seen = false

    const onMove = (e: PointerEvent) => {
      mx = e.clientX; my = e.clientY
      if (!seen) { seen = true; cx = mx; cy = my; c2x = mx; c2y = my; root.classList.add('acid-live') }
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('mouseleave', () => root.classList.remove('acid-live'))
    document.addEventListener('mouseenter', () => { if (seen) root.classList.add('acid-live') })

    function frame() {
      const k = reduce ? 1 : 0.32
      const k2 = reduce ? 1 : 0.16
      cx += (mx - cx) * k
      cy += (my - cy) * k
      c2x += (mx - c2x) * k2
      c2y += (my - c2y) * k2
      cur.style.left = cx + 'px'
      cur.style.top = cy + 'px'
      cur2.style.left = c2x + 'px'
      cur2.style.top = c2y + 'px'
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)

    return () => {
      window.removeEventListener('pointermove', onMove)
      cur.remove()
      cur2.remove()
      root.classList.remove('acid-on', 'acid-live')
    }
  }, [])

  return null
}

/* suppress unused warning for HOT selector — kept for reference */
void HOT
