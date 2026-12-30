/**
 * Generates a procedural HDR studio environment for the real-time 3D viewer.
 *
 *   node scripts/generate-studio-env.mjs
 *   → public/models/environments/studio-warm.hdr  (Radiance RGBE, equirectangular)
 *
 * The environment is a dark photographic studio with a warm key softbox,
 * a cool fill, a long overhead strip (for clean highlights along the gloss)
 * and two orange rim lights that echo the portfolio accent colour.
 *
 * Everything is deterministic and dependency-free, so the look can be
 * re-tuned here and regenerated at any time.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const WIDTH = 512
const HEIGHT = 256
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../public/models/environments/studio-warm.hdr')

/* ── tiny vector helpers ──────────────────────────────────────────────── */
const norm = (v) => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / l, v[1] / l, v[2] / l]
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

const clamp01 = (x) => Math.min(1, Math.max(0, x))
const smoothstep = (edge0, edge1, x) => {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

/* ── light definitions ────────────────────────────────────────────────── */
// Each light: colour (linear RGB), intensity (HDR multiplier), direction,
// shape ('box' | 'disc') and size in tangent-plane units.
const LIGHTS = [
  // Broad overhead softbox — gives the top of the body & headstock a soft sheen.
  { color: [1.0, 0.94, 0.88], intensity: 1.7, dir: [-0.12, 1.0, 0.22], shape: 'box', halfW: 0.72, halfH: 0.4, soft: 0.55 },
  // Warm key softbox, front-left.
  { color: [1.0, 0.91, 0.8], intensity: 6.8, dir: [-0.82, 0.52, 0.32], shape: 'disc', radius: 0.28, soft: 0.2 },
  // Cool fill, front-right.
  { color: [0.76, 0.85, 1.0], intensity: 1.7, dir: [0.88, 0.3, 0.42], shape: 'box', halfW: 0.28, halfH: 0.46, soft: 0.38 },
  // Long overhead strip — thin, bright highlight running down glossy surfaces.
  { color: [1.0, 0.96, 0.9], intensity: 22, dir: [0.02, 0.92, 0.39], shape: 'box', halfW: 0.05, halfH: 1.0, soft: 0.05 },
  // Tall front-right strip — crisp vertical highlight along the guitar's waist.
  { color: [1.0, 0.9, 0.78], intensity: 13, dir: [0.64, 0.1, 0.76], shape: 'box', halfW: 0.035, halfH: 0.95, soft: 0.04 },
  // Accent orange rim, behind-right.
  { color: [1.0, 0.36, 0.12], intensity: 34, dir: [0.66, 0.16, -0.73], shape: 'box', halfW: 0.11, halfH: 0.95, soft: 0.09 },
  // Accent orange rim, behind-left (dimmer, wider).
  { color: [1.0, 0.44, 0.18], intensity: 19, dir: [-0.68, 0.12, -0.72], shape: 'box', halfW: 0.16, halfH: 0.85, soft: 0.13 },
  // Low warm bounce card — lifts the underside of the guitar body.
  { color: [1.0, 0.68, 0.5], intensity: 1.0, dir: [0.0, -0.52, 0.85], shape: 'box', halfW: 0.7, halfH: 0.5, soft: 0.5 },
  // Subtle back-top hair light.
  { color: [1.0, 0.85, 0.7], intensity: 10, dir: [0.05, 0.58, -0.81], shape: 'disc', radius: 0.22, soft: 0.15 },
]

/**
 * Direction vectors are authored in three.js world space (default camera on +Z):
 *   +X → screen right, +Y → up, +Z → toward the viewer.
 * three.js maps equirectangular longitude with atan2(z, x), so we do the same
 * here to keep the rig exactly where it was designed.
 */

function basisFor(center) {
  const up = Math.abs(center[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0]
  const right = norm(cross(up, center))
  const top = norm(cross(center, right))
  return { right, top }
}

const COMPILED = LIGHTS.map((light) => {
  const center = norm(light.dir)
  return { ...light, center, basis: basisFor(center) }
})

function radiance(dir) {
  // Base studio ambience: deep charcoal walls with a warm bounce from the floor.
  const up = clamp01(dir[1] * 0.5 + 0.5)
  const horizon = Math.exp(-((dir[1] + 0.05) ** 2) / 0.05)
  let r = 0.02 + 0.035 * (1 - up) + 0.028 * horizon
  let g = 0.019 + 0.024 * (1 - up) + 0.02 * horizon
  let b = 0.022 + 0.022 * up + 0.016 * horizon

  for (const light of COMPILED) {
    const d = dot(dir, light.center)
    if (d <= 0.0001) continue
    let amount = 0

    if (light.shape === 'disc') {
      const angle = Math.acos(Math.min(1, d))
      amount = 1 - smoothstep(light.radius - light.soft, light.radius + light.soft, angle)
      // Hot centre, gently falling off toward the edge like a softbox.
      amount *= 0.55 + 0.45 * (1 - smoothstep(0, light.radius, angle))
    } else {
      const px = dot(dir, light.basis.right) / d
      const py = dot(dir, light.basis.top) / d
      const fx = 1 - smoothstep(light.halfW, light.halfW + light.soft, Math.abs(px))
      const fy = 1 - smoothstep(light.halfH, light.halfH + light.soft, Math.abs(py))
      amount = fx * fy
      if (amount > 0) amount *= 0.72 + 0.28 * (1 - smoothstep(0, light.halfW, Math.abs(px)))
    }

    if (amount > 0) {
      r += light.color[0] * light.intensity * amount
      g += light.color[1] * light.intensity * amount
      b += light.color[2] * light.intensity * amount
    }
  }
  return [r, g, b]
}

/* ── RGBE encoding (Radiance shared-exponent) ─────────────────────────── */
function toRGBE(r, g, b) {
  const max = Math.max(r, g, b)
  if (max < 1e-32) return [0, 0, 0, 0]
  const exponent = Math.ceil(Math.log2(max))
  const scale = (256 / 2 ** exponent) * 1.0
  // Using 2^(e) with mantissa in [128, 256) keeps the standard byte layout.
  return [
    Math.min(255, Math.max(0, Math.round(r * scale))),
    Math.min(255, Math.max(0, Math.round(g * scale))),
    Math.min(255, Math.max(0, Math.round(b * scale))),
    Math.min(255, Math.max(0, exponent + 128)),
  ]
}

const pixels = Buffer.alloc(WIDTH * HEIGHT * 4)
let offset = 0
let peak = 0

for (let y = 0; y < HEIGHT; y++) {
  // Row 0 is the zenith (top of the environment map).
  const lat = (0.5 - (y + 0.5) / HEIGHT) * Math.PI
  const cosLat = Math.cos(lat)
  const sinLat = Math.sin(lat)

  for (let x = 0; x < WIDTH; x++) {
    const lon = ((x + 0.5) / WIDTH - 0.5) * Math.PI * 2
    // three.js equirectangular convention: u = atan2(z, x) / 2π + 0.5.
    const dir = [cosLat * Math.cos(lon), sinLat, cosLat * Math.sin(lon)]
    const [r, g, b] = radiance(dir)
    peak = Math.max(peak, r, g, b)
    const [R, G, B, E] = toRGBE(r, g, b)
    pixels[offset++] = R
    pixels[offset++] = G
    pixels[offset++] = B
    pixels[offset++] = E
  }
}

const header = Buffer.from(
  `#?RADIANCE\n# NILANSHU studio environment — generated by scripts/generate-studio-env.mjs\nFORMAT=32-bit_rle_rgbe\nEXPOSURE=1.0\n\n-Y ${HEIGHT} +X ${WIDTH}\n`,
  'ascii',
)
const file = Buffer.concat([header, pixels])
mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, file)
console.log(`Wrote ${OUT} — ${WIDTH}x${HEIGHT}, ${(file.length / 1024).toFixed(0)} KB, peak radiance ${peak.toFixed(1)}`)
