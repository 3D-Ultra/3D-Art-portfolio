import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Picture } from '../components/Picture'
import { Reveal } from '../components/Reveal'
import { CATEGORIES, projects, type CategoryFilter, type CardLayout, type Project } from '../data/projects'

interface ProjectsProps {
  onOpenProject: (project: Project) => void
}

/** Alternating 12-column spans keep rows balanced while feeling asymmetric. */
const SPANS = [7, 5, 5, 7]
const ASPECTS: Record<CardLayout, string> = {
  cinema: 'aspect-[21/10]',
  wide: 'aspect-[16/10]',
  tall: 'aspect-[4/5]',
  square: 'aspect-[5/4]',
}

function spanClass(index: number, total: number) {
  if (total === 1) return 'lg:col-span-12'
  const span = SPANS[index % SPANS.length]
  return span === 7 ? 'lg:col-span-7' : 'lg:col-span-5'
}

function offsetClass(index: number, total: number) {
  if (total <= 2) return ''
  return index % 4 === 1 || index % 4 === 2 ? 'lg:mt-16' : ''
}

export function Projects({ onOpenProject }: ProjectsProps) {
  const [filter, setFilter] = useState<CategoryFilter>('All')
  const reduced = useReducedMotion()

  const filtered = useMemo(
    () => (filter === 'All' ? projects : projects.filter((p) => p.category === filter)),
    [filter],
  )

  const countFor = (category: CategoryFilter) =>
    category === 'All' ? projects.length : projects.filter((p) => p.category === category).length

  return (
    <section id="work" className="relative scroll-mt-20 border-t border-white/10 bg-void py-24 sm:py-36">
      <div className="section-container">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <Reveal>
            <div className="flex items-center gap-4">
              <span className="h-px w-10 bg-accent/70" />
              <p className="eyebrow">02 / Portfolio</p>
            </div>
            <h2 className="mt-6 font-display text-[clamp(2.5rem,6.6vw,6rem)] font-extrabold uppercase leading-[0.94] tracking-[-0.05em]">
              SELECTED
              <br />
              <span className="text-accent">WORK.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="max-w-md lg:pb-2">
            <p className="text-base leading-[1.75] text-muted">
              A curated gallery of 3D studies, environments, characters and visual experiments. Each
              piece below is a clearly marked demonstration concept, ready to be replaced by your own
              Blender renders.
            </p>
          </Reveal>
        </div>

        {/* Category filter */}
        <Reveal delay={0.12} className="mt-12 border-y border-white/10 py-4">
          <div
            role="group"
            aria-label="Filter projects by category"
            className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
          >
            {CATEGORIES.map((category) => {
              const active = filter === category
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setFilter(category)}
                  aria-pressed={active}
                  className={`relative shrink-0 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
                    active ? 'text-void' : 'text-muted hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="filter-pill"
                      className="absolute inset-0 bg-accent"
                      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                    />
                  )}
                  {!active && <span className="absolute inset-0 border border-white/10" />}
                  <span className="relative z-10 flex items-center gap-2">
                    {category}
                    <span className={`font-mono text-[9px] ${active ? 'text-void/65' : 'text-white/35'}`}>
                      {countFor(category)}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </Reveal>

        {/* Asymmetric masonry-style gallery */}
        <motion.div
          layout={!reduced}
          className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-20"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((project, i) => (
              <motion.article
                key={project.id}
                layout={!reduced}
                initial={reduced ? false : { opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reduced
                    ? undefined
                    : { opacity: 0, scale: 0.97, transition: { duration: 0.2, delay: 0 } }
                }
                transition={{
                  duration: reduced ? 0.01 : 0.5,
                  delay: reduced ? 0 : Math.min(i, 4) * 0.045,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`group ${spanClass(i, filtered.length)} ${offsetClass(i, filtered.length)}`}
              >
                <button
                  type="button"
                  onClick={() => onOpenProject(project)}
                  aria-label={`View case study: ${project.title}`}
                  data-cursor="view"
                  className="block w-full text-left"
                >
                  <Reveal clip className={`art-frame border border-white/10 transition-colors duration-500 group-hover:border-accent/70 ${ASPECTS[project.layout ?? 'wide']}`}>
                    <Picture
                      src={project.cover}
                      avif={project.coverAvif}
                      blur={project.coverBlur}
                      alt={`${project.title} — ${project.category} demonstration artwork`}
                      className="h-full w-full"
                      imgClassName="transition-transform duration-[1.1s] ease-out group-hover:scale-[1.06]"
                    />
                    <div className="art-vignette" />
                    <div className="absolute inset-0 z-[2] bg-void/0 transition-colors duration-500 group-hover:bg-void/25" />

                    <div className="absolute inset-x-4 top-4 z-[3] flex items-start justify-between gap-2">
                      <div className="flex flex-wrap gap-2">
                        {project.isDemo && (
                          <span className="label-mono border border-accent/55 bg-void/85 px-2.5 py-1 text-[9px] text-accent">
                            Demo Concept
                          </span>
                        )}
                      </div>
                      <span className="label-mono border border-white/15 bg-void/70 px-2.5 py-1 text-[9px] text-white/75">
                        {String(i + 1).padStart(2, '0')} / {project.year}
                      </span>
                    </div>

                    <div className="absolute inset-x-0 bottom-0 z-[3] flex items-center justify-between p-4 opacity-0 translate-y-3 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 sm:p-6">
                      <span className="inline-flex items-center gap-2 bg-accent px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-void">
                        View Case Study
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                      <span className="label-mono text-[10px] text-white/85">
                        {project.gallery.length + 1} Images
                      </span>
                    </div>
                  </Reveal>

                  <div className="mt-5 flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="label-mono text-[10px] text-accent">{project.category}</span>
                        <span className="h-px w-4 bg-white/20" />
                        <span className="label-mono text-[10px] text-white/40">{project.role}</span>
                      </div>
                      <h3 className="mt-2.5 font-display text-2xl font-bold uppercase tracking-tight transition-colors group-hover:text-accent sm:text-[1.9rem]">
                        {project.title}
                      </h3>
                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                        {project.description}
                      </p>
                    </div>
                    <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center border border-white/15 text-muted transition-all duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-void">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </button>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Central project management callout */}
        <Reveal delay={0.1} className="mt-20 border border-white/10 bg-charcoal/60 p-6 sm:p-9">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="eyebrow">Your renders, your portfolio</p>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                Add new Blender projects in one place —{' '}
                <code className="font-mono text-xs text-white/85">src/data/projects.ts</code> and{' '}
                <code className="font-mono text-xs text-white/85">public/projects/&lt;project-name&gt;/</code>.
                The gallery, filters, routes and case studies update automatically.
              </p>
            </div>
            <span className="label-mono shrink-0 text-[10px] text-accent">Central Project Data</span>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
