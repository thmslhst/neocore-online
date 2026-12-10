import * as THREE from 'three'
import { SparkRenderer, SplatMesh, PackedSplats, dyno } from '@sparkjsdev/spark'

const SPLAT_URL = '/uploads/splat_web_final.sog'

const DENSITY = 0.6
/* Le scan est de loin le poste le plus lourd de la page. Sur mobile on décime
   davantage : moins de splats à trier et à rastériser par frame. */
const DENSITY_MOBILE = 0.3
const DISTORT_STRENGTH = 0.6
const DISTORT_RADIUS = 1.0
/* Rayon de l'éparpillement, en unités monde (le site fait ~7 de large), et
   durée de la condensation à l'arrivée sur la page. */
const SCATTER_RADIUS = 4.5
const INTRO_MS = 2600

const NORM = 10

/* at : l'id de l'élément qui porte la clé. La clé est atteinte quand il est
   centré dans la fenêtre — ou quand son haut (start) / son bas (end) touche le
   bord, pour une section épinglée dont la caméra bouge pendant l'épinglage.
   Une station de chapitre narratif ne bouge pas verticalement : elle donne
   elle-même sa position de scroll dans data-pin-y (NarrativeTrack).
   scatter : 0 le scan est entier, 1 il est éparpillé en points.
   frame : où tombe le sujet dans le cadre, -1 bord gauche … 1 bord droit —
   décale la fenêtre de vue sans tourner la caméra, pour dégager le texte.
   mark : le point du scan que le texte de la clé désigne — un trait le relie à
   l'index de la station (StationLinks). */
type Key = {
  at: string
  anchor?: 'start' | 'end'
  cam: number[]
  look: number[]
  opacity: number
  scatter?: number
  frame?: number
  mark?: number[]
}

/* sous cette largeur le texte occupe toute la ligne : le sujet reste centré */
const FRAME_MIN_WIDTH = 860

/* Repères du scan, en coordonnées monde : les deux chevalements se dressent
   vers (-1, 3.2, -1.1) et (1.5, 3.2, -1.4), le sol est à y ≈ 2, le site tient
   dans x -3…3.6, z -3.9…3.1. */
const RAIL: { keys: Key[]; fov: number } = {
  keys: [
    { at: 'hero',     cam: [0, 3.4, 13],      look: [0.2, 2.5, 0],     opacity: 1 },
    { at: 'manifeste', anchor: 'start', cam: [-4.6, 3.1, 7.6], look: [0, 2.6, -0.4],    opacity: 0.92, frame: 0.35 },
    { at: 'manifeste-1', cam: [-4.4, 2.6, 4.6], look: [0.4, 3, -1.2],    opacity: 0.92, frame: 0.35, mark: [1.5, 3.3, -1.4] },
    { at: 'manifeste-2', cam: [-4.2, 3.4, 5.2], look: [-0.4, 2.8, -0.8], opacity: 0.92, frame: 0.35, mark: [0.2, 2.4, 0.4] },
    { at: 'adn-1',    cam: [-3, 3.6, 2.5],    look: [-1, 3, -1.1],     opacity: 0.9, frame: 0.35, mark: [-0.9, 3.2, -1.2] },
    { at: 'adn-2',    cam: [-2.4, 2.3, 2.4],  look: [-1, 2.8, -1.1],   opacity: 0.9, frame: 0.35, mark: [-1, 2.85, -1.1] },
    { at: 'adn-3',    cam: [3.6, 3.7, 2.3],   look: [1.5, 3, -1.4],    opacity: 0.9, frame: 0.35, mark: [1.45, 3.15, -1.45] },
    { at: 'adn-4',    cam: [2, 2.7, -6],      look: [0.4, 2.2, -1.6],  opacity: 0.9, frame: 0.35, mark: [0.4, 2.3, -1.6] },
    { at: 'adn-5',    cam: [-0.6, 6.2, 3.2],  look: [0.2, 2, -0.5],    opacity: 0.9, frame: 0.35, mark: [0.2, 2.1, -0.5] },
    { at: 'adn-6',    cam: [-5.5, 3.4, 1],    look: [0, 2.4, 0],       opacity: 0.9, frame: 0.35, mark: [0, 2.5, 0] },
    { at: 'archive', anchor: 'start', cam: [-5.2, 2.9, 5.2], look: [-2, 2.5, 0], opacity: 0.9 },
    { at: 'archive', anchor: 'end',   cam: [5.2, 2.9, 5.2],  look: [2, 2.5, 0],  opacity: 0.9 },
    { at: 'events',   cam: [0.2, 12, 1.2],    look: [0.2, 2, -0.3],    opacity: 0.9 },
    { at: 'contact',  cam: [-4.5, 6, 10],     look: [0, 2.2, 0],       opacity: 0.95, scatter: 0.85 },
  ],
  fov: 50,
}

