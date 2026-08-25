'use client'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

export function SplatCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)
  /* Le splat n'appartient qu'à l'accueil. Le canvas reste monté sur les autres
     routes — le démonter laisserait la boucle rAF et ses écouteurs derrière
     elle — mais l'attribut le masque et coupe le rendu du rail. */
  const active = usePathname() === '/'

  useEffect(() => {
    if (!ref.current) return
    const canvas = ref.current
    import('../lib/splat-rail').then(({ initSplatRail }) => {
      initSplatRail(canvas)
    })
  }, [])

  return <canvas ref={ref} id="splat" data-active={active ? 'on' : 'off'} />
}
