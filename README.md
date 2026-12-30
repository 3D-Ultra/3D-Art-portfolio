# NILANSHU — Imagination Built in 3D

A cinematic, art-directed portfolio for **NILANSHU — 3D Artist / Visual Creator**, built with **React + Vite + TypeScript + Tailwind CSS + Framer Motion**, featuring a real interactive 360° guitar model rendered live in the browser with `@google/model-viewer`.

> **Important — demonstration content:** Every project card, render, poster and breakdown shown out of the box is explicitly labelled **Demo Concept / Demo Artwork**. None of these are presented as finished personal projects, clients, awards, skill percentages or professional experience. Replace them with your own Blender work whenever you're ready.

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173/
npm run build      # type-check + production bundle in dist/
npm run preview    # serve the built site locally
npm run lint       # static checks
npm run test:smoke      # end-to-end smoke test (needs npm run dev or preview running)
npm run test:viewer     # interactive 3D viewer test (real orbit, zoom, fullscreen, lazy load, fallback)
npm run test:responsive # typography / overflow regression across 320 → 2560 px
```

**Helper scripts for your artwork & 3D:**

```bash
npm run optimize:art   # converts PNG/JPG renders in public/projects/ to WebP + AVIF + blur placeholders
npm run art:build      # regenerates the included demonstration WebP/AVIF plates from SVG masters
npm run optimize:model # re-optimises the guitar GLB from art-source/models/guitar-original.glb
npm run env:build      # regenerates the procedural warm studio HDR environment (512×256)
```

---

## Where everything lives

You do **not** need to edit any React component to add your work or personalise the site.

| What | File / folder |
| --- | --- |
| **All project data** (titles, descriptions, images, video, links, software, year, role) | `src/data/projects.ts` |
| **Your project folders** (cover, renders, animation) | `public/projects/<project-slug>/` |
| **All 3D model data** (GLB path, camera, lighting, software, category, year, description, links, stats) | `src/data/models.ts` |
| **3D model files** (optimised GLB, HDR environments, static poster) | `public/models/`, `public/images/guitar-poster.*` |
| Original Blender exports kept for re-optimisation | `art-source/models/` |
| Reusable interactive viewer component | `src/components/ModelViewer.tsx` |
| Name, hero headline, intro, bio, interests, skills, software, process, showreel, email, socials | `src/data/site.ts` |
| Site-wide artwork (hero, intro plate, showreel poster) | `public/images/` |
| Colours, fonts, grain, animation utilities | `src/styles/index.css` |
| Deployment workflow | `.github/workflows/deploy.yml` |
| One-click artwork optimisation | `scripts/optimize-renders.mjs` |

---

## 1. Add your own Blender project (step by step)

### Step 1 — Create a folder for the project

Use a short, URL-safe slug (letters, numbers, hyphens). This slug becomes the project's detail URL: `#/project/<slug>`.

```text
public/
  projects/
    my-first-render/
      cover.webp
      cover.avif              ← optional, smaller alternative
      cover.blur.webp         ← optional, tiny blur-up placeholder
      render-01.webp
      render-02.webp
      animation.mp4           ← optional turntable / animation
    another-project/
      cover.webp
      render-01.webp
```

**Recommended specs**

| Asset | Recommendation |
| --- | --- |
| Cover image | 1600–2000 px wide, WebP quality ~82 or AVIF quality ~55, under ~400 KB |
| Gallery renders | 1400–1800 px wide, WebP or AVIF |
| Animation | H.264 MP4 (or WebM), 1080p, a few seconds to a few minutes |
| Aspect ratios | Any — the gallery adapts via the `layout` field |

**Fastest way to optimise exports:** save your Blender renders as PNG/JPG inside `public/projects/my-first-render/`, then run `npm run optimize:art`. It creates `.webp`, `.avif` and `.blur.webp` automatically while keeping your originals. You can also target a single file: `node scripts/optimize-renders.mjs public/projects/my-first-render/cover.png`.

### Step 2 — Duplicate the example entry in `src/data/projects.ts`

At the bottom of `src/data/projects.ts` is an exported `EXAMPLE_PROJECT` template. Copy the object into the `projects` array near the top of the file and fill in your details:

