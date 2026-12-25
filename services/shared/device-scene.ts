import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/**
 * A phone and a second device in a dark studio, showing pictures of the real demo screens.
 * The devices are built here in code. Nothing is downloaded except the screens.
 */
export type Shot = {
  /** The screen of the person who needs care. Always a phone. */
  a: string
  /** The screen of the other person. */
  b: string
  bPhone: boolean
  /** Whose screen is in front. */
  front: 'a' | 'b'
}
export type DeviceScene = {
  play: (on: boolean) => void
  show: (n: number) => void
  /** -1 to 1 in both directions, from the pointer or the scroll position. */
  turn: (x: number, y: number) => void
  /** Draws one finished frame, for still pictures. */
  settle: () => void
  stop: () => void
}

const PHONE = { w: 1.5, h: 3.35 }
const LAPTOP = { w: 4.7, h: 2.875 }

function rounded(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  const [x, y] = [-w / 2, -h / 2]
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x + w, y + h - r)
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  s.lineTo(x + r, y + h)
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(x, y + r)
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}
/** A flat rounded face whose picture fills it exactly. */
function panel(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(rounded(w, h, r), 14)
  const at = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / w + 0.5, at.getY(i) / h + 0.5)
  return g
}
function slab(w: number, h: number, d: number, r: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(rounded(w - bevel * 2, h - bevel * 2, r - bevel), { depth: d - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 20 })
  g.translate(0, 0, -(d - bevel * 2) / 2)
  return g
}

/** A lit screen that fades from one picture to the next. */
function makeScreen(w: number, h: number, r: number) {
  const group = new THREE.Group()
  const face = panel(w, h, r)
  const [back, front] = [0, 1].map((i) => {
    const m = new THREE.Mesh(face, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, toneMapped: false, depthWrite: i === 0 }))
    m.position.z = i * 0.0015
    m.renderOrder = i + 1
    group.add(m)
    return m
  })
  let shown: THREE.Texture | null = null
  return {
    group,
    set(map: THREE.Texture, now: boolean) {
      if (map === shown) return
      back.material.map = shown ?? map
      back.material.opacity = shown ? 1 : 0
      back.material.needsUpdate = true
      front.material.map = map
      front.material.opacity = now ? 1 : 0
      front.material.needsUpdate = true
      shown = map
    },
    step(k: number) {
      if (shown) front.material.opacity += (1 - front.material.opacity) * k
    },
  }
}

