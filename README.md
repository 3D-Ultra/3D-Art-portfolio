# NILANSHU — 3D Artist Portfolio

A cinematic, dark-mode personal portfolio built with **React + Vite + TypeScript + Tailwind CSS + Framer Motion + Lucide**. Designed as an art-directed studio site for an upcoming 3D artist, with every piece of placeholder artwork and personal data centralised for painless replacement.

> **Note:** All project cards and the showreel are explicitly marked as **demo concepts / placeholders**. No professional experience, clients, awards, skill percentages, email address or social profile URLs have been invented.

---

## Quick start

```bash
npm install
npm run dev
```

Open the local URL shown in the terminal (normally `http://localhost:5173/`).

### Production build & preview

```bash
npm run build      # type-check + production bundle in dist/
npm run preview    # serve the built site locally
npm run lint       # static checks
```

---

## Where to edit everything

| What | File |
| --- | --- |
| Name, headline, bio, interests, journey, software, skills, process, showreel URL, email, socials | `src/data/site.ts` |
| Projects, categories, thumbnails, galleries, descriptions | `src/data/projects.ts` |
| Placeholder artwork | `public/images/` |
| Showreel video | `public/videos/` |
| Favicon, 404 page, robots, sitemap | `public/` |
| Colours & typography | `src/styles/index.css` (`@theme`) |

You do **not** need to touch any React component to personalise the site.

---

## 1. Edit personal information

Open `src/data/site.ts`:

```ts
export const site = {
  brand: {
    name: 'NILANSHU',
    subtitle: '3D Artist | Visual Creator | Blender Enthusiast',
    intro: 'Turning imagination into immersive visual experiences.',
    // ...
  },
  email: '', // <- set your real email, e.g. 'hello@yourdomain.com'
  // ...
}
```

- `about.lead` — your main introduction paragraph.
- `about.interests`, `about.journey`, `skills`, `software`, `process` — all editable arrays.
- `about.portrait` — path to your own portrait/studio image.

Until you set `email` or a social URL, the corresponding control shows an honest, clickable *"add your link"* state with instructions instead of a broken or invented link.

---

## 2. Add your Blender renders

1. Export your renders from Blender (WebP or JPG recommended, ~1600×1200 or 1920×1080).
2. Put them in `public/images/` — e.g. `public/images/my-environment.webp`.
3. In `src/data/projects.ts`, add or edit a project:

```ts
{
  id: 'my-environment',
  title: 'Neon Foundry',
  category: 'Environment Design',
  description: 'A short line shown on the card.',
  story: 'A longer breakdown shown inside the detail view.',
  thumbnail: '/images/my-environment.webp',
  gallery: [
    { src: '/images/my-environment.webp', alt: 'Final render', caption: '01 — Final render' },
    { src: '/images/my-environment-wireframe.webp', alt: 'Wireframe', caption: '02 — Geometry pass' },
  ],
  tools: ['Blender', 'Cycles'],
  type: 'Personal Project',
  // omit `isDemo` so the DEMO CONCEPT badge disappears
}
```

4. The gallery, category filters, counts and detail modal all update automatically.

**Placeholder artwork:** the included `.svg` concept plates in `public/images/` can simply be overwritten with same-named `.webp`/`.jpg` files (update the paths in `src/data/projects.ts` and `src/data/site.ts`). To regenerate the original placeholder plates, run `python scripts/generate_art.py`.

> Tip: keep files under ~400 KB each. The gallery lazy-loads images below the fold.

---

## 3. Add an animation showreel

Put your final video in `public/videos/showreel.mp4`, then set in `src/data/site.ts`:

```ts
showreel: {
  videoUrl: '/videos/showreel.mp4',
  poster: '/images/showreel-poster.webp', // optional custom poster
  // ...
}
```

External URLs are also supported — YouTube (`youtube.com/watch?v=...`, `youtu.be/...`), Vimeo, or a direct `.mp4`/`.webm` link. Leaving `videoUrl: ''` displays a working cinematic "Showreel Coming Soon" preview.

---

## 4. Change social links

In `src/data/site.ts`, fill in the real URLs (including `https://`):

```ts
socials: {
  github: { id: 'github', label: 'GitHub', href: 'https://github.com/your-username' },
  artstation: { id: 'artstation', label: 'ArtStation', href: 'https://www.artstation.com/your-username' },
  instagram: { ... },
  youtube: { ... },
}
```

Links open in a new tab with `rel="noopener noreferrer"`.

---

## 5. Update project categories

`CATEGORIES` in `src/data/projects.ts` drives the filter bar. To add a category, add it to the `ProjectCategory` union and the `CATEGORIES` array, then use it on a project.

---

## Deployment (GitHub Pages)

The site includes `.github/workflows/deploy.yml`, which builds and publishes `dist/` automatically on every push to `main`.

1. Create a GitHub repository and push this folder.
2. In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. `vite.config.ts` sets the production base path to `/nilanshu-portfolio/`. If your repository has a different name, either rename the repo or update the base path (or set the `VITE_BASE_PATH` environment variable in the workflow).
4. Every push to `main` will run the workflow and publish to `https://<username>.github.io/<repo>/`.

To use a custom domain later, add a `CNAME` file in `public/` and set `VITE_BASE_PATH` to `/`.

---

## Testing

`scripts/smoke-test.mjs` uses `playwright-core` with a local Chrome installation to check console errors, lazy-loaded images, category filters, modals, process tabs, mobile navigation, horizontal overflow and the 404 view:

```bash
npm run dev
node scripts/smoke-test.mjs
```

Screenshots are written to `test-screenshots/` (gitignored).

---

## Accessibility & performance

- Semantic HTML landmarks, skip-to-content link, focus-visible outlines, ARIA roles on tabs/dialogs/filters, Escape-to-close modals and keyboard image navigation.
- `prefers-reduced-motion` disables animated transitions, parallax, the custom cursor and the loading screen.
- Lazy-loaded gallery images, small SVG placeholder plates, no heavy 3D runtime dependencies.
- Custom `404.html` and SEO/social metadata in `index.html`.
