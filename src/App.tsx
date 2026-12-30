import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import { BackToTop } from './components/BackToTop'
import { Cursor } from './components/Cursor'
import { Footer } from './components/Footer'
import { Loader } from './components/Loader'
import { Navbar } from './components/Navbar'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'

function isUnknownRoute() {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  const path = window.location.pathname.replace(/\/$/, '') || '/'
  const basePath = base || ''
  const pathMatchesBase = path === basePath || path.startsWith(`${basePath}/`)
  return window.location.hash.startsWith('#/404') || !pathMatchesBase
}

export default function App() {
  const reduced = useReducedMotion()
  const [notFound, setNotFound] = useState(isUnknownRoute)
  const [loaded, setLoaded] = useState(false)

  const checkRoute = useCallback(() => setNotFound(isUnknownRoute()), [])

  useEffect(() => {
    window.addEventListener('hashchange', checkRoute)
    window.addEventListener('popstate', checkRoute)
    return () => {
      window.removeEventListener('hashchange', checkRoute)
      window.removeEventListener('popstate', checkRoute)
    }
  }, [checkRoute])

  const handleLoaderComplete = useCallback(() => setLoaded(true), [])

  return (
    <>
      <Loader onComplete={handleLoaderComplete} />
      <Cursor />
      {!notFound && <Navbar />}

      <AnimatePresence mode="wait">
        <motion.div
          key={notFound ? '404' : 'home'}
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: loaded ? 1 : 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.01 : 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {notFound ? (
            <NotFound />
          ) : (
            <>
              <main id="main-content">
                <Home />
              </main>
              <Footer />
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {!notFound && <BackToTop />}
    </>
  )
}
