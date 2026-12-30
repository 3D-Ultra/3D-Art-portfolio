/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  CENTRAL PROJECT DATA FILE
 * ═══════════════════════════════════════════════════════════════════════════
 *  Add, remove or reorder projects here — the gallery, filters and project
 *  detail modal update automatically.
 *
 *  HOW TO ADD YOUR OWN BLENDER RENDERS:
 *  1. Export your render as .webp or .jpg and place it in public/images/
 *  2. Set `thumbnail` to '/images/your-render.webp'
 *  3. Add extra angles/breakdowns to `gallery`
 *  4. Set `isDemo: false` (or remove the flag) so the DEMO badge disappears
 *
 *  Images starting with '/images/' are served from public/images/.
 *  You can also use full https:// URLs if you host renders externally.
 */

export type ProjectCategory =
  | '3D Modelling'
  | 'Animation'
  | 'Environment Design'
  | 'Product Visualization'
  | 'Character Art'
  | 'VFX'

export interface GalleryImage {
  src: string
  alt: string
  caption: string
}

export interface Project {
  id: string
  title: string
  category: ProjectCategory
  /** Short line shown on the card */
  description: string
  /** Longer text shown in the detail view */
  story: string
  thumbnail: string
  gallery: GalleryImage[]
  tools: string[]
  /** Label such as 'Personal study', 'Concept', 'Demo' */
  type: string
  /** Clearly marks placeholder/demonstration projects */
  isDemo?: boolean
  /** Optional wide feature card */
  featured?: boolean
}