```ts
{
  id: 'my-first-render',                    // MUST match the folder name
  title: 'My First Render',
  category: 'Environment Design',           // see categories below
  description: 'A short hook shown on the gallery card.',
  story: 'A detailed breakdown of the idea, modelling, materials, lighting and render.',
  cover: '/projects/my-first-render/cover.webp',
  coverAvif: '/projects/my-first-render/cover.avif',       // optional
  coverBlur: '/projects/my-first-render/cover.blur.webp',  // optional
  gallery: [
    {
      src: '/projects/my-first-render/render-01.webp',
      avif: '/projects/my-first-render/render-01.avif',    // optional
      blur: '/projects/my-first-render/render-01.blur.webp', // optional
      alt: 'Describe what is visible in the render',
      caption: '01 — Final render',
    },
  ],
  videoUrl: '/projects/my-first-render/animation.mp4',     // optional
  videoPoster: '/projects/my-first-render/cover.webp',     // optional
  year: 2026,
  software: ['Blender', 'Cycles'],
  role: 'Modelling, Texturing, Lighting & Rendering',
  externalLink: 'https://...',                             // optional
  artstationUrl: 'https://www.artstation.com/...',         // optional
  sketchfabUrl: 'https://sketchfab.com/...',               // optional
  youtubeUrl: 'https://www.youtube.com/watch?v=...',       // optional
  process: [                                               // optional case-study breakdown
    { number: '01', title: 'Concept', description: 'References and mood.' },
    { number: '02', title: 'Build', description: 'Modelling and shading.' },
    { number: '03', title: 'Final Frame', description: 'Lighting and render.' },
  ],
  // isDemo: true,   // REMOVE this line — it is only for demonstration projects!
  layout: 'wide',    // 'wide' | 'tall' | 'square' | 'cinema'
}
```

### Step 3 — Save and refresh

The gallery, category counts, filters, case-study route, fullscreen image lightbox, previous/next navigation and contact links all update automatically.

**Fields at a glance**

| Field | Required | Notes |
| --- | --- | --- |
| `id` | Yes | URL-safe slug matching the folder in `public/projects/` |
| `title`, `category`, `description`, `story` | Yes | Card hook vs. detailed case-study text |
| `cover` | Yes | Main card and hero image |
| `gallery` | Yes | Array of `{ src, alt, caption, avif?, blur? }` |
| `year`, `software`, `role` | Yes | Shown in the case-study metadata bar |
| `videoUrl` | No | Local `.mp4`/`.webm`, YouTube or Vimeo URL |
| `externalLink`, `artstationUrl`, `sketchfabUrl`, `youtubeUrl` | No | Only configured links are displayed |
| `process` | No | Project-specific creative breakdown; falls back to general workflow |
| `isDemo` | Demo only | Shows the "Demo Concept" badge; remove for your own work |
| `layout` | No | Aspect hint: `wide` (16:10), `tall` (4:5), `square` (5:4), `cinema` (21:10) |

### Categories

Valid values for `category`: `3D Modelling`, `Character Art`, `Environment Design`, `Animation`, `Product Visualization`, `VFX`. The `All` filter is generated automatically from `CATEGORIES` in `src/data/projects.ts`.

---

## 2. Add your showreel

In `src/data/site.ts`, set `site.showreel.videoUrl` to any of:

```ts
videoUrl: '/videos/showreel.mp4',                       // local file in public/videos/
videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID',   // YouTube (privacy-enhanced embed)
videoUrl: 'https://youtu.be/VIDEO_ID',                  // short YouTube link
videoUrl: 'https://vimeo.com/123456789',                // Vimeo
```

Optionally set `poster`, `posterAvif` and `posterBlur` to a custom thumbnail (defaults to `/images/showreel-poster.webp`). Clicking the showreel opens a fullscreen-capable player; leaving `videoUrl: ''` shows an honest "Showreel Coming Soon" state.

Animations can also live on individual projects via `videoUrl` on a project entry.

---

## 3. Add or edit a 3D model (interactive "Explore in 3D" section)

