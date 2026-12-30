import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import { BackToTop } from './components/BackToTop'
import { Cursor } from './components/Cursor'
import { Footer } from './components/Footer'
import { Loader } from './components/Loader'
import { Navbar } from './components/Navbar'
import { getProjectById } from './data/projects'
import { site } from './data/site'
import { useHashRoute } from './hooks/useHashRoute'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { ProjectDetail } from './pages/ProjectDetail'

export default function App() {
  const reduced = useReducedMotion()
  const { route, navigate } = useHashRoute()
  const [loaded, setLoaded] = useState(false)
  const handleLoaderComplete = useCallback(() => setLoaded(true), [])

  const routeKey = route.view === 'project' ? `project-${route.id}` : route.view

  // Scroll restoration & deep-link section handling
  useEffect(() => {
    if (!loaded) return
    if (route.view === 'home' && route.section) {
      const id = window.setTimeout(() => {
        document.getElementById(route.section!)?.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
          block: 'start',
        })
      }, 80)
      return () => window.clearTimeout(id)
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [route, loaded, reduced])

  // Keep page titles meaningful for bookmarks and browser history
  useEffect(() => {
    if (route.view === 'project') {
      const project = getProjectById(route.id)
      document.title = project
        ? `${project.title} — ${site.brand.name}`
        : `${site.brand.name} — 3D Artist Portfolio`
    } else if (route.view === 'not-found') {
      document.title = `Page Not Found — ${site.brand.name}`
    } else {
      document.title = `${site.brand.name} — Imagination Built in 3D | 3D Artist Portfolio`
    }
  }, [route])

  return (
    <>
      <Loader onComplete={handleLoaderComplete} />
      <Cursor />

      {route.view !== 'not-found' && <Navbar route={route} onNavigate={navigate} />}

      <AnimatePresence mode="wait">
        <motion.div
          key={routeKey}
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: loaded ? 1 : 0, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
          transition={{ duration: reduced ? 0.01 : 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {route.view === 'not-found' ? (
            <NotFound onNavigate={navigate} />
          ) : route.view === 'project' ? (
            <ProjectDetail project={getProjectById(route.id)!} onNavigate={navigate} />
          ) : (
            <Home onNavigate={navigate} />
          )}

          {route.view !== 'not-found' && <Footer onNavigate={navigate} />}
        </motion.div>
      </AnimatePresence>

      {route.view !== 'not-found' && <BackToTop />}
    </>
  )
}
