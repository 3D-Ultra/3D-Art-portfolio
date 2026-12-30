import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowRight, Palette } from 'lucide-react'
import { useRef } from 'react'
import { ConfigurableLink } from '../components/ConfigurableLink'
import { GitHubIcon } from '../components/Icons'
import { site } from '../data/site'
import { asset } from '../utils/assets'

const EASE = [0.22, 1, 0.36, 1] as const

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.14])
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '10%'])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.15])

  const fadeUp = (delay: number) => ({
    initial: reduced ? { opacity: 1 } : { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0.01 : 0.85, delay: reduced ? 0 : delay, ease: EASE },
  })

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <section
      id="top"
      ref={ref}
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-ink pt-20"
      aria-label="Introduction"
    >
      {/* Cinematic background plate with subtle parallax */}
      <motion.div
        className="absolute inset-0 z-0"
        style={reduced ? undefined : { y: bgY, scale: bgScale }}
        aria-hidden="true"
      >
        <img
          src={asset('/images/hero.svg')}
          alt=""
          fetchPriority="high"
          className="h-full w-full object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/70" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_45%,rgba(255,107,53,0.12),transparent_55%)]" />
      </motion.div>

      {/* Subtle architectural grid */}
      <div
        className="pointer-events-none absolute inset-0 z-[1] opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.5) 1px, transparent 1px)',
          backgroundSize: '120px 120px',
        }}
        aria-hidden="true"
      />

      <motion.div
        className="section-container relative z-10 py-20 sm:py-28"
        style={reduced ? undefined : { y: contentY, opacity: contentOpacity }}
      >
        <div className="max-w-4xl">
          <motion.div {...fadeUp(0.05)} className="mb-7 flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2.5 border border-accent/40 bg-accent/5 px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span className="label-mono text-[10px] text-accent">{site.brand.name}</span>
            </span>
            <span className="label-mono text-[10px] text-white/50">
              3D ARTIST &amp; VISUAL CREATOR
            </span>
          </motion.div>

          <h1 className="font-display text-[clamp(2.85rem,9.2vw,8.25rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.045em]">
            {['CRAFTING', 'WORLDS IN', '3D.'].map((word, i) => (
              <span key={word} className="block overflow-hidden">
                <motion.span
                  className={`inline-block ${i === 2 ? 'text-accent' : ''}`}
                  initial={reduced ? { opacity: 1 } : { y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{
                    duration: reduced ? 0.01 : 0.95,
                    delay: reduced ? 0 : 0.12 + i * 0.12,
                    ease: EASE,
                  }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            {...fadeUp(0.45)}
            className="mt-7 font-display text-base font-bold uppercase tracking-[0.18em] text-white/90 sm:text-lg"
          >
            {site.brand.subtitle}
          </motion.p>

          <motion.p
            {...fadeUp(0.55)}
            className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
          >
            {site.brand.intro}
          </motion.p>

          <motion.div {...fadeUp(0.65)} className="mt-9 flex flex-wrap items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => scrollTo('work')}
              className="group inline-flex items-center gap-3 bg-accent px-6 py-4 text-xs font-bold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-white sm:px-8"
            >
              Explore My Work
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={() => scrollTo('contact')}
              className="inline-flex items-center gap-3 border border-white/25 px-6 py-4 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:border-accent hover:text-accent sm:px-8"
            >
              Contact Me
            </button>
          </motion.div>

          <motion.div
            {...fadeUp(0.78)}
            className="mt-10 flex flex-wrap items-center gap-6 border-t border-white/10 pt-7"
          >
            <span className="label-mono text-[10px] text-white/40">Find me on</span>
            <ConfigurableLink
              href={site.socials.github.href}
              label="GitHub"
              hint={site.socials.github.handle}
              className="group inline-flex items-center gap-2 text-sm text-white/80 transition-colors hover:text-accent"
            >
              <GitHubIcon className="h-4 w-4" />
              <span>GitHub</span>
            </ConfigurableLink>
            <ConfigurableLink
              href={site.socials.artstation.href}
              label="ArtStation"
              hint={site.socials.artstation.handle}
              className="group inline-flex items-center gap-2 text-sm text-white/80 transition-colors hover:text-accent"
            >
              <Palette className="h-4 w-4" />
              <span>ArtStation</span>
            </ConfigurableLink>
          </motion.div>
        </div>
      </motion.div>

      {/* Bottom editorial bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden border-t border-white/10 bg-ink/35 backdrop-blur-[2px] sm:block">
        <div className="section-container flex h-14 items-center justify-between">
          <span className="label-mono text-[10px] text-white/50">Scroll to explore</span>
          <button
            type="button"
            onClick={() => scrollTo('about')}
            aria-label="Scroll to About section"
            className="pointer-events-auto group flex items-center gap-3 text-white/60 transition-colors hover:text-accent"
          >
            <span className="label-mono text-[10px]">About</span>
            <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-1" />
          </button>
        </div>
      </div>
    </section>
  )
}