The **Explore in 3D** section (`#explore-3d`, nav item **3D**) shows a real Blender-exported `.glb` model in an interactive viewer. Everything is data-driven from `src/data/models.ts`:

```ts
{
  id: 'my-guitar',
  title: 'My Guitar',
  software: 'Blender',            // shown in the spec table
  category: '3D Modelling',
  year: 2026,
  description: 'A 3D guitar model created and designed in Blender.',
  modelPath: '/models/guitar.glb',              // in public/models/
  poster: '/images/guitar-poster.webp',         // static fallback + pre-load preview
  posterAvif: '/images/guitar-poster.avif',
  posterBlur: '/images/guitar-poster.blur.webp',
  alt: 'Detailed description of the model for screen readers',
  fileSize: '7.4 MB',
  stats: [
    { label: 'Triangles', value: '384.9K' },
    { label: 'Meshes', value: '35' },
    { label: 'Materials', value: '15' },
    { label: 'Export', value: 'glTF 2.0' },
  ],
  camera: {
    orbit: '24deg 79deg 112%',        // initial camera orbit (theta phi radius)
    target: 'auto auto auto',
    fov: 'auto',
    minOrbit: 'auto 22deg auto',      // vertical orbit clamp
    maxOrbit: 'auto 148deg auto',
    minFov: '15deg',
    maxFov: '46deg',
    disablePan: true,
    rotationPerSecond: '16deg',       // turntable speed
    autoRotateDelayMs: 1600,
    interpolationDecay: 90,
  },
  lighting: {
    environmentImage: '/models/environments/studio-warm.hdr', // or 'neutral' | 'legacy'
    exposure: 1.15,
    toneMapping: 'aces',              // 'aces' | 'agx' | 'neutral' | 'commerce' | 'linear'
    shadowIntensity: 0.9,
    shadowSoftness: 0.9,
  },
  autoRotate: true,                   // turntable on by default (off for prefers-reduced-motion)
  artstationUrl: '',                  // optional — button only shown when set
  sketchfabUrl: '',                   // optional — button only shown when set
}
```

- **Add more models** by appending objects to the `models` array — the first entry is the featured one (hero teaser card + viewer) and a model switcher tab bar appears automatically once there is more than one.
- **Optimise a Blender export:** put the original in `art-source/models/`, update the paths inside the `optimize:model` script in `package.json`, and run `npm run optimize:model` (quantize + weld; no geometry simplification so the silhouette stays identical). Quantized GLBs need no extra decoder.
- **Static poster:** render a transparent PNG of the model (e.g. from the viewer with a transparent background) and convert it to WebP/AVIF + a tiny blur placeholder in `public/images/`.
- **Viewer behaviour built into `ModelViewer.tsx`:** lazy library import + model fetch only when the section approaches the viewport; poster shown until the first frame is ready; 360° mouse/touch orbit, scroll/pinch zoom, pan disabled, paused auto-rotate on off-screen/hidden tabs, auto-rotate toggle, reset camera, fullscreen (native API with a fixed-position fallback for iOS), loading progress, subtle gesture hints, and a friendly error card + retry if the GLB/WebGL fails. The built-in `model-viewer` poster/progress UI is hidden in favour of the custom overlay.
- **Accessibility & motion:** the turntable defaults to off under `prefers-reduced-motion` (an explicit toggle still works); controls are real buttons with `aria-label` / `aria-pressed`; the stage is labelled as a group.
- **Performance:** the model only downloads when needed, animation pauses off-screen, and the stage keeps a fixed aspect ratio on mobile / a minimum height on desktop to avoid layout shift.

---

## 4. Edit personal details

Open `src/data/site.ts`:

- `brand.name`, `brand.headlineLineOne`, `brand.headlineLineTwo`, `brand.subtitle`, `brand.intro`
- `introSection.heading`, `introSection.lead`, `introSection.secondary`, `introSection.artwork`
- `about.lead`, `about.secondary`, `about.interests`, `about.journey`, `about.portrait`
- `skills`, `software`, `process`
- `email` — set your real address to activate direct mail + copy button
- `socials` — set real GitHub, ArtStation, Instagram and YouTube URLs

