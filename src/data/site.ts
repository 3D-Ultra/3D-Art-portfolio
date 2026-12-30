/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  CENTRAL PERSONAL INFORMATION FILE
 * ═══════════════════════════════════════════════════════════════════════════
 *  Edit this single file to update your bio, social links, email, showreel,
 *  skills, software, process and timeline. No component edits are required.
 *
 *  Leave `href` / `email` / `videoUrl` as '' until you have your real links —
 *  the site will display an honest "add your link" state instead of a dead link.
 */

export interface SocialLink {
  id: string
  label: string
  /** Full URL including https:// — leave '' until configured */
  href: string
  handle?: string
}

export interface JourneyStep {
  phase: string
  title: string
  description: string
}

export interface ProcessStep {
  number: string
  title: string
  description: string
  detail: string
}

export const site = {
  brand: {
    name: 'NILANSHU',
    monogram: 'N.',
    headlineLineOne: 'IMAGINATION',
    headlineLineTwo: 'BUILT IN 3D.',
    headline: 'IMAGINATION BUILT IN 3D.',
    subtitle: '3D Artist / Digital Creator / Visual Storyteller',
    intro: 'Turning imagination into immersive visual experiences.',
    location: 'Independent 3D Artist',
    status: 'Open to learning, collaborating & creating',
  },

  introSection: {
    eyebrow: '01 / Introduction',
    heading: 'BEYOND THE IMAGINATION.',
    lead: "I'm an aspiring 3D artist passionate about building immersive worlds, creating detailed models and bringing ideas to life through 3D art.",
    secondary:
      'Every project is an exploration — of form, light, mood and the small details that make a digital world feel alive. My focus is on growing a body of original work rooted in craft, curiosity and cinematic composition.',
    artwork: '/images/intro-art.webp',
    artworkAvif: '/images/intro-art.avif',
    artworkBlur: '/images/intro-art.blur.webp',
    artworkCaption: 'Light, form & atmosphere — visual direction study (demo artwork)',
  },

  /**
   * EDIT YOUR EMAIL HERE.
   * Example: 'you@yourdomain.com'
   * Leave as '' to show the editable placeholder state.
   */
  email: '',

  socials: {
    github: {
      id: 'github',
      label: 'GitHub',
      href: '', // e.g. 'https://github.com/your-username'
      handle: 'Add your GitHub URL in src/data/site.ts',
    },
    artstation: {
      id: 'artstation',
      label: 'ArtStation',
      href: '', // e.g. 'https://www.artstation.com/your-username'
      handle: 'Add your ArtStation URL in src/data/site.ts',
    },
    instagram: {
      id: 'instagram',
      label: 'Instagram',
      href: '', // e.g. 'https://www.instagram.com/your-username'
      handle: 'Add your Instagram URL in src/data/site.ts',
    },
    youtube: {
      id: 'youtube',
      label: 'YouTube',
      href: '', // e.g. 'https://www.youtube.com/@your-channel'
      handle: 'Add your YouTube URL in src/data/site.ts',
    },
  } satisfies Record<string, SocialLink>,

  about: {
    eyebrow: '01 / About',
    title: 'BUILDING WORLDS, ONE DETAIL AT A TIME.',
    lead: "I'm an aspiring 3D artist passionate about creating immersive environments, detailed 3D models and cinematic visual experiences. I enjoy experimenting with modelling, materials, lighting, animation and visual storytelling. I'm constantly learning and pushing my creative boundaries.",
    secondary:
      'Every project is an exploration — of form, light, mood and the small details that make a digital world feel alive. My focus is on growing a body of original work rooted in craft, curiosity and cinematic composition.',
    portrait: '/images/profile.webp',
    portraitAvif: '/images/profile.avif',
    portraitBlur: '/images/profile.blur.webp',
    portraitAlt: 'Atmospheric 3D studio portrait placeholder representing Nilanshu',
    interests: [
      '3D Modelling',
      '3D Animation',
      'Environment Design',
      'Character Creation',
      'Product Visualization',
      'Texturing & Materials',
      'Lighting & Rendering',
      'Visual Effects (VFX)',
    ],
    /** Learning journey only — no invented jobs, clients or awards. */
    journey: [
      {
        phase: 'Origin',
        title: 'First steps into 3D',
        description: 'Discovered Blender and began exploring modelling, shapes and the freedom of building something from nothing.',
      },
      {
        phase: 'Craft',
        title: 'Materials, light & composition',
        description: 'Moved beyond geometry into shaders, texturing, lighting setups and cinematic framing.',
      },
      {
        phase: 'Expansion',
        title: 'Environments, characters & motion',
        description: 'Started combining environment design, character work, animation and visual effects into complete scenes.',
      },
      {
        phase: 'Now',
        title: 'Continuously evolving',
        description: 'Refining workflows, learning Unreal Engine and building an original portfolio of visual experiences.',
      },
    ] satisfies JourneyStep[],
  },

  skills: [
    '3D Modelling',
    'Sculpting',
    'Texturing',
    'Lighting',
    'Rendering',
    'Animation',
    'Environment Design',
    'VFX',
  ],

  software: [
    {
      name: 'Blender',
      role: 'Primary 3D Suite',
      note: 'Modelling, sculpting, shading, animation, lighting & rendering',
    },
    {
      name: 'DaVinci Resolve',
      role: 'Editing & Colour',
      note: 'Compositing, colour grading & final cut assembly',
    },
    {
      name: 'Unreal Engine',
      role: 'Currently Learning',
      note: 'Real-time environments, lighting & look development',
    },
  ],

  process: [
    {
      number: '01',
      title: 'Concept and Research',
      description: 'Gathering references, defining mood and shaping the story before a single polygon is placed.',
      detail: 'Moodboards · silhouette studies · visual references',
    },
    {
      number: '02',
      title: 'Modelling and Sculpting',
      description: 'Building forms with clean topology, proportion and intentional detail from blockout to final mesh.',
      detail: 'Blockout · hard-surface & organic forms · retopology',
    },
    {
      number: '03',
      title: 'Materials and Texturing',
      description: 'Developing surface character through procedural shaders, UVs, roughness variation and wear.',
      detail: 'UV unwrapping · PBR materials · shader experiments',
    },
    {
      number: '04',
      title: 'Lighting and Composition',
      description: 'Using light, value and camera to guide the eye and establish a cinematic atmosphere.',
      detail: 'Key & rim light · volumetric depth · framing',
    },
    {
      number: '05',
      title: 'Animation and Rendering',
      description: 'Bringing scenes to life with motion, then dialling in samples, colour and final render quality.',
      detail: 'Camera movement · simulation · Cycles / Eevee',
    },
    {
      number: '06',
      title: 'Final Editing',
      description: 'Assembly, grading and sound to turn renders into a cohesive piece of visual storytelling.',
      detail: 'Editing · colour grade · compositing · export',
    },
  ] satisfies ProcessStep[],

  heroArt: {
    image: '/images/hero.webp',
    avif: '/images/hero.avif',
    blur: '/images/hero.blur.webp',
    alt: 'Cinematic 3D monolith lit by a warm amber shaft — demonstration artwork',
  },

  showreel: {
    /**
     * ADD YOUR SHOWREEL HERE.
     * Supports:
     *  - A direct video file in public/videos/, e.g. '/videos/showreel.mp4'
     *  - A YouTube watch / youtu.be / embed URL
     *  - A Vimeo URL
     * Leave '' to display the animated placeholder preview.
     */
    videoUrl: '',
    poster: '/images/showreel-poster.webp',
    posterAvif: '/images/showreel-poster.avif',
    posterBlur: '/images/showreel-poster.blur.webp',
    title: 'ANIMATION & VISUAL REEL',
    caption: 'A curated look at motion, lighting and world-building experiments.',
    placeholderNote: 'Demo preview — replace with your own animation showreel in src/data/site.ts',
  },

  footerNote: 'Designed & built for Nilanshu. Demo artwork shown until personal renders are added.',
} as const

export const configuredSocials = Object.values(site.socials).filter((s) => Boolean(s.href.trim()))