function buildCurves() {
  const v = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2])
  return {
    cam: new THREE.CatmullRomCurve3(RAIL.keys.map((k) => v(k.cam)), false, 'centripetal', 0.5),
    look: new THREE.CatmullRomCurve3(RAIL.keys.map((k) => v(k.look)), false, 'centripetal', 0.5),
  }
}

/* La position de scroll où l'élément est lu : celle que sa piste a posée, ou
   celle où il est centré (son haut / son bas au bord pour start / end). */
function scrollAt(el: HTMLElement, anchor?: 'start' | 'end'): number {
  if (!anchor && el.dataset.pinY) return Number(el.dataset.pinY)
  const vh = window.innerHeight
  const r = el.getBoundingClientRect()
  const top = r.top + window.scrollY
  return anchor === 'start' ? top
    : anchor === 'end' ? top + r.height - vh
    : top + Math.min(r.height, vh) / 2 - vh / 2
}

/* Position de scroll de chaque clé, bornée à la plage scrollable : la première
   et la dernière section ne peuvent pas être tout à fait centrées. Un élément
   absent (un pilier de moins dans le Studio) garde l'ancre de la clé
   précédente — la caméra saute sa clé au lieu de reculer. */
function measureAnchors(): number[] {
  const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  let prev = 0
  return RAIL.keys.map(({ at, anchor }) => {
    const el = document.getElementById(at)
    if (!el) return prev
    prev = Math.max(prev, Math.min(Math.max(scrollAt(el, anchor), 0), max))
    return prev
  })
}

/* scrollY → position sur la courbe, 0…1, chaque clé tombant sur son ancre. */
function railAt(y: number, anchors: number[]): number {
  const n = anchors.length - 1
  if (n < 1 || y <= anchors[0]) return 0
  for (let i = 0; i < n; i++) {
    if (y < anchors[i + 1]) {
      const span = anchors[i + 1] - anchors[i]
      return (i + (span > 0 ? (y - anchors[i]) / span : 1)) / n
    }
  }
  return 1
}

const SVG_NS = 'http://www.w3.org/2000/svg'
/* centre du site, pivot de la lecture « Rotation » */
const SITE_CENTER = [0.2, 2.4, -0.3]

/* Le trait qui relie l'index d'une station au point qu'elle désigne. Dessiné
   dans un SVG fixe qui porte lui-même son mix-blend-mode : feuille du contexte
   racine, il se compose contre le scan comme le texte. Le rail le redessine à
   chaque frame, la caméra glissant encore après l'arrêt du scroll. */