Until `email` or a social URL is configured, the site shows an honest interactive "add your link" state rather than a broken or invented URL.

---

## 5. Deployment (GitHub Pages)

The existing repository is **`3D-Ultra/3D-Art-portfolio`**, published at **`https://3d-ultra.github.io/3D-Art-portfolio/`**.

- `vite.config.ts` sets the production base path to `/3D-Art-portfolio/` (override with `VITE_BASE_PATH` if you ever move hosts).
- `.github/workflows/deploy.yml` builds and publishes `dist/` on every push to `main`.
- `public/.nojekyll` and `public/404.html` are configured for the same base path.
- **Internal navigation uses hash routes** (`#/project/<slug>`, `#work`, `#about`, …) so project detail pages load correctly even after refreshing on GitHub Pages, with no server rewrite rules needed.
- `src/utils/assets.ts` (`asset()`) prefixes all `public/` paths with the base path automatically — keep writing simple paths like `/projects/my-render/cover.webp` in your data files.

To verify the production build locally with the exact GitHub Pages path:

```bash
npm run build
npm run preview -- --base /3D-Art-portfolio/
# open http://localhost:4173/3D-Art-portfolio/
```

---

## Testing

Three Playwright scripts (local Chrome via `playwright-core`) cover the site:

| Script | What it checks |
| --- | --- |
| `scripts/smoke-test.mjs` | Console/page errors, failed requests, all images, every nav item (incl. **3D**), category filters & counts, case-study routes incl. refresh, lightbox, showreel modal, process tabs, mobile menu, 404 view, reduced-motion loader/cursor |
| `scripts/test-viewer.mjs` | Lazy loading (no viewer/GLB/HDR request at the top of the page), real GLB + HDR fetch, auto-rotate advancing the camera, pause/resume, mouse & touch orbit, wheel zoom, reset camera, native fullscreen + fixed-position fallback, off-screen pause, reduced-motion default, failure fallback + retry |
| `scripts/test-responsive.mjs` | Across 320 / 375 / 430 / 768 / 1024 / 1440 / 1920 / 2560 px: hero headline is one line per phrase, fills its column, is never clipped; signature clears the scroll indicator; CTA above the fold; no section/heading/stage/card overflows; spec table cells fit; desktop nav spacing |

```bash
npm run dev                      # in one terminal
npm run test:smoke
npm run test:viewer
npm run test:responsive

# or test the production build at the GitHub Pages base path:
npm run build
npm run preview -- --base /3D-Art-portfolio/
TEST_URL=http://localhost:4173/3D-Art-portfolio/ npm run test:smoke   # same for test:viewer / test:responsive
```

Screenshots are written to `test-screenshots/` (gitignored). The viewer test needs working WebGL — the scripts launch Chrome headless with `--enable-unsafe-swiftshader --ignore-gpu-blocklist`, so it also works on machines without a GPU. Override the browser with `CHROME_PATH` if Chrome lives elsewhere.

---

## Accessibility & performance

- Semantic landmarks, skip-to-content link, focus-visible outlines, ARIA roles on filters/tabs/dialogs, Escape and arrow-key navigation in dialogs.
- `prefers-reduced-motion` disables animated transitions, parallax, the custom cursor and the loading screen.
- AVIF + WebP `<picture>` sources, tiny blur-up placeholders, lazy-loaded gallery images, metadata-only video preloading.
- The 3D viewer (`@google/model-viewer` + Three.js) is code-split into its own chunk and only fetched once `#explore-3d` nears the viewport; the GLB (7.4 MB, quantized from 10.7 MB) and 512 KB HDR load after that, with a static poster shown immediately and as a fallback. Turntable rotation pauses off-screen and on hidden tabs.
- Hero typography uses container-query units with a `vw` fallback, and the outlined wordmarks (hero signature, footer) scale with their container so they never overflow at any width.
- Accent colour is `#FF6B35` on a deep-black (`#070707`) / charcoal palette; all colours are defined once in `src/styles/index.css` (`@theme` + `:root`).
- Custom cursor only on fine-pointer desktop devices.
