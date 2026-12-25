import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { RoomKind } from './page'

/**
 * The places of a service as real rooms in daylight, in the style of careos.carezens.com.
 * A light on the floor walks from room to room and the camera goes with it.
 */
export type PlaceScene = {
  play: (on: boolean) => void
  /** A room, or -1 for all of them. */
  go: (n: number) => void
  /** Jumps to the end of the movement, for still pictures. */
  settle: () => void
  stop: () => void
}

type Paint = (g: CanvasRenderingContext2D, w: number, h: number) => void
function texture(w: number, h: number, paint: Paint, repeat?: [number, number]) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d')!, w, h)
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(...repeat)
  }
  return t
}

const std = (color: number, roughness: number, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness })
function materials() {
  const grain = (base: string, dark: string) =>
    texture(512, 512, (g, w, h) => {
      g.fillStyle = base
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 240; i++) {
        g.strokeStyle = dark
        g.globalAlpha = 0.04 + Math.random() * 0.1
        g.lineWidth = 0.6 + Math.random() * 2
        const y = Math.random() * h
        g.beginPath()
        g.moveTo(0, y)
        g.bezierCurveTo(w / 3, y + Math.random() * 16 - 8, w / 1.5, y + Math.random() * 16 - 8, w, y)
        g.stroke()
      }
    })
  const tiles = texture(
    512,
    512,
    (g, w, h) => {
      g.fillStyle = '#c3c8c3'
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 4500; i++) {
        g.fillStyle = `rgba(${Math.random() > 0.5 ? '255,255,255' : '90,100,96'},${Math.random() * 0.15})`
        g.fillRect(Math.random() * w, Math.random() * h, 2, 2)
      }
      g.strokeStyle = 'rgba(95,105,101,.4)'
      g.lineWidth = 2
      g.strokeRect(0, 0, w, h)
    },
    [16, 12],
  )
  return {
    plastic: new THREE.MeshPhysicalMaterial({ color: 0xe9ecec, roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.4 }),
    paint: new THREE.MeshPhysicalMaterial({ color: 0xf3f5f4, roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.12 }),
    dark: std(0x1c2123, 0.42),
    rubber: std(0x15191a, 0.9),
    car: new THREE.MeshPhysicalMaterial({ color: 0x0f5f5b, roughness: 0.32, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 }),
    window: new THREE.MeshPhysicalMaterial({ color: 0x15262a, roughness: 0.08, clearcoat: 1 }),
    steel: std(0xc3c8ca, 0.24, 0.95),
    teal: std(0x0b7a75, 0.5),
    amber: new THREE.MeshStandardMaterial({ color: 0xf2a541, roughness: 0.35, emissive: 0xf2a541, emissiveIntensity: 0.35 }),
    paper: std(0xffffff, 0.9),
    wall: std(0xe6e8e4, 0.92),
    trim: std(0xf6f7f5, 0.6),
    wood: new THREE.MeshStandardMaterial({ map: grain('#b58a5f', 'rgb(84,50,20)'), roughness: 0.55 }),
    walnut: new THREE.MeshStandardMaterial({ map: grain('#7a5536', 'rgb(40,22,10)'), roughness: 0.5 }),
    floor: new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.34 }),
    road: std(0x5c6361, 0.95),
    fabric: std(0x2f5d62, 0.95),
    sofa: std(0x51777a, 0.98),
    rug: std(0xc9bda6, 1),
    sheet: std(0xdfe9ea, 0.95),
    leaf: std(0x3f6b3c, 0.8),
    pot: std(0xd8d4cc, 0.8),
    card: std(0xb38a5a, 0.95),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xdff0ef, roughness: 0.05, transparent: true, opacity: 0.22 }),
    red: std(0x8c1820, 0.3),
    lamp: new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffd9a0, emissiveIntensity: 0.7 }),
  }
}
type Materials = ReturnType<typeof materials>

