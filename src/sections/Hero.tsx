import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowRight, ArrowUpRight, Play } from 'lucide-react'
import { useRef } from 'react'
import { Picture } from '../components/Picture'
import { featuredModel } from '../data/models'
import { site } from '../data/site'
import { asset } from '../utils/assets'

const EASE = [0.22, 1, 0.36, 1] as const
const HEADLINE_LINES = [site.brand.headlineLineOne, site.brand.headlineLineTwo]

interface HeroProps {
  onExplore: () => void
  onShowreel: () => void
  onContact: () => void
  onExplore3D: () => void
}

export function Hero({ onExplore, onShowreel, onContact, onExplore3D }: HeroProps) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '16%'])
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.14])
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '10%'])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.1])

  const fadeUp = (delay: number) => ({
    initial: reduced ? { opacity: 1 } : { opacity: 0, y: 26 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0.01 : 0.9, delay: reduced ? 0 : delay, ease: EASE },
  })

  const teaserPoster = featuredModel?.poster

  return (
    <section
      id="top"
      ref={ref}
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-void pt-16 sm:pt-20"
      aria-label="Introduction"
    >
      {/* Full-bleed cinematic artwork with a gentle parallax drift */}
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
        <div className="absolute inset-0 bg-gradient-to-r from-void via-void/85 to-void/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-void via-void/25 to-void/80" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_76%_40%,rgba(255,107,53,0.15),transparent_56%)]" />
        <div className="art-vignette" />
      </motion.div>

      {/* Ambient architectural grid & film grain */}
      <div
        className="pointer-events-none absolute inset-0 z-[1] opacity-[0.05]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.5) 1px, transparent 1px)',
          backgroundSize: '120px 120px',
        }}
        aria-hidden="true"
      />
      <div className="film-grain absolute inset-0 z-[1]" aria-hidden="true" />

      {/* Main editorial lockup: headline column + 3D teaser */}
      <motion.div
        className="section-container relative z-10 flex flex-1 flex-col justify-center py-8 sm:py-10 lg:py-12"
        style={reduced ? undefined : { y: contentY, opacity: contentOpacity }}
      >
        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_264px] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_292px]">
          <div className="hero-cq min-w-0">
            <motion.div {...fadeUp(0.05)} className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-x-4">
              <span className="inline-flex items-center gap-2.5 border border-accent/45 bg-accent/5 px-3.5 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse-soft" />
                <span className="label-mono text-[10px] text-accent">{site.brand.name}</span>
              </span>
              <span className="label-mono text-[10px] text-white/50">Portfolio / 2026</span>
              <span className="label-mono hidden text-[10px] text-white/35 md:inline">— {site.brand.location}</span>
            </motion.div>

            {/* Sized by container query units (.hero-title) so the longest word
                always fits its column — from 320px phones up to ultra-wide. */}
            <h1 className="hero-title mt-7 font-display font-extrabold uppercase sm:mt-8">
              {HEADLINE_LINES.map((line, i) => (
                <span
                  key={line}
                  className="-mt-[0.1em] block overflow-hidden pb-[0.08em] pt-[0.1em]"
                >
                  <motion.span
                    className="inline-block will-change-transform"
                    initial={reduced ? { opacity: 1 } : { y: '118%' }}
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

            <motion.div {...fadeUp(0.44)} className="mt-6 max-w-2xl sm:mt-8">
              <p className="font-display text-[13px] font-bold uppercase leading-snug tracking-[0.2em] text-white/95 sm:text-base lg:text-lg">
                {site.brand.subtitle}
              </p>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted sm:mt-4 sm:text-lg">
                {site.brand.intro}
              </p>
            </motion.div>

            <motion.div {...fadeUp(0.58)} className="mt-7 flex flex-wrap items-center gap-2.5 sm:mt-9 sm:gap-3.5">
              <button
                type="button"
                onClick={onExplore}
                className="group inline-flex min-h-12 items-center justify-center gap-3 bg-accent px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.16em] text-void transition-colors hover:bg-primary sm:px-8 sm:text-xs"
              >
                Explore My Work
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
              <button
                type="button"
                onClick={onContact}
                className="group inline-flex min-h-12 items-center justify-center gap-2.5 border border-white/25 px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition-colors hover:border-accent hover:bg-accent hover:text-void sm:px-8 sm:text-xs"
              >
                Contact
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
              <button
                type="button"
                onClick={onShowreel}
                className="group inline-flex min-h-12 items-center gap-2.5 px-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70 transition-colors hover:text-accent sm:ml-1 sm:px-3"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 transition-colors group-hover:border-accent">
                  <Play className="ml-0.5 h-3 w-3 fill-current" />
                </span>
                Watch Showreel
              </button>
            </motion.div>
          </div>

          {/* Teaser card pointing at the real interactive model below */}
          {teaserPoster && (
            <motion.aside {...fadeUp(0.68)} className="min-w-0">
              <button
                type="button"
                onClick={onExplore3D}
                data-cursor="view"
                aria-label={`Explore in 3D: ${featuredModel.title}`}
                className="group relative flex w-full items-center gap-3.5 overflow-hidden border border-white/10 bg-charcoal/60 p-3 text-left backdrop-blur-sm transition-colors duration-300 hover:border-accent/60 sm:gap-4 sm:p-3.5"
              >
                <span
                  className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-accent/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                  aria-hidden="true"
                />
                <span className="relative flex h-[96px] w-[74px] shrink-0 items-center justify-center overflow-hidden border border-white/10 bg-[radial-gradient(70%_60%_at_50%_45%,#251b14_0%,#0d0b09_72%)]">
                  <picture className="block h-full w-full">
                    {featuredModel.posterAvif && (
                      <source type="image/avif" srcSet={asset(featuredModel.posterAvif)} />
                    )}
                    <img
                      src={asset(teaserPoster)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain px-2 py-3 drop-shadow-[0_10px_12px_rgba(0,0,0,0.55)] transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </picture>
                  <span className="absolute left-2 top-2 flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-accent animate-pulse-soft" aria-hidden="true" />
                    <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-white/65">Live</span>
                  </span>
                </span>
                <span className="relative min-w-0 flex-1">
                  <span className="label-mono block text-[9px] text-accent">Explore in 3D</span>
                  <span className="mt-1.5 block font-display text-lg font-bold uppercase leading-tight tracking-tight text-white sm:text-xl">
                    {featuredModel.title}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted">
                    Real Blender model — drag to orbit 360°.
                  </span>
                  <span className="mt-2.5 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/85 transition-colors group-hover:text-accent">
                    Interact now
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </span>
              </button>
            </motion.aside>
          )}
        </div>
      </motion.div>

      {/* Outlined signature + scroll indicator */}
      <div className="relative z-10 border-t border-white/10 bg-void/50">
        <div className="section-container hero-cq flex items-end justify-between gap-4 pt-4 pb-5 sm:gap-6 sm:pt-5 sm:pb-7">
          <motion.p
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0.01 : 1, delay: reduced ? 0 : 0.7, ease: EASE }}
            className="hero-signature min-w-0 select-none whitespace-nowrap font-display font-extrabold uppercase text-stroke"
          >
            {site.brand.name}
            <span className="text-accent" style={{ WebkitTextStrokeColor: 'transparent' }}>
              .
            </span>
          </motion.p>

          <button
            type="button"
            onClick={onExplore}
            aria-label="Scroll to explore the portfolio"
            className="group flex shrink-0 flex-col items-center gap-2 pb-0.5 text-white/55 transition-colors hover:text-accent sm:gap-3 sm:pb-1"
          >
            <span className="label-mono hidden text-[10px] sm:inline">Scroll to explore</span>
            <span className="relative flex h-10 w-6 items-start justify-center overflow-hidden border border-white/25 pt-1.5 transition-colors group-hover:border-accent sm:h-12">
              <span className="h-3 w-px bg-accent animate-scroll-line" />
            </span>
            <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-1" />
          </button>
        </div>
      </div>
    </section>
  )
}
