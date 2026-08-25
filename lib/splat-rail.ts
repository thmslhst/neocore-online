import * as THREE from 'three'
import { SparkRenderer, SplatMesh, PackedSplats, dyno } from '@sparkjsdev/spark'

const SPLAT_URL = '/uploads/splat_web_final.sog'

const DENSITY = 0.6
/* Le scan est de loin le poste le plus lourd de la page. Sur mobile on décime
   davantage : moins de splats à trier et à rastériser par frame. */
const DENSITY_MOBILE = 0.3
const DISTORT_STRENGTH = 0.6
const DISTORT_RADIUS = 1.0

const NORM = 10
const RAIL = {
  cam: [
    [0.0, 2.0, 11.0],
    [6.5, 2.4, 6.5],
    [9.5, 4.2, -1.5],
    [3.0, 1.5, -8.5],
    [-5.5, 5.2, 9.5],
  ],
  look: [
    [0, 0.4, 0],
    [0, 0.6, 0],
    [-0.5, 0.8, 0],
    [0, 0.5, 0],
    [0, 0.2, 0],
  ],
  opacity: [1.0, 0.9, 0.9, 0.9, 0.95], // per-section opacity
  fov: 50,
}

function buildCurves() {
  const v = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2])
  return {
    cam: new THREE.CatmullRomCurve3(RAIL.cam.map(v), false, 'centripetal', 0.5),
    look: new THREE.CatmullRomCurve3(RAIL.look.map(v), false, 'centripetal', 0.5),
  }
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
  /* Sans lentille (tactile), aucun uniform ne change hors mouvement caméra :
     on rend la main à Spark, qui saute alors generate() quand la caméra dort. */
  spark.autoUpdate = coarse
  scene.add(spark as unknown as THREE.Object3D)

  const rig = new THREE.Group()
  scene.add(rig)

  /* ---------- lentille de distorsion du scan ---------- */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Gsplat = { type: 'Gsplat' } as any
  const lensU = {
    origin:   dyno.dynoVec3(new THREE.Vector3()),
    dir:      dyno.dynoVec3(new THREE.Vector3(0, 0, -1)),
    amt:      dyno.dynoFloat(0),
    strength: dyno.dynoFloat(DISTORT_STRENGTH),
    radius:   dyno.dynoFloat(2.6),
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const splatLens = dyno.dynoBlock({ gsplat: Gsplat }, { gsplat: Gsplat }, ({ gsplat }: any) => {
    const center = dyno.splitGsplat(gsplat).outputs.center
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
    const out   = dyno.combineGsplat({ gsplat, center: dyno.add(center, dyno.mul(blend, mag)) })
    return { gsplat: out }
  })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function applyLens(mesh: any) {
    if (coarse) return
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

  function readScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight
    target = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0
  }
  window.addEventListener('scroll', readScroll, { passive: true })
  readScroll()

  let mouseNDC: THREE.Vector2 | null = null
  let lensTarget = 0, lensAmt = 0
  const _mray = new THREE.Vector3()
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
    const fade = now == null ? 1 : Math.min(1, (now - readyAt) / 1100)
    canvas.style.opacity = (fade * lerpKeys(RAIL.opacity, t)).toFixed(3)
  }

  function frame(now: number) {
    requestAnimationFrame(frame)
    if (paused) return

    /* Le splat n'appartient qu'à l'accueil : SplatCanvas bascule l'attribut à
       chaque changement de route. On le relit ici plutôt que d'écouter un
       événement — l'init est asynchrone et manquerait les bascules émises
       pendant le chargement du .sog. */
    const active = canvas.dataset.active !== 'off'
    if (!active) { wasActive = false; return }
    /* masqué, le canvas a une taille nulle : les resize reçus entre-temps ont
       été ignorés, il faut donc remesurer en revenant sur l'accueil */
    if (!wasActive) { wasActive = true; resize(true) }

    const t = lockT != null ? lockT : target
    if (cur < 0) cur = t

    cur += (t - cur) * (reduce ? 1 : 0.065)
    applyView(cur, now)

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
    }
    renderer.render(scene, camera)
  }
  requestAnimationFrame(frame)

  window.__rail = {
    RAIL, rig, camera, lens: lensU,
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