/** Everything that furnishes a room. */
function kit(M: Materials) {
  type G = THREE.Object3D
  const put = (g: G, geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, m)
    o.position.set(x, y, z)
    o.castShadow = m !== M.glass
    o.receiveShadow = true
    g.add(o)
    return o
  }
  const box = (g: G, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, r = 0.04) =>
    put(g, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m, x, y, z)
  const tube = (g: G, r: number, h: number, m: THREE.Material, x: number, y: number, z: number, top = r) => put(g, new THREE.CylinderGeometry(top, r, h, 32), m, x, y, z)
  const group = (g: G, x: number, z: number, turn = 0, y = 0) => {
    const p = new THREE.Group()
    p.position.set(x, y, z)
    p.rotation.y = turn
    g.add(p)
    return p
  }
  const screen = (g: G, w: number, h: number, x: number, y: number, z: number, paint: Paint) => {
    const map = texture(384, Math.round((384 * h) / w), paint)
    const m = put(g, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, toneMapped: false }), x, y, z)
    m.castShadow = false
    return m
  }
  // What a Carezens screen looks like from across a room.
  const app: Paint = (g, w, h) => {
    g.fillStyle = '#f4f7f7'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#0b7a75'
    g.fillRect(0, 0, w * 0.15, h)
    g.fillStyle = '#fff'
    for (let i = 0; i < 3; i++) g.fillRect(w * (0.2 + i * 0.27), h * 0.08, w * 0.24, h * 0.2)
    g.fillStyle = '#c5d2d1'
    for (let i = 0; i < 5; i++) g.fillRect(w * 0.2, h * (0.38 + i * 0.11), w * (0.3 + (i % 3) * 0.05), h * 0.035)
    g.fillStyle = '#13a89f'
    for (let i = 0; i < 5; i++) g.fillRect(w * (0.62 + i * 0.066), h * (0.9 - 0.1 * ((i % 3) + 2)), w * 0.042, h * 0.1 * ((i % 3) + 2))
  }
  const map: Paint = (g, w, h) => {
    g.fillStyle = '#dfe9e6'
    g.fillRect(0, 0, w, h)
    g.strokeStyle = '#fff'
    g.lineWidth = h * 0.06
    for (let i = 1; i < 5; i++) {
      g.beginPath()
      g.moveTo((w * i) / 5, 0)
      g.lineTo((w * i) / 5, h)
      g.moveTo(0, (h * i) / 5)
      g.lineTo(w, (h * i) / 5)
      g.stroke()
    }
    g.strokeStyle = '#0b7a75'
    g.lineWidth = h * 0.045
    g.beginPath()
    g.moveTo(w * 0.2, h * 0.9)
    g.lineTo(w * 0.2, h * 0.6)
    g.lineTo(w * 0.6, h * 0.6)
    g.lineTo(w * 0.6, h * 0.2)
    g.lineTo(w * 0.85, h * 0.2)
    g.stroke()
    g.fillStyle = '#f2a541'
    g.beginPath()
    g.arc(w * 0.45, h * 0.6, h * 0.08, 0, 7)
    g.fill()
  }
  const words =
    (big: string, small: string): Paint =>
    (g, w, h) => {
      g.fillStyle = '#07413d'
      g.fillRect(0, 0, w, h)
      g.textAlign = 'center'
      g.fillStyle = '#fff'
      g.font = `700 ${h * 0.42}px system-ui, sans-serif`
      g.fillText(big, w / 2, h * 0.56)
      g.fillStyle = '#7fe8dc'
      g.font = `600 ${h * 0.14}px system-ui, sans-serif`
      g.fillText(small, w / 2, h * 0.82)
    }

  const bench = (g: G, x: number, z: number, w: number, d: number, h: number, turn = 0) => {
    const p = group(g, x, z, turn)
    box(p, w - 0.08, h - 0.16, d - 0.1, M.trim, 0, (h - 0.06) / 2 + 0.04, 0, 0.02)
    box(p, w, 0.07, d, M.wood, 0, h - 0.035, 0, 0.02)
    const n = Math.max(2, Math.round(w / 0.8))
    for (let i = 0; i < n; i++) {
      const at = -w / 2 + ((i + 0.5) * w) / n
      box(p, w / n - 0.05, h - 0.26, 0.03, M.plastic, at, h / 2, d / 2 - 0.04, 0.01)
      box(p, 0.22, 0.02, 0.03, M.steel, at, h - 0.24, d / 2)
    }
  }
  const computer = (g: G, x: number, y: number, z: number, s = 1, paint: Paint = app) => {
    const p = group(g, x, z, 0, y)
    p.scale.setScalar(s)
    box(p, 0.34, 0.02, 0.22, M.steel, 0, 0.01, 0)
    box(p, 0.05, 0.24, 0.03, M.steel, 0, 0.13, -0.04)
    box(p, 0.86, 0.52, 0.035, M.dark, 0, 0.48, 0, 0.015)
    screen(p, 0.82, 0.47, 0, 0.485, 0.019, paint)
    box(p, 0.5, 0.02, 0.17, M.plastic, 0, 0.012, 0.28, 0.01)
    box(p, 0.07, 0.03, 0.11, M.plastic, 0.38, 0.015, 0.28, 0.014)
  }
  const phone = (g: G, x: number, y: number, z: number, turn = 0) => {
    const p = group(g, x, z, turn, y)
    p.rotation.x = -0.9
    box(p, 0.2, 0.4, 0.025, M.dark, 0, 0, 0, 0.012)
    screen(p, 0.18, 0.37, 0, 0, 0.014, (c, w, h) => {
      c.fillStyle = '#f4f7f7'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#0b7a75'
      c.fillRect(w * 0.08, h * 0.12, w * 0.84, h * 0.24)
      c.fillStyle = '#c5d2d1'
      for (let i = 0; i < 3; i++) c.fillRect(w * 0.08, h * (0.44 + i * 0.12), w * 0.84, h * 0.08)
      c.fillStyle = '#f2a541'
      c.fillRect(w * 0.08, h * 0.84, w * 0.84, h * 0.09)
    })
  }
  const chair = (g: G, x: number, z: number, turn = 0) => {
    const p = group(g, x, z, turn)
    box(p, 0.5, 0.09, 0.5, M.fabric, 0, 0.5, 0)
    box(p, 0.48, 0.55, 0.07, M.fabric, 0, 0.88, -0.24, 0.035)
    tube(p, 0.03, 0.42, M.steel, 0, 0.26, 0)
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4
      box(p, 0.3, 0.03, 0.045, M.steel, Math.cos(a) * 0.15, 0.06, Math.sin(a) * 0.15, 0.01).rotation.y = -a
    }
  }
  const plant = (g: G, x: number, z: number, s = 1) => {
    const p = group(g, x, z)
    p.scale.setScalar(s)
    tube(p, 0.17, 0.38, M.pot, 0, 0.19, 0, 0.23)
    const leaf = new THREE.SphereGeometry(0.5, 12, 8)
    leaf.scale(0.16, 1, 0.04)
    leaf.translate(0, 0.5, 0)
    for (let i = 0; i < 16; i++) {
      const l = put(p, leaf, M.leaf, 0, 0.36, 0)
      l.rotation.set(0.25 + (i % 4) * 0.2, i * 2.4, 0, 'YXZ')
      l.scale.setScalar(0.7 + (i % 3) * 0.16)
    }
  }
  const bed = (g: G, x: number, z: number, turn = 0, cover: THREE.Material = M.sheet) => {
    const p = group(g, x, z, turn)
    box(p, 1.8, 0.1, 0.8, M.steel, 0, 0.48, 0)
    box(p, 1.8, 0.17, 0.78, M.paper, 0, 0.61, 0, 0.07)
    box(p, 1.2, 0.08, 0.82, cover, 0.28, 0.69, 0, 0.035)
    box(p, 0.38, 0.11, 0.56, M.paper, -0.64, 0.74, 0, 0.05)
    box(p, 0.05, 0.62, 0.8, M.plastic, -0.93, 0.68, 0, 0.02)
    box(p, 0.05, 0.4, 0.8, M.plastic, 0.93, 0.56, 0, 0.02)
    for (const a of [-0.8, 0.8]) for (const b of [-0.32, 0.32]) tube(p, 0.028, 0.46, M.steel, a, 0.23, b)
  }
  const shelf = (g: G, x: number, z: number, w = 1.6, h = 1.9) => {
    for (const s of [-1, 1]) box(g, 0.04, h, 0.36, M.wood, x + (s * w) / 2, h / 2, z, 0.01)
    const tones = [0xf2f4f4, 0x5f9ea0, 0xd9b36c, 0xc97b6b, 0x86a7c4].map((c) => std(c, 0.7))
    for (let r = 0; r < 4; r++) {
      const y = 0.12 + (r * (h - 0.2)) / 3.4
      box(g, w, 0.035, 0.36, M.wood, x, y, z, 0.01)
      for (let i = 0; i < w / 0.17 - 1; i++) {
        const tall = 0.17 + ((i * 7 + r * 3) % 4) * 0.045
        box(g, 0.13, tall, 0.2, tones[(i * 3 + r) % 5], x - w / 2 + 0.14 + i * 0.17, y + tall / 2 + 0.018, z + 0.03, 0.008)
      }
    }
  }
  const sofa = (g: G, x: number, z: number, turn = 0) => {
    const p = group(g, x, z, turn)
    box(p, 1.9, 0.3, 0.82, M.sofa, 0, 0.27, 0, 0.09)
    for (const s of [-0.45, 0.45]) box(p, 0.88, 0.17, 0.68, M.sofa, s, 0.48, 0.05, 0.07)
    for (const s of [-0.45, 0.45]) box(p, 0.88, 0.5, 0.2, M.sofa, s, 0.76, -0.31, 0.09)
    for (const s of [-1, 1]) box(p, 0.2, 0.55, 0.84, M.sofa, s * 1.0, 0.38, 0, 0.09)
    box(p, 0.42, 0.36, 0.13, M.rug, -0.62, 0.72, -0.12, 0.06).rotation.set(-0.25, 0.15, 0.08)
  }
  const lamp = (g: G, x: number, z: number) => {
    tube(g, 0.15, 0.03, M.steel, x, 0.015, z)
    tube(g, 0.015, 1.5, M.steel, x, 0.76, z)
    tube(g, 0.24, 0.32, M.lamp, x, 1.6, z, 0.16)
  }
  const picture = (g: G, x: number, y: number) => {
    box(g, 0.62, 0.8, 0.04, M.walnut, x, y, -1.53, 0.01)
    box(g, 0.52, 0.7, 0.045, M.rug, x, y, -1.525, 0.01)
    box(g, 0.24, 0.32, 0.05, M.teal, x, y, -1.52, 0.02)
  }
  const bag = (g: G, x: number, y: number, z: number, s = 1) => {
    const p = group(g, x, z, 0.3, y)
    p.scale.setScalar(s)
    box(p, 0.34, 0.42, 0.2, M.card, 0, 0.21, 0, 0.015)
    box(p, 0.35, 0.09, 0.21, M.teal, 0, 0.34, 0, 0.015)
  }
  /** A van seen from the side. The light on the roof only on an ambulance. */
  const van = (g: G, x: number, z: number, ambulance: boolean) => {
    const p = group(g, x, z)
    const side = new THREE.Shape()
    const line: [number, number][] = ambulance
      ? [[-1.42, 0.3], [1.38, 0.3], [1.46, 0.42], [1.46, 0.74], [1.1, 0.92], [0.76, 1.46], [-1.42, 1.5]]
      : []
    if (ambulance) line.forEach(([a, b], i) => (i ? side.lineTo(a, b) : side.moveTo(a, b)))
    else {
      side.moveTo(-1.3, 0.3)
      side.lineTo(1.32, 0.3)
      side.bezierCurveTo(1.44, 0.34, 1.44, 0.62, 1.3, 0.68)
      side.bezierCurveTo(1.15, 0.76, 0.98, 0.78, 0.82, 0.8)
      side.bezierCurveTo(0.55, 1.06, 0.36, 1.2, 0.05, 1.22)
      side.bezierCurveTo(-0.4, 1.25, -0.72, 1.18, -1.02, 0.88)
      side.bezierCurveTo(-1.2, 0.86, -1.34, 0.84, -1.38, 0.72)
      side.bezierCurveTo(-1.42, 0.55, -1.4, 0.36, -1.3, 0.3)
    }
    side.closePath()
    const wide = ambulance ? 1.12 : 1.0
    const body = new THREE.ExtrudeGeometry(side, { depth: wide - 0.14, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 8, curveSegments: 24 })
    body.translate(0, 0, -(wide - 0.14) / 2)
    put(p, body, ambulance ? M.paint : M.car)
    const edge = wide / 2 + 0.004
    const pane = (points: [number, number][]) => {
      const s = new THREE.Shape(points.map(([a, b]) => new THREE.Vector2(a, b)))
      const m = put(p, new THREE.ExtrudeGeometry(s, { depth: wide + 0.012, bevelEnabled: false }), M.window, 0, 0, -edge - 0.002)
      m.castShadow = false
    }
    if (ambulance) {
      pane([[0.42, 0.96], [0.94, 0.96], [0.7, 1.34], [0.42, 1.36]])
      pane([[-0.5, 1.02], [0.2, 1.02], [0.2, 1.32], [-0.5, 1.32]])
      const stripe = box(p, 2.5, 0.13, wide + 0.012, M.teal, -0.12, 0.66, 0, 0.005)
      stripe.castShadow = false
      box(p, 0.5, 0.1, 0.8, M.amber, 0.36, 1.6, 0, 0.04)
      for (const [w, h] of [[0.34, 0.11], [0.11, 0.34]]) box(p, w, h, wide + 0.016, M.red, -0.98, 1.12, 0, 0.004)
      const glass = box(p, 0.02, 0.6, 0.9, M.window, 0.97, 1.18, 0, 0.005)
      glass.rotation.z = 0.565
    } else {
      pane([[0, 0.84], [0.68, 0.84], [0.52, 0.99], [0.32, 1.12], [0, 1.16]])
      pane([[-0.9, 0.86], [-0.07, 0.86], [-0.07, 1.165], [-0.42, 1.155], [-0.7, 1.05]])
      for (const s of [-1, 1]) {
        box(p, 2.2, 0.03, 0.03, M.steel, -0.05, 0.44, s * edge, 0.01)
        for (const a of [-0.2, 0.52]) box(p, 0.16, 0.025, 0.03, M.steel, a, 0.74, s * edge, 0.01)
        box(p, 0.1, 0.09, 0.14, M.car, 0.66, 0.9, s * (edge + 0.07), 0.03)
      }
    }
    for (const a of ambulance ? [-0.88, 0.92] : [-0.76, 0.82])
      for (const s of [-1, 1]) {
        const wheel = tube(p, 0.25, 0.18, M.rubber, a, 0.25, s * (wide / 2 - 0.05))
        wheel.rotation.x = Math.PI / 2
        const rim = tube(p, 0.14, 0.19, M.steel, a, 0.25, s * (wide / 2 - 0.05))
        rim.rotation.x = Math.PI / 2
      }
    for (const s of [-0.36, 0.36]) box(p, 0.03, 0.1, 0.2, M.lamp, ambulance ? 1.51 : 1.37, 0.58, s, 0.01)
  }
  const street = (g: G) => {
    box(g, 3.7, 0.03, 2, M.road, 0, 0.015, 0.1, 0.01)
    for (let i = 0; i < 4; i++) box(g, 0.5, 0.012, 0.07, M.paper, -1.35 + i * 0.9, 0.036, 0.9, 0.004)
  }

  return { put, box, tube, group, screen, app, map, words, bench, computer, phone, chair, plant, bed, shelf, sofa, lamp, picture, bag, van, street }
}