export const CATEGORIES = [
  'All Projects',
  '3D Modelling',
  'Animation',
  'Environment Design',
  'Product Visualization',
  'Character Art',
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
      'An atmospheric environment study focused on scale, contrast and a single strong light source. The narrow orange aperture acts as the visual anchor, guiding the eye through negative space and across the reflective floor. A demonstration concept created to showcase how personal Blender environments will be presented here.',
    thumbnail: '/images/project-monolith.svg',
    gallery: [
      {
        src: '/images/project-monolith.svg',
        alt: 'The Threshold — wide environment render',
        caption: '01 — Final composition / lighting',
      },
      {
        src: '/images/detail-wireframe.svg',
        alt: 'The Threshold — geometry breakdown',
        caption: '02 — Geometry & blockout breakdown',
      },
      {
        src: '/images/detail-lighting.svg',
        alt: 'The Threshold — rim lighting study',
        caption: '03 — Material & rim light study',
      },
    ],
    tools: ['Blender', 'Cycles', 'Compositing'],
    type: 'Demo Concept · Environment',
    isDemo: true,
    featured: true,
  },
  {
    id: 'obsidian-acoustic',
    title: 'Obsidian Acoustic',
    category: 'Product Visualization',
    description: 'A sculptural audio object in matte black alloy and brushed metal under studio rim light.',
    story:
      'A clean product visualization study exploring silhouette, bevel quality and controlled specular highlights. Soft amber rim lighting separates the dark object from the dark background while preserving a premium, minimal studio mood. Placeholder concept for a future personal product render.',
    thumbnail: '/images/project-product.svg',
    gallery: [
      {
        src: '/images/project-product.svg',
        alt: 'Obsidian Acoustic — hero product render',
        caption: '01 — Hero product shot',
      },
      {
        src: '/images/detail-lighting.svg',
        alt: 'Obsidian Acoustic — surface detail',
        caption: '02 — Surface & material detail',
      },
    ],
    tools: ['Blender', 'Cycles', 'HDRI Lighting'],
    type: 'Demo Concept · Product',
    isDemo: true,
  },
  {
    id: 'sentinel',
    title: 'Sentinel',
    category: 'Character Art',
    description: 'A weathered sci-fi helmet bust with a glowing visor and layered ceramic plating.',
    story:
      'A character-focused bust study built around silhouette clarity, panel separation and a single emissive focal point. The warm visor glow contrasts against dark brushed materials to create an immediately readable form. Demonstration concept — replace with your own character sculpts and renders.',
    thumbnail: '/images/project-character.svg',
    gallery: [
      {
        src: '/images/project-character.svg',
        alt: 'Sentinel — three-quarter character bust',
        caption: '01 — Three-quarter studio view',
      },
      {
        src: '/images/detail-wireframe.svg',
        alt: 'Sentinel — form breakdown',
        caption: '02 — Form & proportion study',
      },
    ],
    tools: ['Blender', 'Sculpting', 'Shader Nodes'],
    type: 'Demo Concept · Character',
    isDemo: true,
  },
  {
    id: 'parametric-flow',
    title: 'Parametric Flow',
    category: '3D Modelling',
    description: 'An abstract study of sweeping ribbons, curvature and procedural surface rhythm.',
    story:
      'An exploration in form and repetition: layered curves build a fluid, sculptural silhouette that shifts from shadow into a warm highlighted edge. Created as a placeholder example of a modelling and geometry showcase.',
    thumbnail: '/images/project-sculpt.svg',
    gallery: [
      {
        src: '/images/project-sculpt.svg',
        alt: 'Parametric Flow — sculptural study',
        caption: '01 — Final sculptural form',
      },
      {
        src: '/images/detail-wireframe.svg',
        alt: 'Parametric Flow — mesh structure',
        caption: '02 — Curve & mesh structure',
      },
    ],
    tools: ['Blender', 'Geometry Nodes', 'Cycles'],
    type: 'Demo Concept · Modelling',
    isDemo: true,
  },
  {
    id: 'kinetic-orbit',
    title: 'Kinetic Orbit',
    category: 'Animation',
    description: 'A motion test where metallic fragments circle a luminous core in weighted arcs.',
    story:
      'A kinetic animation frame studying timing, orbital spacing and visual energy. Floating shards and light trails imply movement in a single still, standing in for a future animation or showreel breakdown.',
    thumbnail: '/images/project-animation.svg',
    gallery: [
      {
        src: '/images/project-animation.svg',
        alt: 'Kinetic Orbit — animation frame',
        caption: '01 — Keyframe / motion study',
      },
      {
        src: '/images/showreel-poster.svg',
        alt: 'Kinetic Orbit — wide framing',
        caption: '02 — Wide cinematic framing',
      },
    ],
    tools: ['Blender', 'Keyframing', 'Motion Blur'],
    type: 'Demo Concept · Motion',
    isDemo: true,
  },
  {
    id: 'ember-field',
    title: 'Ember Field',
    category: 'VFX',
    description: 'Volumetric smoke and glowing ember particles suspended in a dark void.',
    story:
      'A visual effects study combining soft volumetric plumes with fine luminous sparks. The piece focuses on atmosphere, particle scale variation and selective warm illumination. Placeholder for future simulation and compositing work.',
    thumbnail: '/images/project-vfx.svg',
    gallery: [
      {
        src: '/images/project-vfx.svg',
        alt: 'Ember Field — smoke and sparks',
        caption: '01 — Smoke & ember pass',
      },
      {
        src: '/images/detail-lighting.svg',
        alt: 'Ember Field — light study',
        caption: '02 — Lighting reference',
      },
    ],
    tools: ['Blender', 'Particles', 'Compositing'],
    type: 'Demo Concept · VFX',
    isDemo: true,
  },
  {
    id: 'quiet-corridor',
    title: 'Quiet Corridor',
    category: 'Environment Design',
    description: 'A brutalist interior corridor cut by linear amber light and deep perspective.',
    story:
      'An architectural environment study using one-point perspective, ribbed concrete and restrained light strips to build depth and stillness. Demonstration concept showing how architectural work will appear in this portfolio.',
    thumbnail: '/images/project-interior.svg',
    gallery: [
      {
        src: '/images/project-interior.svg',
        alt: 'Quiet Corridor — interior perspective',
        caption: '01 — One-point perspective',
      },
      {
        src: '/images/detail-wireframe.svg',
        alt: 'Quiet Corridor — structural study',
        caption: '02 — Structural breakdown',
      },
    ],
    tools: ['Blender', 'Cycles', 'Volumetrics'],
    type: 'Demo Concept · Interior',
    isDemo: true,
  },
  {
    id: 'monolith-study',
    title: 'Monolith Study',
    category: '3D Modelling',
    description: 'A geometric breakdown of form, edges and controlled surface response.',
    story:
      'A technical modelling study focusing on clean edge flow, material separation and the way light defines geometry. Included as a placeholder example of a process or breakdown entry.',
    thumbnail: '/images/detail-wireframe.svg',
    gallery: [
      {
        src: '/images/detail-wireframe.svg',
        alt: 'Monolith Study — wireframe view',
        caption: '01 — Wireframe / topology view',
      },
      {
        src: '/images/detail-lighting.svg',
        alt: 'Monolith Study — lit material view',
        caption: '02 — Lit material view',
      },
    ],
    tools: ['Blender', 'Hard-Surface Modelling', 'Cycles'],
    type: 'Demo Concept · Breakdown',
    isDemo: true,
  },
]

export const getProjectById = (id: string) => projects.find((p) => p.id === id)
