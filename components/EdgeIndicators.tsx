'use client'
import { useEffect, useRef } from 'react'

export function EdgeIndicators() {
  const rotRef = useRef<HTMLElement>(null)
  const scRef = useRef<HTMLElement>(null)

  useEffect(() => {
    let raf = 0
    function frame() {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      /* sur l'accueil, le rail du scan écrit l'azimut réel de sa caméra */
      if (rotRef.current && !document.querySelector('#splat[data-active="on"]')) {
        rotRef.current.textContent = String(Math.round(p * 360)).padStart(3, '0')
      }
      if (scRef.current) scRef.current.textContent = String(Math.round(p * 100)).padStart(2, '0')
    }
    function onScroll() { if (!raf) raf = requestAnimationFrame(frame) }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    frame()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <>
      <aside className="edge-ind edge-rot" aria-hidden="true">
        <span className="ei-axis">Rotation</span>
        <span className="ei-val"><b ref={rotRef} id="ei-rot">000</b>°</span>
      </aside>
      <aside className="edge-ind edge-scroll" aria-hidden="true">
        <span className="ei-axis">Scroll</span>
        <span className="ei-val"><b ref={scRef}>00</b>%</span>
      </aside>
    </>
  )
}