type Kit = ReturnType<typeof kit>
const furnish: Record<RoomKind, (g: THREE.Group, k: Kit, M: Materials) => void> = {
  home: (g, k, M) => {
    k.box(g, 2.6, 0.03, 1.8, M.rug, 0.1, 0.015, 0.1, 0.01)
    k.sofa(g, 0.1, -0.85)
    k.box(g, 1, 0.06, 0.55, M.walnut, 0.1, 0.4, 0.4, 0.02)
    for (const a of [-0.42, 0.42]) for (const b of [-0.2, 0.2]) k.tube(g, 0.025, 0.38, M.steel, 0.1 + a, 0.19, 0.4 + b)
    k.phone(g, 0.12, 0.6, 0.45)
    k.lamp(g, 1.4, -1.15)
    k.plant(g, -1.35, -1.1, 1.1)
    k.picture(g, 0.1, 1.55)
  },
  doctor: (g, k) => {
    k.bench(g, 0.6, -0.8, 1.7, 0.8, 0.78)
    k.computer(g, 0.8, 0.78, -0.85, 1)
    k.chair(g, 0.6, 0.05, Math.PI)
    k.bed(g, -1.05, -0.4, Math.PI / 2)
    k.plant(g, 1.45, 0.9, 0.9)
  },
  reception: (g, k, M) => {
    k.box(g, 2.3, 1.02, 0.7, M.wood, 0.1, 0.51, -0.3)
    k.box(g, 2.4, 0.06, 0.8, M.plastic, 0.1, 1.04, -0.3)
    k.box(g, 0.8, 0.3, 0.02, M.teal, 0.1, 0.6, 0.06, 0.01)
    k.computer(g, 0.5, 1.07, -0.4, 0.85)
    k.chair(g, 0.4, -1.1)
    k.plant(g, -1.3, -1.1, 1.1)
  },
  waiting: (g, k, M) => {
    for (let i = 0; i < 4; i++) k.chair(g, -1.05 + i * 0.68, -0.95)
    for (let i = 0; i < 2; i++) k.chair(g, 1.2, 0.1 + i * 0.68, -Math.PI / 2)
    k.box(g, 1.5, 0.86, 0.06, M.dark, 0.1, 1.62, -1.5, 0.02)
    k.screen(g, 1.42, 0.78, 0.1, 1.62, -1.465, k.words('A-14', 'please come in'))
    k.plant(g, -1.3, 0.9, 0.9)
  },
  pharmacy: (g, k, M) => {
    k.shelf(g, -0.75, -1.25)
    k.shelf(g, 0.95, -1.25)
    k.box(g, 2.2, 0.95, 0.55, M.wood, 0.1, 0.48, 0.15)
    k.computer(g, 0.65, 0.95, 0.05, 0.8)
    k.bag(g, -0.45, 0.95, 0.15, 0.8)
  },
  dispatch: (g, k, M) => {
    k.box(g, 2.3, 1.05, 0.06, M.dark, 0, 1.5, -1.5, 0.02)
    k.screen(g, 2.2, 0.96, 0, 1.5, -1.465, k.map)
    k.bench(g, 0, -0.45, 2.7, 0.75, 0.78)
    k.computer(g, -0.65, 0.78, -0.5, 0.85)
    k.computer(g, 0.65, 0.78, -0.5, 0.85, k.map)
    k.chair(g, -0.65, 0.35, Math.PI)
    k.chair(g, 0.65, 0.35, Math.PI)
  },
  ambulance: (g, k) => {
    k.street(g)
    k.van(g, 0, 0.05, true)
  },
  road: (g, k, M) => {
    k.street(g)
    k.van(g, 0, 0.05, false)
    // A low wall with a hedge, and a street lamp.
    k.box(g, 3.6, 0.5, 0.2, M.wall, 0, 0.25, -1.4, 0.02)
    for (let i = 0; i < 8; i++) k.plant(g, -1.55 + i * 0.44, -1.4, 0.95)
    k.tube(g, 0.04, 2.5, M.dark, 1.6, 1.25, -1.05)
    k.box(g, 0.1, 0.07, 0.6, M.dark, 1.6, 2.48, -0.82, 0.02)
    k.box(g, 0.08, 0.03, 0.4, M.lamp, 1.6, 2.44, -0.74, 0.01)
  },
  ward: (g, k, M) => {
    k.bed(g, 0.05, -0.5)
    k.tube(g, 0.02, 1.7, M.steel, -1.15, 0.85, -1.1)
    k.box(g, 0.24, 0.34, 0.06, M.glass, -1.15, 1.55, -1.05, 0.03)
    k.box(g, 0.7, 0.45, 0.05, M.dark, 0.95, 1.5, -1.48, 0.015)
    k.screen(g, 0.64, 0.39, 0.95, 1.5, -1.45, (c, w, h) => {
      c.fillStyle = '#071413'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#5fe3c9'
      c.lineWidth = 6
      c.beginPath()
      for (let x = 0; x <= w; x += 4) c.lineTo(x, h * 0.45 - ((x % 96 > 40 && x % 96 < 48 ? h * 0.3 : 0) - (x % 96 > 48 && x % 96 < 54 ? h * 0.15 : 0)))
      c.stroke()
      c.fillStyle = '#f2a541'
      c.font = `700 ${h * 0.26}px system-ui, sans-serif`
      c.fillText('97%', w * 0.66, h * 0.9)
    })
    k.chair(g, 1.25, 0.5, -0.9)
    k.box(g, 0.5, 0.75, 0.45, M.plastic, 1.35, 0.38, -0.95)
  },
  blood: (g, k, M) => {
    k.bed(g, -0.5, -0.1, 0, M.fabric)
    k.box(g, 0.75, 1.8, 0.6, M.plastic, 1.3, 0.9, -1.15)
    k.box(g, 0.6, 1.4, 0.03, M.window, 1.3, 1, -0.85, 0.01)
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) k.box(g, 0.14, 0.2, 0.03, M.red, 1.12 + i * 0.18, 0.55 + r * 0.42, -0.82, 0.02)
    k.tube(g, 0.02, 1.5, M.steel, -1.4, 0.75, 0.45)
    k.box(g, 0.18, 0.26, 0.06, M.red, -1.4, 1.35, 0.5, 0.03)
    k.bench(g, -0.6, -1.2, 1.7, 0.6, 0.85)
    k.computer(g, -0.6, 0.85, -1.25, 0.75)
  },
  bedside: (g, k, M) => {
    k.box(g, 2.4, 0.03, 1.4, M.rug, 0.2, 0.015, 0.4, 0.01)
    k.bed(g, 0, -0.75, 0, M.sofa)
    k.box(g, 0.5, 0.5, 0.45, M.walnut, -1.35, 0.25, -1.1)
    k.tube(g, 0.06, 0.2, M.steel, -1.35, 0.6, -1.1, 0.03)
    k.tube(g, 0.16, 0.2, M.lamp, -1.35, 0.8, -1.1, 0.1)
    k.chair(g, 0.3, 0.45, Math.PI)
    k.picture(g, 0.5, 1.6)
    k.box(g, 0.34, 0.24, 0.16, M.dark, 1.15, 0.13, 0.4, 0.05)
  },
  door: (g, k, M) => {
    k.box(g, 1.2, 2.02, 0.1, M.trim, 0, 1.01, -1.54, 0.01)
    k.box(g, 1, 1.9, 0.09, M.teal, 0, 0.95, -1.5, 0.01)
    for (const y of [0.5, 1.35]) k.box(g, 0.68, 0.62, 0.02, M.fabric, 0, y, -1.45, 0.01)
    k.tube(g, 0.035, 0.1, M.steel, 0.38, 0.95, -1.42).rotation.x = Math.PI / 2
    k.box(g, 1.2, 0.04, 0.7, M.rug, 0, 0.02, -0.95, 0.01)
    k.plant(g, -1.05, -1.15, 1.2)
    k.plant(g, 1.05, -1.15, 1.2)
    k.bag(g, 0.3, 0.04, -0.9)
  },
}

