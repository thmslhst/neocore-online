import * as THREE from 'three'

const FRAG = /* glsl */ `
  precision highp float;

  uniform vec2  uRes;
  uniform vec2  uMouse;
  uniform float uActive;
  uniform float uCell;
  uniform float uRadius;
  uniform float uStrength;
  uniform float uOffset;
  uniform vec3  uInk;
  uniform vec3  uPrimary;
  uniform float uInkA;
  uniform float uMajA;

  float gridDot(vec2 coord, float spacing, float radius) {
    vec2 g = abs(fract(coord / spacing - 0.5) - 0.5) * spacing;
    float d = length(g);
    float w = max(fwidth(coord.x), fwidth(coord.y));
    return 1.0 - smoothstep(radius, radius + w, d);
  }

  void main() {
    vec2 p = gl_FragCoord.xy;

    vec2  d    = p - uMouse;
    float dist = length(d);
    float fall = exp(-(dist * dist) / (uRadius * uRadius));
    vec2  dir  = dist > 0.001 ? d / dist : vec2(0.0);
    vec2 swirl = vec2(-dir.y, dir.x);
    vec2 disp  = (dir * 0.85 + swirl * 0.35) * uRadius * 0.55 * uStrength * fall * uActive;

    vec2 q = p - disp;
    q.y += uOffset;

    float minor = gridDot(q, uCell, 1.5);
    float major = gridDot(q, uCell * 4.0, 3.0);

    float aMinor = uInkA * minor;
    float aMajor = uMajA * major;
    float a = max(aMinor, aMajor);

    vec3 col = uInk;

    gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
  }
`

const VERT = /* glsl */ `
  void main() { gl_Position = vec4(position, 1.0); }
`

function hexToVec3(hex: string): THREE.Vector3 {
  const h = String(hex).replace('#', '')
  const x = h.length === 3 ? h.replace(/./g, (c) => c + c) : h.padEnd(6, '0')
  const n = parseInt(x.slice(0, 6), 16) || 0
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255)
}

export interface AcidEngine {
  setPrimary(hex: string): void
  setMode(m: 'light' | 'dark'): void
  setProgress(p: number): void
  setParams(next: Partial<{ lines: number; strength: number; radius: number }>): void
}

export function createAcid(canvas: HTMLCanvasElement): AcidEngine {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false })
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

  const uniforms = {
    uRes:      { value: new THREE.Vector2(1, 1) },
    uMouse:    { value: new THREE.Vector2(-9999, -9999) },
    uActive:   { value: 0 },
    uCell:     { value: 22 },
    uRadius:   { value: 220 },
    uStrength: { value: 1 },
    uOffset:   { value: 0 },
    uInk:      { value: hexToVec3('#121519') },
    uPrimary:  { value: hexToVec3('#6a6692') },
    uInkA:     { value: 0.10 },
    uMajA:     { value: 0.17 },
  }

  const quad = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true })
  )
  scene.add(quad)

  let mode: 'light' | 'dark' = 'dark'
  let progress = 0
  let params = { lines: 1, strength: 1, radius: 1 }
  let running = false
  let dpr = 1

  const target = { x: -9999, y: -9999 }
  let inField = false

  function applyMode() {
    if (mode === 'light') {
      uniforms.uInk.value = hexToVec3('#121519')
      uniforms.uInkA.value = 0.20
      uniforms.uMajA.value = 0.34
    } else {
      uniforms.uInk.value = hexToVec3('#e8ece6')
      uniforms.uInkA.value = 0.17
      uniforms.uMajA.value = 0.30
    }
  }

  function applyParams() {
    uniforms.uCell.value = (22 / Math.max(0.2, params.lines)) * dpr
    uniforms.uRadius.value = 220 * params.radius * dpr
    uniforms.uStrength.value = params.strength
  }

  function render() { renderer.render(scene, camera) }

  function frame() {
    if (!running) return
    const m = uniforms.uMouse.value
    const k = 0.085
    if (target.x > -9000) {
      if (m.x < -9000) m.set(target.x, target.y)
      m.x += (target.x - m.x) * k
      m.y += (target.y - m.y) * k
    }
    const a = uniforms.uActive.value
    uniforms.uActive.value += ((inField ? 1 : 0) - a) * 0.06
    uniforms.uOffset.value += (progress * uniforms.uCell.value * 1.5 - uniforms.uOffset.value) * 0.1
    render()
    requestAnimationFrame(frame)
  }

  function renderStill() {
    if (target.x > -9000) uniforms.uMouse.value.set(target.x, target.y)
    uniforms.uActive.value = inField ? 1 : 0
    uniforms.uOffset.value = progress * uniforms.uCell.value * 1.5
    render()
  }

  let lastW = 0, lastH = 0

  function resize(force = false) {
    /* Le canvas est fixed inset:0 : sa boîte est le viewport, scrollbar exclue.
       window.innerWidth l'inclurait et décalerait la grille. */
    const w = canvas.clientWidth || window.innerWidth
    const h = canvas.clientHeight || window.innerHeight
    if (!w || !h) return

    /* Sur mobile, le repli de la barre d'URL émet un resize à chaque scroll.
       Redimensionner le renderer à ce rythme coûte cher et fait sauter la grille :
       on ne réagit qu'aux changements de largeur ou aux vraies rotations. */
    if (!force && coarse && w === lastW && Math.abs(h - lastH) < lastH * 0.2) return
    lastW = w; lastH = h

    /* 2 sur mobile = 4x les fragments d'un écran déjà dense pour un gain nul
       sur une grille de points. */
    dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2)
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
    uniforms.uRes.value.set(w * dpr, h * dpr)
    applyParams()
    if (reduce || !running) renderStill()
  }

  let resizeRaf = 0
  window.addEventListener('resize', () => {
    if (resizeRaf) return
    resizeRaf = requestAnimationFrame(() => { resizeRaf = 0; resize() })
  })
  window.addEventListener('orientationchange', () => setTimeout(() => resize(true), 120))

  /* Au doigt il n'y a pas de survol : la lentille resterait collée au dernier
     point touché. On la réserve aux pointeurs fins. */
  if (!coarse) {
    window.addEventListener('pointermove', (e) => {
      target.x = e.clientX * dpr
      target.y = (canvas.clientHeight - e.clientY) * dpr
      inField = true
      if (reduce) renderStill()
    }, { passive: true })
    document.addEventListener('mouseleave', () => { inField = false; if (reduce) renderStill() })
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) running = false
    else if (!reduce && !running) { running = true; requestAnimationFrame(frame) }
  })

  applyMode()
  resize(true)
  if (!reduce) { running = true; requestAnimationFrame(frame) }
  else renderStill()

  return {
    setPrimary(hex) { uniforms.uPrimary.value = hexToVec3(hex); if (reduce) renderStill() },
    setMode(m) { mode = m; applyMode(); if (reduce) renderStill() },
    setProgress(p) { progress = p; if (reduce) renderStill() },
    setParams(next) { Object.assign(params, next); applyParams(); if (reduce) renderStill() },
  }
}
