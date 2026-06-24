'use client'
import { useEffect, useRef } from 'react'

export function SplatCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!ref.current) return
    const canvas = ref.current
    import('../lib/splat-rail').then(({ initSplatRail }) => {
      initSplatRail(canvas)
    })
  }, [])

  return <canvas ref={ref} id="splat" />
}