// Rooms stand in a gentle curve, so that the walk between them never crosses a wall.
const spots: Record<number, [number, number][]> = {
  4: [[-6.4, 1.6], [-2.2, -0.8], [2.2, -0.8], [6.4, 1.6]],
  5: [[-8.6, 2.8], [-4.4, 0.1], [0, -0.9], [4.4, 0.1], [8.6, 2.8]],
}
const outside = new Set<RoomKind>(['ambulance', 'road'])

/** Returns null on devices without fast graphics; the page keeps its picture there. */
export function startPlace(canvas: HTMLCanvasElement, rooms: { kind: RoomKind; title: string }[], { still, force }: { still: boolean; force: boolean }): PlaceScene | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, failIfMajorPerformanceCaveat: !force, preserveDrawingBuffer: force })
  } catch {
    return null
  }
  const M = materials()
  const k = kit(M)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0xe3e9e6)
  scene.fog = new THREE.Fog(0xe3e9e6, 24, 62)
  const pm = new THREE.PMREMGenerator(renderer)
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.45
  pm.dispose()
  const sun = new THREE.DirectionalLight(0xffecd2, 3)
  sun.position.set(-9, 13, 9)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 5
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.03
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 11, bottom: -11, near: 1, far: 40 })
  scene.add(sun)
  const ground = k.put(scene, new THREE.PlaneGeometry(70, 50), M.floor)
  ground.rotation.x = -Math.PI / 2
  ground.castShadow = false

  const at = spots[rooms.length] ?? spots[4]
  const tags = rooms.map(({ kind, title }, i) => {
    const [x, z] = at[i]
    const g = new THREE.Group()
    g.position.set(x, 0, z)
    scene.add(g)
    if (!outside.has(kind)) {
      k.box(g, 3.7, 2.1, 0.09, M.wall, 0, 1.05, -1.62, 0.01)
      k.box(g, 0.09, 2.1, 3.2, M.wall, -1.84, 1.05, 0, 0.01)
      k.box(g, 3.6, 0.12, 0.03, M.trim, 0, 0.06, -1.56, 0.01)
      if (kind !== 'door') k.box(g, 0.05, 1.5, 2.2, M.glass, 1.84, 0.95, -0.4, 0.01)
    }
    furnish[kind](g, k, M)
    const map = texture(512, 96, (c) => {
      c.font = '600 40px system-ui, sans-serif'
      const w = Math.min(500, c.measureText(title).width + 56)
      c.fillStyle = 'rgba(255,255,255,.96)'
      c.beginPath()
      c.roundRect((512 - w) / 2, 10, w, 72, 14)
      c.fill()
      c.fillStyle = '#12211f'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(title, 256, 47)
    })
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, toneMapped: false, fog: false }))
    tag.scale.set(2.5, 0.47, 1)
    tag.position.set(0, 2.5, -0.4)
    tag.renderOrder = 5
    g.add(tag)
    return tag
  })

  // The visit is a light on the floor that moves from room to room.
  const light = new THREE.Group()
  scene.add(light)
  const flat = (geo: THREE.BufferGeometry, y: number) => {
    const m = k.put(light, geo, new THREE.MeshBasicMaterial({ color: 0x0b7a75, transparent: true }), 0, y, 0)
    m.rotation.x = -Math.PI / 2
    m.castShadow = false
    return m
  }
  const ring = flat(new THREE.RingGeometry(0.22, 0.31, 48), 0.055)
  flat(new THREE.CircleGeometry(0.15, 32), 0.056)
  const points = at.slice(0, rooms.length).map(([x, z]) => new THREE.Vector3(x + 0.1, 0.045, z + 1.45))
  const path = new THREE.CatmullRomCurve3(points)
  const trail = new THREE.Line(new THREE.BufferGeometry().setFromPoints(path.getPoints(200)), new THREE.LineDashedMaterial({ color: 0x0b7a75, dashSize: 0.3, gapSize: 0.2 }))
  trail.computeLineDistances()
  scene.add(trail)

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200)
  const eye = new THREE.Vector3()
  const look = new THREE.Vector3()
  const wantEye = new THREE.Vector3()
  const wantLook = new THREE.Vector3()
  let room = -1
  let along = 0
  let fresh = true
  let frame = 0
  let playing = false
  let last = 0
  let clock = 0

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    fresh = true
    draw(0)
  }
  function draw(dt: number) {
    clock += dt
    const narrow = camera.aspect < 1.1
    const k1 = fresh ? 1 : 1 - Math.exp(-dt * 2.2)
    // All rooms together are too small to see on a phone, so it begins in the first one.
    const near = room < 0 && narrow ? 0 : room
    if (near < 0) {
      const far = Math.max(1, 2.05 / camera.aspect) * (rooms.length > 4 ? 1.2 : 1)
      wantEye.set((still ? 1 : Math.sin(clock * 0.18) * 3), 7.4 * far, 13 * far)
      wantLook.set(0.2, 0.55, 0)
    } else {
      const [x, z] = at[near]
      // The words are on the left of the picture on a computer, and under it on a phone.
      wantEye.set(x + 1.4 + (still ? 0 : Math.sin(clock * 0.3) * 0.7), narrow ? 5.2 : 4.6, z + (narrow ? 8.4 : 7.2))
      wantLook.set(x - (narrow ? 0 : 1.5), 0.75, z - 0.2)
      along += (near / (rooms.length - 1) - along) * k1
    }
    eye.lerp(wantEye, k1)
    look.lerp(wantLook, k1)
    camera.position.copy(eye)
    camera.lookAt(look)
    light.position.copy(path.getPoint(Math.min(1, Math.max(0, along))))
    const beat = still ? 0.3 : (clock % 1.6) / 1.6
    ring.scale.setScalar(1 + beat * 0.9)
    ;(ring.material as THREE.MeshBasicMaterial).opacity = 1 - beat
    tags.forEach((tag, i) => {
      tag.material.opacity += ((near < 0 || i === near ? 1 : 0.25) - tag.material.opacity) * k1
    })
    fresh = false
    renderer.render(scene, camera)
  }
  function loop(now: number) {
    if (!playing) return
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
    last = now
    draw(dt)
    frame = requestAnimationFrame(loop)
  }
  const watcher = new ResizeObserver(resize)
  watcher.observe(canvas)
  resize()

  return {
    play(on) {
      if (still || on === playing) return
      playing = on
      cancelAnimationFrame(frame)
      last = performance.now()
      if (on) frame = requestAnimationFrame(loop)
    },
    go(n) {
      room = n
      if (!still) return
      fresh = true
      draw(0)
    },
    settle() {
      fresh = true
      draw(0)
    },
    stop() {
      playing = false
      cancelAnimationFrame(frame)
      watcher.disconnect()
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh || o instanceof THREE.Sprite || o instanceof THREE.Line)) return
        o.geometry.dispose()
        for (const m of [o.material].flat()) {
          if ('map' in m && m.map instanceof THREE.Texture) m.map.dispose()
          m.dispose()
        }
      })
      scene.environment?.dispose()
      renderer.dispose()
    },
  }
}
