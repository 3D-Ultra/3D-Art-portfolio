import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowRight, Play } from 'lucide-react'
import { useRef } from 'react'
import { Picture } from '../components/Picture'
import { site } from '../data/site'

const EASE = [0.22, 1, 0.36, 1] as const

interface HeroProps {
  onExplore: () => void
  onShowreel: () => void
}

export function Hero({ onExplore, onShowreel }: HeroProps) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.15])
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '12%'])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.08])

  const fadeUp = (delay: number) => ({
    initial: reduced ? { opacity: 1 } : { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0.01 : 0.9, delay: reduced ? 0 : delay, ease: EASE },
  })

  return (
    <section
      id="top"
      ref={ref}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-void pt-20"
      aria-label="Introduction"
    >
      {/* Full-screen cinematic 3D artwork with parallax */}
      <motion.div
        className="absolute inset-0 z-0"
        style={reduced ? undefined : { y: bgY, scale: bgScale }}
        aria-hidden="true"
      >
        <Picture
          src={site.heroArt.image}
          avif={site.heroArt.avif}
          blur={site.heroArt.blur}
          alt=""
          className="h-full w-full"
          imgClassName="opacity-90"
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-void via-void/85 to-void/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-void via-transparent to-void/70" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_74%_44%,rgba(255,106,43,0.16),transparent_55%)]" />
        <div className="art-vignette" />
      </motion.div>

      {/* Ambient architectural grid & film grain */}
      <div
        className="pointer-events-none absolute inset-0 z-[1] opacity-[0.055]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.5) 1px, transparent 1px)',
          backgroundSize: '120px 120px',
        }}
        aria-hidden="true"
      />
      <div className="film-grain absolute inset-0 z-[1]" aria-hidden="true" />

      {/* Main editorial lockup */}
      <motion.div
        className="section-container relative z-10 flex flex-1 flex-col justify-center py-14 sm:py-20"
        style={reduced ? undefined : { y: contentY, opacity: contentOpacity }}
      >
        <div className="max-w-5xl">
          <motion.div {...fadeUp(0.05)} className="mb-8 flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2.5 border border-accent/45 bg-accent/5 px-3.5 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse-soft" />
              <span className="label-mono text-[10px] text-accent">{site.brand.name}</span>
            </span>
            <span className="label-mono text-[10px] text-white/50">Portfolio / 2026</span>
          </motion.div>

          <h1 className="font-display text-[clamp(3rem,10.2vw,9.5rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.055em]">
            {[site.brand.headlineLineOne, site.brand.headlineLineTwo].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  className="inline-block"
                  initial={reduced ? { opacity: 1 } : { y: '108%' }}
                  animate={{ y: 0 }}
                  transition={{
                    duration: reduced ? 0.01 : 1.05,
                    delay: reduced ? 0 : 0.12 + i * 0.14,
                    ease: EASE,
                  }}
                >
                  {i === 1 && line.includes('3D.') ? (
                    <>
                      {line.split('3D.')[0]}
                      <span className="text-accent">3D.</span>
                    </>
                  ) : (
                    line
                  )}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.div {...fadeUp(0.44)} className="mt-8 flex flex-col gap-4 sm:mt-10">
            <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-white/95 sm:text-lg">
              {site.brand.subtitle}
            </p>
            <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              {site.brand.intro}
            </p>
          </motion.div>

          <motion.div {...fadeUp(0.58)} className="mt-9 flex flex-wrap items-center gap-3 sm:mt-11 sm:gap-4">
            <button
              type="button"
              onClick={onExplore}
              className="group inline-flex items-center gap-3 bg-accent px-7 py-4 text-xs font-bold uppercase tracking-[0.16em] text-void transition-colors hover:bg-primary sm:px-9"
            >
              Explore My Work
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={onShowreel}
              className="group inline-flex items-center gap-3 border border-white/25 px-7 py-4 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:border-accent hover:text-accent sm:px-9"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Watch Showreel
            </button>
          </motion.div>
        </div>
      </motion.div>

      {/* Giant NILANSHU signature + scroll indicator */}
      <div className="relative z-10 border-t border-white/10 bg-void/40 backdrop-blur-[2px]">
        <div className="section-container flex items-end justify-between gap-6 pt-4 pb-5 sm:pt-5 sm:pb-7">
          <motion.p
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0.01 : 1, delay: reduced ? 0 : 0.7, ease: EASE }}
            className="select-none font-display text-[clamp(2.5rem,9.5vw,8.5rem)] font-extrabold uppercase leading-[0.82] tracking-[-0.055em] text-stroke"
          >
            {site.brand.name}
            <span className="text-accent">.</span>
          </motion.p>

          <button
            type="button"
            onClick={onExplore}
            aria-label="Scroll to explore the portfolio"
            className="group hidden shrink-0 flex-col items-center gap-3 pb-1 text-white/55 transition-colors hover:text-accent sm:flex"
          >
            <span className="label-mono text-[10px]">Scroll to explore</span>
            <span className="relative flex h-12 w-6 items-start justify-center overflow-hidden border border-white/25 pt-1.5 transition-colors group-hover:border-accent">
              <span className="h-3 w-px bg-accent animate-scroll-line" />
            </span>
            <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-1" />
          </button>
        </div>
      </div>
    </section>
  )
}