export function startDevices(canvas: HTMLCanvasElement, shots: Shot[], options: { still?: boolean; force?: boolean; first?: number } = {}): DeviceScene | null {
  let renderer: THREE.WebGLRenderer
  try {
    const context = canvas.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: !options.force })
    if (!context) return null
    renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: true })
  } catch {
    return null
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const scene = new THREE.Scene()
  const studio = new THREE.PMREMGenerator(renderer)
  scene.environment = studio.fromScene(new RoomEnvironment(), 0.03).texture
  scene.environmentIntensity = 0.7
  const key = new THREE.DirectionalLight(0xffffff, 2.2)
  key.position.set(-3, 7, 6)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6 })
  key.shadow.radius = 9
  key.shadow.bias = -0.0006
  const rim = new THREE.DirectionalLight(0x58e6da, 3)
  rim.position.set(6, 3, -6)
  const warm = new THREE.DirectionalLight(0xffc27a, 1.4)
  warm.position.set(-7, 1, -4)
  scene.add(key, rim, warm)

  const titanium = new THREE.MeshPhysicalMaterial({ color: 0x8d9593, metalness: 1, roughness: 0.27, clearcoat: 0.35 })
  const aluminium = new THREE.MeshPhysicalMaterial({ color: 0xa9b2b0, metalness: 1, roughness: 0.34 })
  const black = new THREE.MeshPhysicalMaterial({ color: 0x050808, metalness: 0.2, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 })
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.055, roughness: 0.06, metalness: 0, clearcoat: 1, depthWrite: false })
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geometry, material)
    m.position.set(x, y, z)
    m.castShadow = material !== glass
    m.receiveShadow = true
    parent.add(m)
    return m
  }

  function phone() {
    const body = new THREE.Group()
    const [w, h, bezel, r] = [PHONE.w, PHONE.h, 0.05, 0.215]
    add(slab(w + bezel * 2 + 0.03, h + bezel * 2 + 0.03, 0.17, r + bezel, 0.035), titanium, body)
    add(panel(w + bezel * 2, h + bezel * 2, r + bezel), black, body, 0, 0, 0.0862)
    const screen = makeScreen(w, h, r)
    screen.group.position.z = 0.0885
    body.add(screen.group)
    add(panel(w + bezel * 2, h + bezel * 2, r + bezel), glass, body, 0, 0, 0.093).renderOrder = 5
    const side = w / 2 + bezel + 0.018
    add(new RoundedBoxGeometry(0.022, 0.42, 0.07, 3, 0.01), titanium, body, side, 0.62)
    add(new RoundedBoxGeometry(0.022, 0.24, 0.07, 3, 0.01), titanium, body, -side, 0.92)
    add(new RoundedBoxGeometry(0.022, 0.24, 0.07, 3, 0.01), titanium, body, -side, 0.58)
    return { body, screen, open: () => {} }
  }
  function laptop() {
    const body = new THREE.Group()
    const { w, h } = LAPTOP
    const wide = w + 0.16
    const deep = 3.05
    const foot = -h / 2 - 0.12
    const base = add(slab(wide, deep, 0.13, 0.16, 0.03), aluminium, body, 0, foot - 0.07, deep / 2)
    base.rotation.x = -Math.PI / 2
    // Keyboard and touchpad.
    const art = document.createElement('canvas')
    art.width = 1024
    art.height = 656
    const c = art.getContext('2d')!
    c.fillStyle = '#0b1010'
    c.beginPath()
    c.roundRect(72, 34, 880, 330, 18)
    c.fill()
    c.fillStyle = '#1d2626'
    for (let row = 0; row < 5; row++) for (let k = 0; k < 14; k++) {
      if (row === 4 && k > 3 && k < 9) continue
      c.beginPath()
      c.roundRect(84 + k * 62, 46 + row * 62, 54, 54, 8)
      c.fill()
    }
    c.beginPath()
    c.roundRect(84 + 4 * 62, 46 + 4 * 62, 5 * 62 - 8, 54, 8)
    c.fill()
    c.strokeStyle = 'rgba(0,0,0,.28)'
    c.lineWidth = 3
    c.beginPath()
    c.roundRect(332, 392, 360, 232, 16)
    c.stroke()
    const keys = new THREE.CanvasTexture(art)
    keys.colorSpace = THREE.SRGBColorSpace
    keys.anisotropy = 8
    const top = add(new THREE.PlaneGeometry(wide - 0.1, deep - 0.1), new THREE.MeshStandardMaterial({ map: keys, transparent: true, roughness: 0.55 }), body, 0, foot - 0.0035, deep / 2)
    top.rotation.x = -Math.PI / 2
    top.castShadow = false
    // The lid turns around its lower edge.
    const lid = new THREE.Group()
    lid.position.set(0, foot, 0)
    const inside = new THREE.Group()
    inside.position.y = h / 2 + 0.12
    lid.add(inside)
    body.add(lid)
    add(slab(wide, h + 0.2, 0.09, 0.15, 0.02), aluminium, inside, 0, 0, -0.03)
    add(panel(wide - 0.03, h + 0.17, 0.14), black, inside, 0, 0, 0.0162)
    const screen = makeScreen(w, h, 0.07)
    screen.group.position.z = 0.0185
    inside.add(screen.group)
    add(panel(wide - 0.03, h + 0.17, 0.14), glass, inside, 0, 0, 0.0235).renderOrder = 5
    return {
      body,
      screen,
      open: (k: number) => {
        lid.rotation.x = THREE.MathUtils.lerp(Math.PI / 2 - 0.03, -0.17, k)
      },
    }
  }

  // Only the devices that this story needs are built.
  const hasPhone = shots.some((s) => s.bPhone)
  const hasLaptop = shots.some((s) => !s.bPhone)
  type Device = ReturnType<typeof laptop> & { shown: number; x: number; y: number; z: number; ry: number }
  const make = (d: ReturnType<typeof laptop>, x: number): Device => {
    scene.add(d.body)
    return { ...d, shown: 0, x, y: 0, z: -2, ry: 0 }
  }
  const first = make(phone(), -1.6)
  const second = hasPhone ? make(phone(), 3) : null
  const third = hasLaptop ? make(laptop(), 3) : null

  // The floor only shows the shadows.
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.ShadowMaterial({ opacity: 0.42 }))
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -1.86
  floor.receiveShadow = true
  scene.add(floor)

  // A pulse of light that travels from the person who acted to the person who gets the news.
  const line = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3())
  const COUNT = 26
  const pulse = new THREE.InstancedMesh(new THREE.SphereGeometry(0.036, 14, 14), new THREE.MeshBasicMaterial({ color: 0xffc56b, transparent: true, toneMapped: false }), COUNT)
  pulse.frustumCulled = false
  scene.add(pulse)
  const spot = new THREE.Object3D()

  const camera = new THREE.PerspectiveCamera(27, 1, 0.1, 80)
  const loader = new THREE.TextureLoader()
  const maps = new Map<string, Promise<THREE.Texture>>()
  const sharpness = Math.min(16, renderer.capabilities.getMaxAnisotropy())
  const picture = (url: string) => {
    let map = maps.get(url)
    if (!map) {
      map = loader.loadAsync(url).then((t) => {
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = sharpness
        return t
      })
      maps.set(url, map)
    }
    return map
  }

  let now = -1
  let frame = 0
  let clock = 0
  let last = 0
  let since = 0
  let tall = false
  let gone = false
  let fresh = true
  let [turnX, turnY, toX, toY] = [0, 0, 0, 0]

  /** Where each device wants to be. */
  function places() {
    const shot = shots[Math.max(now, 0)]
    const front = shot.front
    const other = shot.bPhone ? second : third
    const a = front === 'a'
    // Beside a computer that is in front, the phone steps back so that it covers nothing.
    const back = !a && !shot.bPhone
    const mine = tall
      ? { x: a ? -0.62 : back ? -1.75 : -1.02, y: a ? 0.12 : back ? 0.1 : -0.2, z: a ? 1.35 : back ? -1.3 : 0.5, ry: a ? 0.2 : 0.42 }
      : { x: a ? (shot.bPhone ? -1.2 : -1.9) : back ? -2.75 : -1.5, y: a ? 0.12 : back ? -0.05 : -0.05, z: a ? 1.4 : back ? -0.5 : 0.35, ry: a ? 0.22 : 0.44 }
    const theirs = shot.bPhone
      ? tall
        ? { x: a ? 0.95 : 0.62, y: a ? -0.1 : 0.12, z: a ? -0.1 : 1.35, ry: a ? -0.4 : -0.2 }
        : { x: a ? 1.35 : 1.15, y: a ? -0.05 : 0.12, z: a ? -0.2 : 1.4, ry: a ? -0.42 : -0.2 }
      : tall
        ? { x: a ? 0.75 : 0.25, y: a ? 0.28 : 0.1, z: a ? -2 : -0.4, ry: a ? -0.3 : -0.1 }
        : { x: a ? 1.4 : 0.85, y: 0, z: a ? -1.7 : -0.2, ry: a ? -0.3 : -0.13 }
    // How much width the camera has to hold.
    const width = shot.bPhone ? (tall ? 4.2 : 5.2) : tall ? (a ? 4.4 : 6.3) : a ? 7.1 : 7.9
    return { mine, theirs, other, front, width }
  }
  function ease(d: Device, to: { x: number; y: number; z: number; ry: number }, k: number, visible: boolean) {
    d.x += (to.x - d.x) * k
    d.y += (to.y - d.y) * k
    d.z += (to.z - d.z) * k
    d.ry += (to.ry - d.ry) * k
    d.shown += ((visible ? 1 : 0) - d.shown) * k
    d.body.visible = d.shown > 0.02
  }
  function draw(dt: number) {
    clock += dt
    since += dt
    const still = dt === 0
    const k = still ? 1 : 1 - Math.exp(-dt * 4.2)
    const fast = still ? 1 : 1 - Math.exp(-dt * 7)
    turnX += (toX - turnX) * k
    turnY += (toY - turnY) * k
    const { mine, theirs, other, front, width } = places()
    ease(first, mine, k, true)
    for (const d of [second, third]) if (d) ease(d, d === other ? theirs : { x: tall ? 3.4 : 5.6, y: 0, z: -3.5, ry: -0.9 }, k, d === other)
    for (const [i, d] of [first, second, third].entries()) {
      if (!d) continue
      const float = d === third ? 0 : Math.sin(clock * 0.9 + i * 1.7) * 0.035
      d.body.position.set(d.x, d.y + float, d.z)
      d.body.rotation.set(d === third ? 0 : Math.sin(clock * 0.6 + i) * 0.012 - 0.02, d.ry + turnX * 0.16, 0)
      d.body.scale.setScalar(0.72 + d.shown * 0.28)
      d.open(THREE.MathUtils.smootherstep(d.shown, 0.15, 0.97))
      d.screen.step(fast)
    }

    // The pulse starts a moment after the picture changes.
    const p = still ? 0.62 : (since - 0.55) / 1.5
    pulse.visible = p > 0 && p < 1.45 && Boolean(other)
    if (pulse.visible && other) {
      const [from, to] = front === 'a' ? [first, other] : [other, first]
      line.v0.set(from.x, 0.7, from.z + 0.35)
      line.v2.set(to.x, 0.7, to.z + 0.35)
      line.v1.set((from.x + to.x) / 2, tall ? 2.3 : 2.5, Math.max(from.z, to.z) + 0.6)
      for (let i = 0; i < COUNT; i++) {
        const at = p * 1.25 - i * 0.011
        line.getPoint(THREE.MathUtils.clamp(at, 0, 1), spot.position)
        spot.scale.setScalar(at <= 0 || at >= 1 ? 0 : (1 - i / COUNT) ** 1.4 * 1.25)
        spot.updateMatrix()
        pulse.setMatrixAt(i, spot.matrix)
      }
      pulse.instanceMatrix.needsUpdate = true
    }

    // Far enough away to fit the devices in width and in height.
    const half = Math.tan((camera.fov * Math.PI) / 360)
    const far = Math.max(width / 2 / half / camera.aspect, 4.1 / 2 / half) + 1.1
    camera.position.z += (far - camera.position.z) * (fresh ? 1 : k)
    fresh = false
    camera.position.x = Math.sin(clock * 0.2) * 0.22 + turnX * 0.9
    camera.position.y = 0.75 + turnY * 0.5
    camera.lookAt(0, tall ? 0.02 : -0.05, 0)
    renderer.render(scene, camera)
  }
  function size() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    tall = camera.aspect < 0.95
    fresh = true
    camera.updateProjectionMatrix()
  }
  async function show(n: number) {
    if (n === now || !shots[n]) return
    const start = now < 0
    now = n
    const shot = shots[n]
    const [a, b] = await Promise.all([picture(shot.a), picture(shot.b)]).catch(() => [null, null])
    if (gone || now !== n || !a || !b) return
    since = 0
    first.screen.set(a, start)
    ;(shot.bPhone ? second : third)?.screen.set(b, start)
    if (options.still || !frame) draw(0)
    const next = shots[n + 1]
    if (next) void Promise.all([picture(next.a), picture(next.b)]).catch(() => {})
  }

  const loop = (time: number) => {
    // The first frame can carry a time from before `last`.
    const dt = Math.min(0.05, Math.max(0.0001, (time - last) / 1000))
    last = time
    draw(dt)
    frame = requestAnimationFrame(loop)
  }
  size()
  const watcher = new ResizeObserver(() => {
    size()
    if (!frame) draw(0)
  })
  watcher.observe(canvas)
  void show(options.first ?? 0)

  return {
    play(on) {
      if (options.still) return
      cancelAnimationFrame(frame)
      frame = 0
      if (on) {
        last = performance.now()
        frame = requestAnimationFrame(loop)
      }
    },
    show: (n) => void show(n),
    turn(x, y) {
      toX = x
      toY = y
      if (options.still) draw(0)
    },
    settle: () => draw(0),
    stop() {
      gone = true
      cancelAnimationFrame(frame)
      watcher.disconnect()
      studio.dispose()
      for (const map of maps.values()) void map.then((t) => t.dispose()).catch(() => {})
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return
        o.geometry.dispose()
        for (const m of [o.material].flat() as THREE.Material[]) m.dispose()
      })
      renderer.dispose()
    },
  }
}
