import { useCallback, useEffect, useState } from 'react'
import { getProjectById } from '../data/projects'

export type Route =
  | { view: 'home'; section: string | null }
  | { view: 'project'; id: string }
  | { view: 'not-found' }

const SECTION_IDS = new Set(['top', 'about', 'explore-3d', 'work', 'showreel', 'skills', 'process', 'contact'])

function readRoute(): Route {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  const path = window.location.pathname.replace(/\/$/, '') || '/'
  if (path !== base && !path.startsWith(`${base}/`)) return { view: 'not-found' }

  const hash = window.location.hash.replace(/^#/, '')
  if (hash.startsWith('/')) {
    const clean = hash.replace(/\/$/, '')
    if (clean === '/' || clean === '') return { view: 'home', section: null }
    if (clean === '/404') return { view: 'not-found' }
    if (clean.startsWith('/project/')) {
      const id = decodeURIComponent(clean.slice('/project/'.length))
      if (getProjectById(id)) return { view: 'project', id }
      return { view: 'not-found' }
    }
    return { view: 'not-found' }
  }

  return { view: 'home', section: SECTION_IDS.has(hash) ? hash : null }
}

/** Hash-based router so project case-study URLs survive refresh on GitHub Pages. */
export function useHashRoute() {
  const [route, setRoute] = useState<Route>(readRoute)

  useEffect(() => {
    const update = () => setRoute(readRoute())
    window.addEventListener('hashchange', update)
    window.addEventListener('popstate', update)
    return () => {
      window.removeEventListener('hashchange', update)
      window.removeEventListener('popstate', update)
    }
  }, [])

  const navigate = useCallback((target: string, options?: { replace?: boolean }) => {
    const normalized = target.startsWith('#') ? target : `#${target}`
    if (window.location.hash === normalized) {
      // Re-clicking the same section should scroll back to it.
      const section = normalized.slice(1)
      if (!section.startsWith('/')) {
        document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
      return
    }
    if (options?.replace) {
      window.history.replaceState(null, '', normalized)
      setRoute(readRoute())
    } else {
      window.location.hash = normalized
    }
  }, [])

  return { route, navigate }
}