function createStationLinks() {
  const _v = new THREE.Vector3()
  let svg: SVGSVGElement | null = null
  let links: { key: Key; g: SVGGElement; path: SVGPolylineElement; cross: SVGPathElement; ring: SVGCircleElement; label: SVGTextElement }[] = []
  const wide = window.matchMedia('(min-width: 860px)')

  function build(root: SVGSVGElement) {
    svg = root
    root.replaceChildren()
    links = RAIL.keys.filter((k) => k.mark).map((key) => {
      const g = document.createElementNS(SVG_NS, 'g')
      const path = document.createElementNS(SVG_NS, 'polyline')
      const cross = document.createElementNS(SVG_NS, 'path')
      const ring = document.createElementNS(SVG_NS, 'circle')
      const label = document.createElementNS(SVG_NS, 'text')
      ring.setAttribute('r', '6')
      const [x, y, z] = key.mark!
      label.textContent = `X ${x.toFixed(2)} · Y ${y.toFixed(2)} · Z ${z.toFixed(2)}`
      g.append(path, cross, ring, label)
      g.style.display = 'none'
      root.append(g)
      return { key, g, path, cross, ring, label }
    })
  }

  return function draw(camera: THREE.Camera, active: boolean) {
    const root = document.getElementById('station-links') as SVGSVGElement | null
    if (!root) { svg = null; return }
    if (root !== svg) build(root)
    const on = active && wide.matches
    const vw = window.innerWidth, vh = window.innerHeight
    for (const l of links) {
      const el = on ? document.getElementById(l.key.at) : null
      const idx = el?.querySelector('.p-idx')
      if (!el || !idx) { l.g.style.display = 'none'; continue }
      /* le trait n'existe que tant que la station est lue */
      const focus = 1 - Math.min(1, Math.abs(window.scrollY - scrollAt(el)) / (vh * 0.4))
      _v.set(l.key.mark![0], l.key.mark![1], l.key.mark![2]).project(camera)
      if (focus <= 0 || _v.z > 1) { l.g.style.display = 'none'; continue }
      const mx = ((_v.x + 1) / 2) * vw
      const my = ((1 - _v.y) / 2) * vh
      const ir = idx.getBoundingClientRect()
      const right = mx > ir.left + ir.width / 2
      const sx = right ? ir.right + 10 : ir.left - 10
      const sy = ir.top + ir.height / 2
      const ex = sx + (right ? 1 : -1) * Math.min(72, Math.abs(mx - sx) * 0.4)
      l.path.setAttribute('points', `${sx},${sy} ${ex},${sy} ${mx},${my}`)
      l.cross.setAttribute('d', `M${mx - 11},${my}H${mx + 11}M${mx},${my - 11}V${my + 11}`)
      l.ring.setAttribute('cx', String(mx))
      l.ring.setAttribute('cy', String(my))
      l.label.setAttribute('x', String(mx + (right ? 16 : -16)))
      l.label.setAttribute('y', String(my - 14))
      l.label.setAttribute('text-anchor', right ? 'start' : 'end')
      l.g.style.display = ''
      l.g.setAttribute('stroke-opacity', focus.toFixed(3))
      l.g.setAttribute('fill-opacity', focus.toFixed(3))
    }
  }
}

/* Lecture « Rotation » des indicateurs de bord : l'azimut réel de la caméra
   autour du site, et non plus une fraction du scroll. EdgeIndicators cède la
   main tant que le scan est actif. */
function readRotation(camera: THREE.Camera): string {
  const a = Math.atan2(camera.position.x - SITE_CENTER[0], camera.position.z - SITE_CENTER[2])
  return String(Math.round(((a * 180) / Math.PI + 360) % 360)).padStart(3, '0')
}

function lerpKeys(keys: number[], t: number): number {
  const n = keys.length - 1
  const x = Math.min(Math.max(t, 0), 1) * n
  const i = Math.min(Math.floor(x), n - 1)
  const f = x - i
  return keys[i] + (keys[i + 1] - keys[i]) * f
}

