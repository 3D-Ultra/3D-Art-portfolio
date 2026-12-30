import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Picture } from '../components/Picture'
import { Reveal } from '../components/Reveal'
import { VideoPlayer } from '../components/VideoPlayer'
import { getAdjacentProjects, type ProcessNote, type Project } from '../data/projects'
import { site, type ProcessStep } from '../data/site'
import { useLockBodyScroll } from '../hooks/useLockBodyScroll'

interface ProjectDetailProps {
  project: Project
  onNavigate: (target: string) => void
}

function stepDetail(step: ProcessNote | ProcessStep): string | undefined {
  return 'detail' in step && typeof step.detail === 'string' ? step.detail : undefined
}

export function ProjectDetail({ project, onNavigate }: ProjectDetailProps) {
  const reduced = useReducedMotion()
  const coverRef = useRef<HTMLDivElement>(null)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  useLockBodyScroll(lightboxIndex !== null)

  const { scrollYProgress } = useScroll({
    target: coverRef,
    offset: ['start start', 'end start'],
  })
  const coverY = useTransform(scrollYProgress, [0, 1], ['0%', '22%'])
  const coverScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12])

  const { previous, next } = getAdjacentProjects(project.id)
  const allImages = [
    { src: project.cover, avif: project.coverAvif, blur: project.coverBlur, alt: project.title, caption: '00 — Cover / hero composition' },
    ...project.gallery,
  ]
  const processNotes = project.process?.length ? project.process : site.process

  useEffect(() => {
    if (lightboxIndex === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null)
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) => (i === null ? null : (i - 1 + allImages.length) % allImages.length))
      }
      if (e.key === 'ArrowRight') {
        setLightboxIndex((i) => (i === null ? null : (i + 1) % allImages.length))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxIndex, allImages.length])

  const externalLinks = [
    { label: 'Project Website', href: project.externalLink },
    { label: 'ArtStation', href: project.artstationUrl },
    { label: 'Sketchfab', href: project.sketchfabUrl },
    { label: 'YouTube', href: project.youtubeUrl },
  ].filter((item): item is { label: string; href: string } => Boolean(item.href))

  return (
    <main id="main-content" className="bg-void">
      {/* Cinematic cover */}
      <div ref={coverRef} className="relative flex min-h-[88svh] items-end overflow-hidden pt-24">
        <motion.div
          className="absolute inset-0 z-0"
          style={reduced ? undefined : { y: coverY, scale: coverScale }}
          aria-hidden="true"
        >
          <Picture
            src={project.cover}
            avif={project.coverAvif}
            blur={project.coverBlur}
            alt=""
            className="h-full w-full"
            loading="eager"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-void via-void/35 to-void/55" />
          <div className="art-vignette" />
        </motion.div>
        <div className="film-grain absolute inset-0 z-[1]" aria-hidden="true" />

        <div className="section-container relative z-10 pb-12 sm:pb-16">
          <motion.button
            type="button"
            onClick={() => onNavigate('#work')}
            initial={reduced ? false : { opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="group mb-10 inline-flex items-center gap-2 border border-white/25 bg-void/60 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.15em] backdrop-blur-sm transition-colors hover:border-accent hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
            Back to Work
          </motion.button>

          <motion.div
            initial={reduced ? false : { opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0.01 : 0.85, delay: reduced ? 0 : 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex flex-wrap items-center gap-4">
              <span className="eyebrow">{project.category}</span>
              <span className="h-px w-8 bg-white/25" />
              <span className="label-mono text-[10px] text-white/60">{project.year}</span>
              {project.isDemo && (
                <span className="label-mono border border-accent/55 bg-void/80 px-2.5 py-1 text-[9px] text-accent">
                  Demo Concept
                </span>
              )}
            </div>
            <h1 className="mt-6 max-w-5xl font-display text-[clamp(2.8rem,8vw,7.5rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.055em]">
              {project.title}
            </h1>
            <p className="mt-7 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
              {project.description}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Case-study metadata */}
      <div className="border-y border-white/10 bg-charcoal/50">
        <div className="section-container grid gap-8 py-9 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Year', value: String(project.year) },
            { label: 'Category', value: project.category },
            { label: 'My Role', value: project.role },
            { label: 'Software', value: project.software.join(' · ') },
          ].map((item) => (
            <div key={item.label}>
              <p className="label-mono text-[10px] text-white/35">{item.label}</p>
              <p className="mt-2 text-sm leading-relaxed text-white/90">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Story & software */}
      <div className="section-container py-20 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.35fr_0.65fr] lg:gap-16">
          <Reveal>
            <div className="flex items-center gap-4">
              <span className="h-px w-8 bg-accent/70" />
              <p className="eyebrow">The Concept</p>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="font-display text-[clamp(1.25rem,2.4vw,1.9rem)] font-semibold leading-[1.5] text-white">
              {project.story}
            </p>
            {project.isDemo && (
              <p className="mt-7 border-l-2 border-accent/60 pl-5 text-sm leading-relaxed text-muted">
                Demonstration artwork — not a personal finished project. Replace this entry and its
                renders in <code className="font-mono text-xs text-white/85">src/data/projects.ts</code>{' '}
                and <code className="font-mono text-xs text-white/85">public/projects/{project.id}/</code>.
              </p>
            )}
            <div className="mt-9 flex flex-wrap gap-2">
              {project.software.map((tool) => (
                <span
                  key={tool}
                  className="border border-white/15 bg-charcoal px-3.5 py-2 text-xs text-white/85"
                >
                  {tool}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </div>

      {/* Project gallery */}
      <div className="border-t border-white/10 bg-charcoal/30 py-20 sm:py-28">
        <div className="section-container">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Visual Breakdown</p>
              <h2 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight sm:text-4xl">
                Gallery<span className="text-accent">.</span>
              </h2>
            </div>
            <p className="label-mono text-[10px] text-white/40">Click any image to expand fullscreen</p>
          </Reveal>

          <div className="mt-10 space-y-10 sm:space-y-14">
            {project.gallery.map((image, i) => (
              <Reveal key={image.src + i} clip delay={i * 0.06}>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(i + 1)}
                  data-cursor="view"
                  aria-label={`Expand image: ${image.caption}`}
                  className="group block w-full text-left"
                >
                  <div className={`art-frame border border-white/10 transition-colors duration-500 group-hover:border-accent/60 ${i % 2 === 0 ? 'aspect-[16/10]' : 'aspect-[16/9]'} ${i % 2 === 1 ? 'lg:mx-auto lg:w-[82%]' : ''}`}>
                    <Picture
                      src={image.src}
                      avif={image.avif}
                      blur={image.blur}
                      alt={image.alt}
                      className="h-full w-full"
                      imgClassName="transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
                    />
                    <div className="art-vignette" />
                  </div>
                  <p className="label-mono mt-4 flex items-center justify-between text-[10px] text-white/45">
                    <span>{image.caption}</span>
                    <span>
                      {String(i + 2).padStart(2, '0')} / {String(allImages.length).padStart(2, '0')}
                    </span>
                  </p>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </div>

      {/* Video showcase */}
      <div className="section-container py-20 sm:py-28">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Motion Study</p>
              <h2 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight sm:text-4xl">
                Animation<span className="text-accent">.</span>
              </h2>
            </div>
            <p className="label-mono text-[10px] text-white/40">MP4 · YouTube · Vimeo · Fullscreen</p>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="mt-9 border border-white/15 bg-charcoal">
          <VideoPlayer
            url={project.videoUrl}
            poster={project.videoPoster ?? project.cover}
            title={`${project.title} — animation showcase`}
            emptyTitle="Animation Coming Soon"
            emptyMessage={
              project.isDemo
                ? `Demo projects don't include video yet. Add animation.mp4 inside public/projects/${project.id}/ and set videoUrl in src/data/projects.ts to showcase a turntable, animation or breakdown.`
                : 'Set videoUrl on this project in src/data/projects.ts to show your animation here.'
            }
          />
        </Reveal>
      </div>

      {/* Creative process */}
      <div className="border-t border-white/10 bg-charcoal/30 py-20 sm:py-28">
        <div className="section-container">
          <Reveal>
            <div className="flex items-center gap-4">
              <span className="h-px w-8 bg-accent/70" />
              <p className="eyebrow">{project.process ? 'Project Process' : 'Creative Workflow'}</p>
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold uppercase tracking-tight sm:text-4xl">
              Behind the <span className="serif-italic font-normal normal-case text-accent">scene.</span>
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
            {processNotes.map((step, i) => (
              <Reveal key={step.number + step.title} delay={i * 0.05} className="bg-void p-7">
                <span className="font-mono text-xs text-accent">{step.number}</span>
                <h3 className="mt-5 font-display text-lg font-bold uppercase tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{step.description}</p>
                {stepDetail(step) && (
                  <p className="label-mono mt-5 text-[10px] text-white/35">{stepDetail(step)}</p>
                )}
              </Reveal>
            ))}
          </div>
        </div>
      </div>

      {/* External links */}
      <div className="section-container py-20 sm:py-24">
        <Reveal className="flex flex-wrap items-center justify-between gap-6 border-y border-white/10 py-8">
          <div>
            <p className="eyebrow">Explore Further</p>
            <p className="mt-2 text-sm text-muted">
              {externalLinks.length
                ? 'View this piece on external platforms.'
                : 'Add ArtStation, Sketchfab, YouTube or project links in src/data/projects.ts.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {externalLinks.length ? (
              externalLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 border border-white/20 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition-colors hover:border-accent hover:bg-accent hover:text-void"
                >
                  {link.label}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              ))
            ) : (
              <span className="label-mono inline-flex items-center gap-2 border border-white/15 px-5 py-3 text-[10px] text-white/40">
                <ExternalLink className="h-3.5 w-3.5" />
                Links not configured
              </span>
            )}
          </div>
        </Reveal>
      </div>

      {/* Previous / Next project navigation */}
      <div className="border-t border-white/10 bg-charcoal/40">
        <div className="section-container py-16 sm:py-24">
          <Reveal>
            <p className="eyebrow">Continue Exploring</p>
          </Reveal>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {[previous, next].map((item, i) =>
              item ? (
                <Reveal key={item.id} delay={i * 0.08}>
                  <button
                    type="button"
                    onClick={() => onNavigate(`#/project/${item.id}`)}
                    data-cursor="view"
                    className="group relative flex h-full w-full items-center overflow-hidden border border-white/10 bg-void text-left transition-colors hover:border-accent/70"
                  >
                    <div className="relative h-32 w-40 shrink-0 overflow-hidden sm:h-36 sm:w-52">
                      <Picture
                        src={item.cover}
                        avif={item.coverAvif}
                        blur={item.coverBlur}
                        alt=""
                        className="h-full w-full"
                        imgClassName="transition-transform duration-700 group-hover:scale-110"
                      />
                    </div>
                    <div className="flex-1 p-5 sm:p-7">
                      <span className="label-mono flex items-center gap-2 text-[10px] text-accent">
                        {i === 0 ? (
                          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                        ) : (
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                        )}
                        {i === 0 ? 'Previous Project' : 'Next Project'}
                      </span>
                      <p className="mt-3 font-display text-xl font-bold uppercase tracking-tight transition-colors group-hover:text-accent sm:text-2xl">
                        {item.title}
                      </p>
                      <p className="label-mono mt-1 text-[10px] text-white/40">{item.category}</p>
                    </div>
                  </button>
                </Reveal>
              ) : null,
            )}
          </div>

          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => onNavigate('#work')}
              className="group inline-flex items-center gap-3 bg-accent px-7 py-4 text-xs font-bold uppercase tracking-[0.16em] text-void transition-colors hover:bg-primary"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              All Projects
            </button>
          </div>
        </div>
      </div>

      {/* Fullscreen image lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            className="fixed inset-0 z-[95] flex flex-col bg-void/98 p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label="Expanded project image"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.01 : 0.25 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxIndex(null)
            }}
          >
            <div className="flex items-center justify-between pb-4">
              <span className="label-mono text-white/60">
                {project.title} · {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                {String(allImages.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close expanded image"
                className="flex h-10 w-10 items-center justify-center border border-white/20 transition-colors hover:border-accent hover:text-accent"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="relative flex flex-1 items-center justify-center overflow-hidden">
              <Picture
                src={allImages[lightboxIndex].src}
                avif={allImages[lightboxIndex].avif}
                blur={allImages[lightboxIndex].blur}
                alt={allImages[lightboxIndex].alt}
                className="h-full max-h-full w-full max-w-full"
                imgClassName="!object-contain"
              />
              {allImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex - 1 + allImages.length) % allImages.length)
                    }
                    aria-label="Previous image"
                    className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/25 bg-void/80 transition-colors hover:border-accent hover:text-accent sm:left-5"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex((lightboxIndex + 1) % allImages.length)}
                    aria-label="Next image"
                    className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/25 bg-void/80 transition-colors hover:border-accent hover:text-accent sm:right-5"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
            <p className="label-mono pt-4 text-center text-[10px] text-white/50">
              {allImages[lightboxIndex].caption} · Use ← / → keys to navigate, Esc to close
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
