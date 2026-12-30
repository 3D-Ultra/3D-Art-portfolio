/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  INTERACTIVE 3D MODELS — "EXPLORE IN 3D"
 * ═══════════════════════════════════════════════════════════════════════════
 *  Every entry below becomes an interactive model in the Explore in 3D
 *  section. To showcase a new Blender creation:
 *
 *    1. Export it as .glb into  public/models/<file-name>.glb
 *    2. (Optional) drop a matching poster in  public/images/
 *    3. Copy the guitar entry below, change the paths / copy / camera and
 *       push it into the `models` array.
 *
 *  Model paths start with '/' and point into public/. The asset() helper
 *  prefixes the GitHub Pages base path automatically.
 */

export type ToneMappingMode = 'aces' | 'agx' | 'neutral' | 'commerce'

export interface ModelCameraConfig {
  /** Initial camera orbit: "<theta> <phi> <radius>" — radius % is relative to the auto-framed distance. */
  orbit: string
  /** Point the camera looks at. 'auto auto auto' uses the model's bounding-box centre. */
  target?: string
  /** Initial field of view, e.g. '30deg'. */
  fov?: string
  /** Zoom limits (field of view in degrees). Smaller = closer. */
  minFov?: string
  maxFov?: string
  /** Rotation limits, e.g. { min: 'auto 15deg auto', max: 'auto 105deg auto' }. */
  minOrbit?: string
  maxOrbit?: string
  /** Keep the model centred while rotating (recommended). */
  disablePan?: boolean
  /** Camera damping time constant in milliseconds. Lower = snappier. */
  interpolationDecay?: number
  /** Idle time before auto-rotation resumes after a drag. */
  autoRotateDelayMs?: number
  /** Rotation speed while auto-rotating (model-viewer default is 30deg). */
  rotationPerSecond?: string
}

export interface ModelLightingConfig {
  /** HDR studio environment in public/, or one of model-viewer's presets: 'neutral' | 'legacy'. */
  environmentImage: string
  /** Exposure multiplier for the environment lighting. */
  exposure: number
  toneMapping: ToneMappingMode
  /** 0 disables the soft ground shadow; ~1 is a natural studio shadow. */
  shadowIntensity: number
  /** 0 = crisp shadow edge, 1 = very soft. */
  shadowSoftness: number
}

export interface ModelStat {
  label: string
  value: string
}

export interface FeaturedModel {
  /** URL-safe unique id */
  id: string
  title: string
  /** Short paragraph shown beside the viewer */
  description: string
  software: string
  category: string
  year: number | string
  /** Path to the GLB / GLTF file inside public/ … */
  modelPath: string
  /** Optional human-readable file format / size shown in the spec list */
  fileFormat?: string
  fileSize?: string
  /** Accessible description of the model for screen readers */
  alt: string
  /** Static poster shown while the viewer loads (and as the no-WebGL fallback) */
  poster?: string
  posterAvif?: string
  posterBlur?: string
  /** Honest note shown when the model cannot be loaded / is still being prepared */
  unavailableNote?: string
  camera: ModelCameraConfig
  /** Slow automatic turntable rotation (also respects prefers-reduced-motion) */
  autoRotate: boolean
  lighting: ModelLightingConfig
  /** Real, measurable facts about the exported file */
  stats?: ModelStat[]
  /** Optional external links — only rendered when filled in */
  artstationUrl?: string
  sketchfabUrl?: string
  externalUrl?: string
  /** Marks demonstration / placeholder artwork (omit for your own work) */
  isDemo?: boolean
}

export const models: FeaturedModel[] = [
  {
    id: 'my-guitar',
    title: 'My Guitar',
    software: 'Blender',
    category: '3D Modelling',
    year: 2026,
    description: 'A 3D guitar model created and designed in Blender.',
    modelPath: '/models/guitar.glb',
    fileFormat: 'GLB · Real-time WebGL',
    fileSize: '7.4 MB',
    alt: 'Interactive 3D model of an acoustic guitar with a dark gloss body, pale fretboard and metallic hardware, created in Blender',
    poster: '/images/guitar-poster.webp',
    posterAvif: '/images/guitar-poster.avif',
    posterBlur: '/images/guitar-poster.blur.webp',
    unavailableNote:
      'The interactive model could not be loaded on this device right now. A static preview of the same Blender model is shown instead.',
    camera: {
      orbit: '24deg 79deg 112%',
      target: 'auto auto auto',
      fov: '30deg',
      minFov: '15deg',
      maxFov: '46deg',
      minOrbit: 'auto 22deg auto',
      maxOrbit: 'auto 148deg auto',
      disablePan: true,
      interpolationDecay: 90,
      autoRotateDelayMs: 1600,
      rotationPerSecond: '16deg',
    },
    autoRotate: true,
    lighting: {
      environmentImage: '/models/environments/studio-warm.hdr',
      exposure: 1.25,
      toneMapping: 'aces',
      shadowIntensity: 0.9,
      shadowSoftness: 0.9,
    },
    stats: [
      { label: 'Triangles', value: '384.9K' },
      { label: 'Meshes', value: '35' },
      { label: 'Materials', value: '15' },
      { label: 'Export', value: 'glTF 2.0' },
    ],
    artstationUrl: '',
    sketchfabUrl: '',
    externalUrl: '',
  },
]

export function getModelById(id: string): FeaturedModel | undefined {
  return models.find((model) => model.id === id)
}

export const featuredModel = models[0]
