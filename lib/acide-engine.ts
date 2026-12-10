import * as THREE from 'three'

const FRAG = /* glsl */ `
  precision highp float;

  uniform vec2  uRes;
  uniform vec2  uMouse;
  uniform float uActive;
  uniform float uCell;
  uniform float uRadius;
  uniform float uStrength;
  uniform vec2  uOrigin;
  uniform vec3  uInk;
  uniform vec3  uPrimary;
  uniform float uInkA;
  uniform float uMajA;

  vec2 cellOffset(vec2 coord, float spacing) {
    return abs(fract(coord / spacing - 0.5) - 0.5) * spacing;
  }

  void main() {
    vec2 p = gl_FragCoord.xy;

    vec2  d    = p - uMouse;
    float dist = length(d);
    float fall = exp(-(dist * dist) / (uRadius * uRadius));
    vec2  dir  = dist > 0.001 ? d / dist : vec2(0.0);
    vec2 swirl = vec2(-dir.y, dir.x);
    vec2 disp  = (dir * 0.85 + swirl * 0.35) * uRadius * 0.55 * uStrength * fall * uActive;

    vec2 q = p - disp - uOrigin;

    float w = max(max(fwidth(q.x), fwidth(q.y)), 1.0);

    vec2  gm = cellOffset(q, uCell);
    float dot = 1.0 - smoothstep(1.5, 1.5 + w, length(gm));

    vec2  gM = cellOffset(q, uCell * 4.0);
    float a  = dot * (max(gM.x, gM.y) < uCell * 0.5 ? uMajA : uInkA);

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
    uOrigin:   { value: new THREE.Vector2(0, 0) },
    uInk:      { value: hexToVec3('#121519') },
    uPrimary:  { value: hexToVec3('#6a6692') },
    uInkA:     { value: 0.045 },
    uMajA:     { value: 0.1 },
  }

  const quad = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true })
  )
  scene.add(quad)

  let mode: 'light' | 'dark' = 'dark'
  let params = { lines: 1, strength: 1, radius: 1 }
  let running = false
  let dpr = 1

  const target = { x: -9999, y: -9999 }
  let inField = false

  function applyMode() {
    if (mode === 'light') {
      uniforms.uInk.value = hexToVec3('#121519')
      uniforms.uInkA.value = 0.045
      uniforms.uMajA.value = 0.1
    } else {
      uniforms.uInk.value = hexToVec3('#e8ece6')
      uniforms.uInkA.value = 0.04
      uniforms.uMajA.value = 0.09
    }
  }

  function applyParams() {
    /* Pas en pixels physiques entiers et points centrés sur un pixel (.5) :
       chaque point tombe sur la même trame et garde la même forme. */
    uniforms.uCell.value = Math.round((22 / Math.max(0.2, params.lines)) * dpr)
    const res = uniforms.uRes.value
    uniforms.uOrigin.value.set(Math.floor(res.x / 2) + 0.5, Math.floor(res.y / 2) + 0.5)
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
    render()
    requestAnimationFrame(frame)
  }

  function renderStill() {
    if (target.x > -9000) uniforms.uMouse.value.set(target.x, target.y)
    uniforms.uActive.value = inField ? 1 : 0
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
    uniforms.uRes.value.set(canvas.width, canvas.height)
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
    setParams(next) { Object.assign(params, next); applyParams(); if (reduce) renderStill() },
  }
}
