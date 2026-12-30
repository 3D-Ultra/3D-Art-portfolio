# NILANSHU — Imagination Built in 3D

A cinematic, art-directed portfolio for **NILANSHU — 3D Artist / Digital Creator / Visual Storyteller**, built with **React + Vite + TypeScript + Tailwind CSS + Framer Motion**.

> **Important — demonstration content:** Every project card, render, poster and breakdown shown out of the box is explicitly labelled **Demo Concept / Demo Artwork**. None of these are presented as finished personal projects, clients, awards, skill percentages or professional experience. Replace them with your own Blender work whenever you're ready.

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173/
npm run build      # type-check + production bundle in dist/
npm run preview    # serve the built site locally
npm run lint       # static checks
```

**Helper scripts for your artwork:**

```bash
npm run optimize:art   # converts PNG/JPG renders in public/projects/ to WebP + AVIF + blur placeholders
npm run art:build      # regenerates the included demonstration WebP/AVIF plates from SVG masters
```

---

## Where everything lives

You do **not** need to edit any React component to add your work or personalise the site.

| What | File / folder |
| --- | --- |
| **All project data** (titles, descriptions, images, video, links, software, year, role) | `src/data/projects.ts` |
| **Your project folders** (cover, renders, animation) | `public/projects/<project-slug>/` |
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

## 3. Edit personal details

Open `src/data/site.ts`:

- `brand.name`, `brand.headlineLineOne`, `brand.headlineLineTwo`, `brand.subtitle`, `brand.intro`
- `introSection.heading`, `introSection.lead`, `introSection.secondary`, `introSection.artwork`
- `about.lead`, `about.secondary`, `about.interests`, `about.journey`, `about.portrait`
- `skills`, `software`, `process`
- `email` — set your real address to activate direct mail + copy button
- `socials` — set real GitHub, ArtStation, Instagram and YouTube URLs

Until `email` or a social URL is configured, the site shows an honest interactive "add your link" state rather than a broken or invented URL.

---

## 4. Deployment (GitHub Pages)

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

`scripts/smoke-test.mjs` uses `playwright-core` with local Chrome to check console errors, broken images, every navigation item, category filters, project case-study routes (including refresh), the image lightbox, showreel modal, process tabs, mobile navigation, overflow and the 404 view:

```bash
npm run dev
node scripts/smoke-test.mjs

# or test the production build at the GitHub Pages base path:
npm run build
npm run preview -- --base /3D-Art-portfolio/
TEST_URL=http://localhost:4173/3D-Art-portfolio/ node scripts/smoke-test.mjs
```

Screenshots are written to `test-screenshots/` (gitignored).

---

## Accessibility & performance

- Semantic landmarks, skip-to-content link, focus-visible outlines, ARIA roles on filters/tabs/dialogs, Escape and arrow-key navigation in dialogs.
- `prefers-reduced-motion` disables animated transitions, parallax, the custom cursor and the loading screen.
- AVIF + WebP `<picture>` sources, tiny blur-up placeholders, lazy-loaded gallery images, metadata-only video preloading.
- Custom cursor only on fine-pointer desktop devices; no heavy Three.js runtime — atmosphere is achieved with optimised artwork, CSS gradients and Framer Motion for a fast first load.
