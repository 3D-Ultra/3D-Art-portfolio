/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  CENTRAL PROJECT MANAGEMENT FILE
 * ═══════════════════════════════════════════════════════════════════════════
 *  Add, edit or reorder projects here. The gallery, category filters, counts,
 *  route (#/project/<id>), previous/next navigation and case-study pages all
 *  update automatically.
 *
 *  FOLDER STRUCTURE (inside public/):
 *    public/projects/my-project/
 *      cover.webp          <- main card + case-study hero image
 *      cover.avif          <- optional, smaller AVIF version (auto-detected)
 *      render-01.webp      <- additional gallery images
 *      render-02.webp
 *      animation.mp4       <- optional animation / turntable video
 *
 *  PATHS start with '/' and point into public/ (e.g. '/projects/...').
 *  The asset() helper prefixes the GitHub Pages base path automatically.
 *  Full https:// URLs also work for externally hosted renders/videos.
 *
 *  All projects below are clearly marked DEMONSTRATION CONCEPTS. Duplicate
 *  EXAMPLE_PROJECT at the bottom of this file when adding your own Blender work,
 *  and remove `isDemo: true` once the artwork is yours.
 */

export type ProjectCategory =
  | '3D Modelling'
  | 'Character Art'
  | 'Environment Design'
  | 'Animation'
  | 'Product Visualization'
  | 'VFX'

export type CardLayout = 'wide' | 'tall' | 'square' | 'cinema'

export interface GalleryImage {
  /** Path to the image, e.g. '/projects/my-project/render-01.webp' */
  src: string
  /** Optional AVIF alternative — rendered in <picture> when present */
  avif?: string
  /** Optional 28px blur-up placeholder */
  blur?: string
  alt: string
  caption: string
}

export interface ProcessNote {
  number: string
  title: string
  description: string
}

export interface Project {
  /** Unique URL-safe slug — becomes the detail route #/project/<id> */
  id: string
  title: string
  category: ProjectCategory
  /** One-line summary shown on gallery cards */
  description: string
  /** Detailed case-study description shown on the project page */
  story: string
  cover: string
  coverAvif?: string
  coverBlur?: string
  gallery: GalleryImage[]
  /** Local MP4/WebM path or YouTube / Vimeo URL */
  videoUrl?: string
  videoPoster?: string
  year: number | string
  software: string[]
  role: string
  externalLink?: string
  artstationUrl?: string
  sketchfabUrl?: string
  youtubeUrl?: string
  /** Optional project-specific creative breakdown */
  process?: ProcessNote[]
  /** Marks placeholder / demonstration artwork — always true for demo entries */
  isDemo?: boolean
  /** Controls the asymmetric gallery card proportions */
  layout?: CardLayout
  featured?: boolean
}

export const CATEGORIES = [
  'All',
  '3D Modelling',
  'Character Art',
  'Environment Design',
  'Animation',
  'Product Visualization',
  'VFX',
] as const

export type CategoryFilter = (typeof CATEGORIES)[number]

export const projects: Project[] = [
  {
    id: 'the-threshold',
    title: 'The Threshold',
    category: 'Environment Design',
    description: 'A monumental portal carved into dark concrete, defined by a single shaft of warm light.',
    story:
      'An atmospheric environment study focused on scale, contrast and a single strong light source. The narrow orange aperture acts as the visual anchor, guiding the eye through negative space and across the reflective floor. Demonstration concept created to showcase how personal Blender environments will be presented in this portfolio.',
    cover: '/projects/the-threshold/cover.webp',
    coverAvif: '/projects/the-threshold/cover.avif',
    coverBlur: '/projects/the-threshold/cover.blur.webp',
    gallery: [
      {
        src: '/projects/the-threshold/render-01.webp',
        avif: '/projects/the-threshold/render-01.avif',
        blur: '/projects/the-threshold/render-01.blur.webp',
        alt: 'The Threshold — close framing of the illuminated portal',
        caption: '01 — Aperture detail / warm key light',
      },
      {
        src: '/projects/the-threshold/render-02.webp',
        avif: '/projects/the-threshold/render-02.avif',
        blur: '/projects/the-threshold/render-02.blur.webp',
        alt: 'The Threshold — geometry and topology breakdown',
        caption: '02 — Geometry & blockout breakdown',
      },
    ],
    year: 2026,
    software: ['Blender', 'Cycles', 'Compositing'],
    role: 'Demonstration Concept · Environment Design',
    process: [
      {
        number: '01',
        title: 'Blockout & Scale',
        description: 'Establishing the portal proportions and horizon line to make the space feel monumental.',
      },
      {
        number: '02',
        title: 'Light Sculpting',
        description: 'Placing a single warm aperture light, then shaping negative fill to keep the surroundings deep.',
      },
      {
        number: '03',
        title: 'Atmosphere & Grade',
        description: 'Adding volumetric falloff, reflective floor response and a restrained final colour pass.',
      },
    ],
    isDemo: true,
    layout: 'cinema',
    featured: true,
  },
  {
    id: 'sentinel',
    title: 'Sentinel',
    category: 'Character Art',
    description: 'A weathered sci-fi helmet bust with a glowing visor and layered ceramic plating.',
    story:
      'A character-focused bust study built around silhouette clarity, panel separation and a single emissive focal point. The warm visor glow contrasts against dark brushed materials to create an immediately readable form. Demonstration concept — replace with your own character sculpts and renders.',
    cover: '/projects/sentinel/cover.webp',
    coverAvif: '/projects/sentinel/cover.avif',
    coverBlur: '/projects/sentinel/cover.blur.webp',
    gallery: [
      {
        src: '/projects/sentinel/render-01.webp',
        avif: '/projects/sentinel/render-01.avif',
        blur: '/projects/sentinel/render-01.blur.webp',
        alt: 'Sentinel — close-up visor and plating study',
        caption: '01 — Visor & surface detail',
      },
      {
        src: '/projects/sentinel/render-02.webp',
        avif: '/projects/sentinel/render-02.avif',
        blur: '/projects/sentinel/render-02.blur.webp',
        alt: 'Sentinel — form and proportion breakdown',
        caption: '02 — Form & proportion study',
      },
    ],
    year: 2026,
    software: ['Blender', 'Sculpting', 'Shader Nodes'],
    role: 'Demonstration Concept · Character Art',
    process: [
      {
        number: '01',
        title: 'Silhouette First',
        description: 'Blocking the helmet profile so the character reads clearly before any surface detail.',
      },
      {
        number: '02',
        title: 'Panel Separation',
        description: 'Introducing bevels, seams and layered plating to break up the large dark forms.',
      },
      {
        number: '03',
        title: 'Emissive Focal Point',
        description: 'Balancing the visor glow against a soft rim light to define the final mood.',
      },
    ],
    isDemo: true,
    layout: 'tall',
  },
  {
    id: 'obsidian-acoustic',
    title: 'Obsidian Acoustic',
    category: 'Product Visualization',
    description: 'A sculptural audio object in matte black alloy and brushed metal under studio rim light.',
    story:
      'A clean product visualization study exploring silhouette, bevel quality and controlled specular highlights. Soft amber rim lighting separates the dark object from the dark background while preserving a premium, minimal studio mood. Placeholder concept for a future personal product render.',
    cover: '/projects/obsidian-acoustic/cover.webp',
    coverAvif: '/projects/obsidian-acoustic/cover.avif',
    coverBlur: '/projects/obsidian-acoustic/cover.blur.webp',
    gallery: [
      {
        src: '/projects/obsidian-acoustic/render-01.webp',
        avif: '/projects/obsidian-acoustic/render-01.avif',
        blur: '/projects/obsidian-acoustic/render-01.blur.webp',
        alt: 'Obsidian Acoustic — driver and material close-up',
        caption: '01 — Surface & material detail',
      },
      {
        src: '/projects/obsidian-acoustic/render-02.webp',
        avif: '/projects/obsidian-acoustic/render-02.avif',
        blur: '/projects/obsidian-acoustic/render-02.blur.webp',
        alt: 'Obsidian Acoustic — studio rim light study',
        caption: '02 — Studio rim light study',
      },
    ],
    year: 2026,
    software: ['Blender', 'Cycles', 'HDRI Lighting'],
    role: 'Demonstration Concept · Product Visualization',
    process: [
      {
        number: '01',
        title: 'Silhouette & Bevels',
        description: 'Refining the cylindrical profile and edge highlights that carry the product read.',
      },
      {
        number: '02',
        title: 'Material Definition',
        description: 'Contrasting matte black alloy with brushed metal and a subtle emissive indicator.',
      },
      {
        number: '03',
        title: 'Studio Lighting',
        description: 'Using narrow rim strips to carve the object out of a deep charcoal background.',
      },
    ],
    isDemo: true,
    layout: 'square',
  },
  {
    id: 'parametric-flow',
    title: 'Parametric Flow',
    category: '3D Modelling',
    description: 'An abstract study of sweeping ribbons, curvature and procedural surface rhythm.',
    story:
      'An exploration in form and repetition: layered curves build a fluid, sculptural silhouette that shifts from shadow into a warm highlighted edge. Created as a placeholder example of a modelling and geometry showcase.',
    cover: '/projects/parametric-flow/cover.webp',
    coverAvif: '/projects/parametric-flow/cover.avif',
    coverBlur: '/projects/parametric-flow/cover.blur.webp',
    gallery: [
      {
        src: '/projects/parametric-flow/render-01.webp',
        avif: '/projects/parametric-flow/render-01.avif',
        blur: '/projects/parametric-flow/render-01.blur.webp',
        alt: 'Parametric Flow — sculptural ribbon close-up',
        caption: '01 — Curve rhythm & surface flow',
      },
      {
        src: '/projects/parametric-flow/render-02.webp',
        avif: '/projects/parametric-flow/render-02.avif',
        blur: '/projects/parametric-flow/render-02.blur.webp',
        alt: 'Parametric Flow — lighting study',
        caption: '02 — Rim light & material response',
      },
    ],
    year: 2026,
    software: ['Blender', 'Geometry Nodes', 'Cycles'],
    role: 'Demonstration Concept · 3D Modelling',
    process: [
      {
        number: '01',
        title: 'Curve Language',
        description: 'Designing a single expressive arc and repeating it with progressive variation.',
      },
      {
        number: '02',
        title: 'Rhythm & Density',
        description: 'Tuning spacing and thickness so the structure feels fluid rather than mechanical.',
      },
      {
        number: '03',
        title: 'Edge Lighting',
        description: 'Letting a warm grazing light reveal the curvature against deep shadow.',
      },
    ],
    isDemo: true,
    layout: 'wide',
  },
  {
    id: 'kinetic-orbit',
    title: 'Kinetic Orbit',
    category: 'Animation',
    description: 'A motion test where metallic fragments circle a luminous core in weighted arcs.',
    story:
      'A kinetic animation frame studying timing, orbital spacing and visual energy. Floating shards and light trails imply movement in a single still, standing in for a future animation or showreel breakdown.',
    cover: '/projects/kinetic-orbit/cover.webp',
    coverAvif: '/projects/kinetic-orbit/cover.avif',
    coverBlur: '/projects/kinetic-orbit/cover.blur.webp',
    gallery: [
      {
        src: '/projects/kinetic-orbit/render-01.webp',
        avif: '/projects/kinetic-orbit/render-01.avif',
        blur: '/projects/kinetic-orbit/render-01.blur.webp',
        alt: 'Kinetic Orbit — core and shard motion framing',
        caption: '01 — Keyframe / motion study',
      },
      {
        src: '/projects/kinetic-orbit/render-02.webp',
        avif: '/projects/kinetic-orbit/render-02.avif',
        blur: '/projects/kinetic-orbit/render-02.blur.webp',
        alt: 'Kinetic Orbit — wide cinematic framing',
        caption: '02 — Wide cinematic framing',
      },
    ],
    year: 2026,
    software: ['Blender', 'Keyframing', 'Motion Blur'],
    role: 'Demonstration Concept · Animation',
    process: [
      {
        number: '01',
        title: 'Orbital Paths',
        description: 'Setting up concentric arcs with varied speeds to establish weighted motion.',
      },
      {
        number: '02',
        title: 'Timing & Easing',
        description: 'Offsetting shard rotation so movement feels organic rather than uniform.',
      },
      {
        number: '03',
        title: 'Motion Blur',
        description: 'Using shutter angle and a luminous core to sell energy in a still frame.',
      },
    ],
    isDemo: true,
    layout: 'square',
  },
  {
    id: 'ember-field',
    title: 'Ember Field',
    category: 'VFX',
    description: 'Volumetric smoke and glowing ember particles suspended in a dark void.',
    story:
      'A visual effects study combining soft volumetric plumes with fine luminous sparks. The piece focuses on atmosphere, particle scale variation and selective warm illumination. Placeholder for future simulation and compositing work.',
    cover: '/projects/ember-field/cover.webp',
    coverAvif: '/projects/ember-field/cover.avif',
    coverBlur: '/projects/ember-field/cover.blur.webp',
    gallery: [
      {
        src: '/projects/ember-field/render-01.webp',
        avif: '/projects/ember-field/render-01.avif',
        blur: '/projects/ember-field/render-01.blur.webp',
        alt: 'Ember Field — smoke and spark detail',
        caption: '01 — Smoke & ember pass',
      },
      {
        src: '/projects/ember-field/render-02.webp',
        avif: '/projects/ember-field/render-02.avif',
        blur: '/projects/ember-field/render-02.blur.webp',
        alt: 'Ember Field — warm light study',
        caption: '02 — Selective lighting reference',
      },
    ],
    year: 2026,
    software: ['Blender', 'Particles', 'Compositing'],
    role: 'Demonstration Concept · VFX',
    process: [
      {
        number: '01',
        title: 'Volume Base',
        description: 'Building soft, low-contrast smoke forms that hold depth without clutter.',
      },
      {
        number: '02',
        title: 'Spark Distribution',
        description: 'Mixing particle sizes and opacity so the embers feel naturally dispersed.',
      },
      {
        number: '03',
        title: 'Compositing',
        description: 'Layering glow, vignette and gentle grain to unify the frame.',
      },
    ],
    isDemo: true,
    layout: 'wide',
  },
  {
    id: 'quiet-corridor',
    title: 'Quiet Corridor',
    category: 'Environment Design',
    description: 'A brutalist interior corridor cut by linear amber light and deep perspective.',
    story:
      'An architectural environment study using one-point perspective, ribbed concrete and restrained light strips to build depth and stillness. Demonstration concept showing how architectural work will appear in this portfolio.',
    cover: '/projects/quiet-corridor/cover.webp',
    coverAvif: '/projects/quiet-corridor/cover.avif',
    coverBlur: '/projects/quiet-corridor/cover.blur.webp',
    gallery: [
      {
        src: '/projects/quiet-corridor/render-01.webp',
        avif: '/projects/quiet-corridor/render-01.avif',
        blur: '/projects/quiet-corridor/render-01.blur.webp',
        alt: 'Quiet Corridor — perspective detail',
        caption: '01 — One-point perspective',
      },
      {
        src: '/projects/quiet-corridor/render-02.webp',
        avif: '/projects/quiet-corridor/render-02.avif',
        blur: '/projects/quiet-corridor/render-02.blur.webp',
        alt: 'Quiet Corridor — structural breakdown',
        caption: '02 — Structural breakdown',
      },
    ],
    year: 2026,
    software: ['Blender', 'Cycles', 'Volumetrics'],
    role: 'Demonstration Concept · Environment Design',
    process: [
      {
        number: '01',
        title: 'Perspective Grid',
        description: 'Locking the camera to a single vanishing point for architectural calm.',
      },
      {
        number: '02',
        title: 'Light Strips',
        description: 'Tracing the corridor edges with thin warm lines to describe depth.',
      },
      {
        number: '03',
        title: 'Surface Restraint',
        description: 'Keeping the concrete dark and matte so the light carries the composition.',
      },
    ],
    isDemo: true,
    layout: 'tall',
  },
  {
    id: 'monolith-study',
    title: 'Monolith Study',
    category: '3D Modelling',
    description: 'A geometric breakdown of form, edges and controlled surface response.',
    story:
      'A technical modelling study focusing on clean edge flow, material separation and the way light defines geometry. Included as a placeholder example of a process or breakdown entry.',
    cover: '/projects/monolith-study/cover.webp',
    coverAvif: '/projects/monolith-study/cover.avif',
    coverBlur: '/projects/monolith-study/cover.blur.webp',
    gallery: [
      {
        src: '/projects/monolith-study/render-01.webp',
        avif: '/projects/monolith-study/render-01.avif',
        blur: '/projects/monolith-study/render-01.blur.webp',
        alt: 'Monolith Study — topology view',
        caption: '01 — Wireframe / topology view',
      },
      {
        src: '/projects/monolith-study/render-02.webp',
        avif: '/projects/monolith-study/render-02.avif',
        blur: '/projects/monolith-study/render-02.blur.webp',
        alt: 'Monolith Study — lit material view',
        caption: '02 — Lit material view',
      },
    ],
    year: 2026,
    software: ['Blender', 'Hard-Surface Modelling', 'Cycles'],
    role: 'Demonstration Concept · 3D Modelling',
    process: [
      {
        number: '01',
        title: 'Edge Flow',
        description: 'Building clean, quad-based geometry with deliberate bevel support loops.',
      },
      {
        number: '02',
        title: 'Topology Review',
        description: 'Inspecting the wireframe to verify even density and deformation readiness.',
      },
      {
        number: '03',
        title: 'Material Pass',
        description: 'Testing roughness and rim response to confirm the form reads in final lighting.',
      },
    ],
    isDemo: true,
    layout: 'square',
  },
]

export const getProjectById = (id: string) => projects.find((project) => project.id === id)

/** Returns previous/next projects in circular order for case-study navigation. */
export function getAdjacentProjects(id: string) {
  const index = projects.findIndex((project) => project.id === id)
  if (index === -1) return { previous: null, next: null }
  return {
    previous: projects[(index - 1 + projects.length) % projects.length],
    next: projects[(index + 1) % projects.length],
  }
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  TEMPLATE — DUPLICATE THIS ENTRY TO ADD YOUR OWN BLENDER PROJECT
 * ═══════════════════════════════════════════════════════════════════════════
 *  1. Create public/projects/my-new-project/
 *  2. Save cover.webp, render-01.webp, render-02.webp (optional: .avif, animation.mp4)
 *  3. Copy the object below into the `projects` array above, change `id`, `title`,
 *     paths and text, and remove `isDemo: true`.
 *
 *  See README.md for the complete step-by-step guide.
 */
export const EXAMPLE_PROJECT: Project = {
  id: 'my-new-project', // URL-safe slug -> #/project/my-new-project
  title: 'My New Project',
  category: 'Environment Design', // must match one of ProjectCategory
  description: 'A short one-line hook shown on the gallery card.',
  story:
    'A detailed description of the idea, references, modelling approach, materials, lighting and what you learned while making this piece.',
  cover: '/projects/my-new-project/cover.webp',
  coverAvif: '/projects/my-new-project/cover.avif', // optional
  coverBlur: '/projects/my-new-project/cover.blur.webp', // optional
  gallery: [
    {
      src: '/projects/my-new-project/render-01.webp',
      avif: '/projects/my-new-project/render-01.avif', // optional
      blur: '/projects/my-new-project/render-01.blur.webp', // optional
      alt: 'Describe what is visible in this render',
      caption: '01 — Final render',
    },
    {
      src: '/projects/my-new-project/render-02.webp',
      alt: 'Describe this angle or breakdown',
      caption: '02 — Lighting / geometry breakdown',
    },
  ],
  videoUrl: '/projects/my-new-project/animation.mp4', // optional: local MP4, YouTube or Vimeo URL
  videoPoster: '/projects/my-new-project/cover.webp', // optional
  year: 2026,
  software: ['Blender', 'Cycles'],
  role: 'Modeling, Texturing, Lighting & Rendering',
  externalLink: 'https://your-site.com/project', // optional
  artstationUrl: 'https://www.artstation.com/your-username', // optional
  sketchfabUrl: 'https://sketchfab.com/your-username', // optional
  youtubeUrl: 'https://www.youtube.com/watch?v=...', // optional
  process: [
    { number: '01', title: 'Concept', description: 'References, mood and composition.' },
    { number: '02', title: 'Build', description: 'Modelling, sculpting and materials.' },
    { number: '03', title: 'Final Frame', description: 'Lighting, render and colour pass.' },
  ],
  isDemo: true, // <- remove this line for your own finished work
  layout: 'wide', // wide | tall | square | cinema
}