export async function initSplatRail(canvas: HTMLCanvasElement): Promise<void> {
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false
  const small = Math.min(window.innerWidth, window.innerHeight) < 820
  const mobile = coarse && small

  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
      /* Conserver le backbuffer empêche le pilote de le recycler : coût mémoire
         réel sur mobile. Seul le hook de debug window.__rail en a besoin. */
      preserveDrawingBuffer: !mobile,
    })
  } catch {
    canvas.remove()
    return
  }
  renderer.setClearColor(0x000000, 0)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.25))

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(RAIL.fov, 1, 0.05, 400)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const spark = new SparkRenderer({ renderer } as any)
  // Disable Spark's auto-update so we control when generate() runs.
  // With autoUpdate=true, Spark skips generate() when the camera hasn't moved,
  // which means worldModifier uniforms (lens distortion) would never apply on a
  // static camera. We call spark.update() manually every frame instead.
  /* Sans lentille (tactile), seul l'éparpillement change hors mouvement caméra
     — la boucle force alors update() elle-même. Le reste du temps on rend la
     main à Spark, qui saute generate() quand la caméra dort. */
  spark.autoUpdate = coarse
  scene.add(spark as unknown as THREE.Object3D)

  const rig = new THREE.Group()
  scene.add(rig)

  /* ---------- lentille de distorsion et éparpillement du scan ----------
     Un seul bloc : la lentille suit le curseur, l'éparpillement disperse chaque
     splat sur sa propre direction et le réduit à un point — le scan se condense
     depuis la grille à l'arrivée, et s'y dissout à la fin de la page. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Gsplat = { type: 'Gsplat' } as any
  const lensU = {
    origin:   dyno.dynoVec3(new THREE.Vector3()),
    dir:      dyno.dynoVec3(new THREE.Vector3(0, 0, -1)),
    amt:      dyno.dynoFloat(0),
    strength: dyno.dynoFloat(DISTORT_STRENGTH),
    radius:   dyno.dynoFloat(2.6),
  }
  const scatterU = dyno.dynoFloat(0)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const splatLens = dyno.dynoBlock({ gsplat: Gsplat }, { gsplat: Gsplat }, ({ gsplat }: any) => {
    const { center, index, scales, opacity } = dyno.splitGsplat(gsplat).outputs
    const v    = dyno.sub(center, lensU.origin)
    const t    = dyno.dot(v, lensU.dir)
    const proj = dyno.add(lensU.origin, dyno.mul(lensU.dir, t))
    const rad  = dyno.sub(center, proj)
    const dist = dyno.length(rad)
    const R    = lensU.radius
    const fall = dyno.exp(dyno.neg(dyno.div(dyno.sqr(dist),
                  dyno.add(dyno.sqr(R), dyno.dynoConst('float', 1e-4)))))
    const n     = dyno.div(rad, dyno.max(dist, dyno.dynoConst('float', 1e-3)))
    const swirl = dyno.cross(lensU.dir, n)
    const blend = dyno.add(dyno.mul(n, dyno.dynoConst('float', 0.85)),
                           dyno.mul(swirl, dyno.dynoConst('float', 0.35)))
    const mag   = dyno.mul(dyno.mul(R, lensU.strength), dyno.mul(fall, lensU.amt))
    const lensed = dyno.add(center, dyno.mul(blend, mag))

    /* chaque splat part à son tour : un seuil aléatoire étale le mouvement */
    const one   = dyno.dynoConst('float', 1)
    const local = dyno.clamp(
      dyno.sub(dyno.mul(scatterU, dyno.dynoConst('float', 1.5)), dyno.mul(dyno.hashFloat(index), dyno.dynoConst('float', 0.5))),
      dyno.dynoConst('float', 0), one)
    const dir   = dyno.sub(dyno.mul(dyno.hashVec3(index), dyno.dynoConst('float', 2)), one)
    const out   = dyno.combineGsplat({
      gsplat,
      center: dyno.add(lensed, dyno.mul(dir, dyno.mul(local, dyno.dynoConst('float', SCATTER_RADIUS)))),
      scales: dyno.mul(scales, dyno.mix(one, dyno.dynoConst('float', 0.32), local)),
      opacity: dyno.mul(opacity, dyno.mix(one, dyno.dynoConst('float', 0.65), local)),
    })
    return { gsplat: out }
  })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function applyLens(mesh: any) {
    try { mesh.worldModifiers = [splatLens]; mesh.updateGenerator() }
    catch (e) { console.warn('splat lens non appliquée:', e) }
  }

  let paused = document.hidden
  document.addEventListener('visibilitychange', () => { paused = document.hidden })
  let wasActive = false

  let lastW = 0, lastH = 0
  function resize(force = false) {
    const w = canvas.clientWidth || window.innerWidth
    const h = canvas.clientHeight || window.innerHeight
    if (!w || !h) return
    /* Même garde que la grille : le repli de la barre d'URL mobile émet un
       resize par frame de scroll, et redimensionner le rail à ce rythme
       fait tressauter le cadrage du scan. */
    if (!force && coarse && w === lastW && Math.abs(h - lastH) < lastH * 0.2) return
    lastW = w; lastH = h
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const fullSplat = new SplatMesh({ url: SPLAT_URL } as any)
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (fullSplat as any).initialized
  } catch (e) {
    console.error('splat load failed:', e)
    canvas.remove()
    return
  }

  rig.quaternion.set(1, 0, 0, 0)
  let negCenter = new THREE.Vector3()
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const box = (fullSplat as any).getBoundingBox() as THREE.Box3
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())
    const maxDim = Math.max(size.x, size.y, size.z) || 1
    rig.scale.setScalar(NORM / maxDim)
    negCenter = center.multiplyScalar(-1)
  } catch { /* non-critical */ }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let mounted: any = null
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function mount(mesh: any) {
    if (mounted) { rig.remove(mounted); if (mounted !== fullSplat && mounted.dispose) mounted.dispose() }
    mounted = mesh
    mesh.position.copy(negCenter)
    rig.add(mesh)
    applyLens(mesh)
  }

  function buildLite(density: number) {
    const packed = new PackedSplats()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(fullSplat as any).packedSplats.forEachSplat(
      (index: number, center: THREE.Vector3, scales: THREE.Vector3, quaternion: THREE.Quaternion, opacity: number, color: THREE.Color) => {
        if ((((index * 2654435761) >>> 0) / 4294967296) < density) {
          packed.pushSplat(center, scales, quaternion, opacity, color)
        }
      }
    )
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return new SplatMesh({ packedSplats: packed } as any)
  }

  const d = Math.min(Math.max(mobile ? DENSITY_MOBILE : DENSITY, 0.1), 1)
  mount(d >= 0.98 ? fullSplat : buildLite(d))

  resize(true)
  let resizeRaf = 0
  window.addEventListener('resize', () => {
    if (resizeRaf) return
    resizeRaf = requestAnimationFrame(() => { resizeRaf = 0; resize() })
  })
  window.addEventListener('orientationchange', () => setTimeout(() => resize(true), 120))

  let curves = buildCurves()
  let target = 0
  let cur = -1
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

  let anchors: number[] = []
  function readScroll() {
    target = railAt(window.scrollY, anchors)
  }
  function remeasure() {
    anchors = measureAnchors()
    readScroll()
  }
  window.addEventListener('scroll', readScroll, { passive: true })
  window.addEventListener('resize', remeasure)
  /* La hauteur des sections bouge sans resize : polices, images, et la
     longueur d'épinglage de l'archive, calculée après coup. */
  new ResizeObserver(remeasure).observe(document.body)
  remeasure()

  let mouseNDC: THREE.Vector2 | null = null
  let lensTarget = 0, lensAmt = 0
  const _mray = new THREE.Vector3()
  const drawLinks = createStationLinks()
  let rotation = ''
  /* Au tactile la lentille resterait figée au dernier appui — et son dyno force
     spark.update() à régénérer les splats à chaque frame. On la coupe. */
  if (!coarse) {
    window.addEventListener('pointermove', (e) => {
      if (!mouseNDC) mouseNDC = new THREE.Vector2()
      mouseNDC.set(
        (e.clientX / canvas.clientWidth) * 2 - 1,
        -(e.clientY / canvas.clientHeight) * 2 + 1
      )
      lensTarget = 1
    }, { passive: true })
    document.addEventListener('mouseleave', () => { lensTarget = 0 })
  }

  const dbg = new URLSearchParams(location.search).get('railp')
  let lockT: number | null = dbg != null ? parseFloat(dbg) || 0 : null

  const readyAt = performance.now()
  const camPos = new THREE.Vector3()
  const lookPos = new THREE.Vector3()

  function applyView(t: number, now: number | null) {
    curves.cam.getPoint(t, camPos)
    curves.look.getPoint(t, lookPos)
    camera.position.copy(camPos)
    camera.lookAt(lookPos)
    const w = canvas.clientWidth, h = canvas.clientHeight
    const frame = w >= FRAME_MIN_WIDTH ? lerpKeys(RAIL.keys.map((k) => k.frame ?? 0), t) : 0
    if (frame && w && h) camera.setViewOffset(w, h, (-frame * w) / 2, 0, w, h)
    else if (camera.view) camera.clearViewOffset()
    const fade = now == null ? 1 : Math.min(1, (now - readyAt) / 1100)
    canvas.style.opacity = (fade * lerpKeys(RAIL.keys.map((k) => k.opacity), t)).toFixed(3)
  }

  function frame(now: number) {
    requestAnimationFrame(frame)
    if (paused) return

    /* Le splat n'appartient qu'à l'accueil : SplatCanvas bascule l'attribut à
       chaque changement de route. On le relit ici plutôt que d'écouter un
       événement — l'init est asynchrone et manquerait les bascules émises
       pendant le chargement du .sog. */
    const active = canvas.dataset.active !== 'off'
    if (!active) {
      if (wasActive) drawLinks(camera, false)
      wasActive = false
      return
    }
    /* masqué, le canvas a une taille nulle : les resize reçus entre-temps ont
       été ignorés, il faut donc remesurer en revenant sur l'accueil */
    if (!wasActive) { wasActive = true; rotation = ''; resize(true); remeasure() }

    const t = lockT != null ? lockT : target
    if (cur < 0) cur = t

    cur += (t - cur) * (reduce ? 1 : 0.065)
    applyView(cur, now)

    const intro = reduce ? 0 : 1 - Math.min(1, Math.max(0, (now - readyAt) / INTRO_MS))
    const scatter = Math.max(lerpKeys(RAIL.keys.map((k) => k.scatter ?? 0), cur), intro * intro * (3 - 2 * intro))
    /* au tactile Spark ne régénère que si la caméra bouge : l'éparpillement
       doit forcer la mise à jour quand il change seul */
    const scatterMoved = Math.abs(scatter - scatterU.value) > 1e-4
    scatterU.value = scatter

    if (!coarse) {
      lensAmt += (lensTarget - lensAmt) * (reduce ? 1 : 0.08)
      lensU.strength.value = DISTORT_STRENGTH
      lensU.radius.value = 1.6 + DISTORT_RADIUS * 1.3
      lensU.amt.value = lensAmt
      if (mouseNDC) {
        camera.updateMatrixWorld()
        _mray.set(mouseNDC.x, mouseNDC.y, 0.5).unproject(camera)
        lensU.origin.value.copy(camera.position)
        lensU.dir.value.copy(_mray.sub(camera.position).normalize())
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ;(spark as any).update({ scene, camera })
    } else if (scatterMoved) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ;(spark as any).update({ scene, camera })
    }
    renderer.render(scene, camera)

    camera.updateMatrixWorld()
    drawLinks(camera, true)
    const rot = readRotation(camera)
    if (rot !== rotation) {
      rotation = rot
      const out = document.getElementById('ei-rot')
      if (out) out.textContent = rot
    }
  }
  requestAnimationFrame(frame)

  window.__rail = {
    RAIL, rig, camera, lens: lensU, scatter: scatterU,
    rebuild() { curves = buildCurves() },
    set(patch: Partial<typeof RAIL>) { Object.assign(RAIL, patch); curves = buildCurves() },
    lock(v: number) { lockT = v },
    renderAt(t: number) { cur = t; applyView(t, null); renderer.render(scene, camera) },
  }
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    __rail: Record<string, any>
  }
}
