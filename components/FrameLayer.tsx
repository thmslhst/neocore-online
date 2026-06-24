'use client'
import { useEffect, useRef } from 'react'

export function FrameLayer() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const svg = el.querySelector('svg')
    const path = el.querySelector('path')
    if (!svg || !path) return

    function fit() {
      const w = Math.max(80, el!.clientWidth)
      const h = Math.max(80, el!.clientHeight)
      svg!.setAttribute('viewBox', `0 0 ${w} ${h}`)
      path!.setAttribute('d', framePath(w, h))
    }

    const ro = new ResizeObserver(fit)
    ro.observe(el)
    fit()
    return () => ro.disconnect()
  }, [])

  return (
    <div className="frame-layer" ref={ref}>
      <svg><path /></svg>
    </div>
  )
}

/* ---------- S-curve path generator ---------- */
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
