import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { ArrowLeft, ArrowUpRight, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { site } from '../data/site'
import { useActiveSection } from '../hooks/useActiveSection'
import { useLockBodyScroll } from '../hooks/useLockBodyScroll'
import type { Route } from '../hooks/useHashRoute'

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'explore-3d', label: '3D' },
  { id: 'work', label: 'Work' },
  { id: 'showreel', label: 'Showreel' },
  { id: 'skills', label: 'Skills' },
  { id: 'process', label: 'Process' },
]
const NAV_IDS = NAV_ITEMS.map((item) => item.id)

interface NavbarProps {
  route: Route
  onNavigate: (target: string) => void
}

export function Navbar({ route, onNavigate }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const reduced = useReducedMotion()
  const active = useActiveSection(NAV_IDS)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 })
  const isProject = route.view === 'project'

  useLockBodyScroll(menuOpen)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const goTo = (target: string) => {
    setMenuOpen(false)
    onNavigate(target)
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink"
      >
        Skip to content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled || menuOpen || isProject
            ? 'border-b border-white/10 bg-void/90 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="section-container flex h-16 items-center justify-between sm:h-20">
          <button
            type="button"
            onClick={() => goTo('#top')}
            className="group flex items-center gap-2 font-display text-lg font-extrabold uppercase tracking-[-0.03em] sm:text-xl"
            aria-label={`${site.brand.name} — back to top`}
          >
            <span>{site.brand.name}</span>
            <span className="text-accent transition-transform duration-300 group-hover:translate-x-0.5">.</span>
          </button>

          {isProject ? (
            <button
              type="button"
              onClick={() => goTo('#work')}
              className="group inline-flex items-center gap-2 border border-white/20 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.15em] transition-colors hover:border-accent hover:bg-accent hover:text-ink sm:px-5"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              <span>All Work</span>
            </button>
          ) : (
            <>
              <nav aria-label="Primary navigation" className="hidden items-center gap-8 lg:flex">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goTo(`#${item.id}`)}
                    className={`relative py-2 text-[0.8125rem] font-medium tracking-wide transition-colors ${
                      active === item.id ? 'text-white' : 'text-muted hover:text-white'
                    }`}
                  >
                    {item.label}
                    {active === item.id && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute -bottom-0.5 left-0 h-[2px] w-full bg-accent"
                        transition={{ type: 'spring', stiffness: 350, damping: 32 }}
                      />
                    )}
                  </button>
                ))}
              </nav>

              <div className="hidden items-center gap-5 lg:flex">
                <button
                  type="button"
                  onClick={() => goTo('#contact')}
                  className="group inline-flex items-center gap-2 border border-white/20 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] transition-colors hover:border-accent hover:bg-accent hover:text-ink"
                >
                  Let&apos;s Talk
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="relative z-[60] flex h-11 w-11 items-center justify-center border border-white/15 text-white transition-colors hover:border-accent hover:text-accent lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <motion.div className="h-[2px] origin-left bg-accent" style={{ scaleX: progress }} />
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col justify-between bg-void px-6 pb-10 pt-28 lg:hidden"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: reduced ? 0.01 : 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav aria-label="Mobile navigation" className="flex flex-col">
              {(isProject
                ? [{ id: 'work', label: 'All Work' }, { id: 'contact', label: 'Contact' }]
                : [...NAV_ITEMS, { id: 'contact', label: 'Contact' }]
              ).map((item, i) => (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(`#${item.id}`)}
                  initial={reduced ? false : { opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: reduced ? 0 : i * 0.055, duration: 0.4 }}
                  className="flex items-baseline justify-between border-b border-white/10 py-4 text-left font-display text-3xl font-bold uppercase tracking-tight text-white transition-colors hover:text-accent"
                >
                  <span>{item.label}</span>
                  <span className="label-mono text-accent">0{i + 1}</span>
                </motion.button>
              ))}
            </nav>

            <div className="space-y-4">
              <p className="eyebrow">Elsewhere</p>
              <div className="flex flex-wrap gap-6">
                {[site.socials.github, site.socials.artstation].map((social) => (
                  <a
                    key={social.id}
                    href={social.href || '#contact'}
                    target={social.href ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    onClick={(e) => !social.href && (e.preventDefault(), goTo('#contact'))}
                    className="text-sm text-muted transition-colors hover:text-accent"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
              <p className="label-mono text-[10px] text-white/40">{site.brand.subtitle}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
