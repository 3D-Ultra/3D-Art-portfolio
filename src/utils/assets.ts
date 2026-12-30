/**
 * Resolve a public/ asset path against Vite's deployment base path.
 * In data files you can keep writing simple paths like '/images/render.webp';
 * this helper prefixes them automatically for GitHub Pages subpath hosting.
 * Full https:// URLs are returned unchanged.
 */
export function asset(path: string): string {
  if (/^(https?:)?\/\//i.test(path)) return path
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`
  return `${base}${path.replace(/^\/+/, '')}`
}
