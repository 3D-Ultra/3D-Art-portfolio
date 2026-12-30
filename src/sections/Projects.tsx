import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { CATEGORIES, projects, type CategoryFilter, type Project } from '../data/projects'
import { asset } from '../utils/assets'

interface ProjectsProps {
  onOpenProject: (project: Project) => void
}

export function Projects({ onOpenProject }: ProjectsProps) {
  const [filter, setFilter] = useState<CategoryFilter>('All Projects')
  const reduced = useReducedMotion()

  const filtered = useMemo(
    () => (filter === 'All Projects' ? projects : projects.filter((p) => p.category === filter)),
    [filter],
  )

  const countFor = (category: CategoryFilter) =>
    category === 'All Projects' ? projects.length : projects.filter((p) => p.category === category).length

  return (
    <section id="work" className="relative scroll-mt-20 border-t border-white/10 bg-ink py-24 sm:py-32">
      <div className="section-container">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="02 / Portfolio"
            title="SELECTED WORK."
            description="A gallery of 3D studies, environments, characters and visual experiments. The pieces below are clearly marked demonstration concepts — ready to be replaced with your own Blender renders."
          />
          <Reveal delay={0.1} className="shrink-0">
            <p className="label-mono text-[10px] text-muted">
              <span className="text-accent">{String(filtered.length).padStart(2, '0')}</span> /{' '}
              {String(projects.length).padStart(2, '0')} Projects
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
                    active ? 'text-ink' : 'text-muted hover:text-white'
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
                    <span className={`font-mono text-[9px] ${active ? 'text-ink/65' : 'text-white/35'}`}>
                      {countFor(category)}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </Reveal>

        {/* Project grid */}
        <motion.div layout className="mt-10 grid gap-x-7 gap-y-12 md:grid-cols-2 lg:gap-x-10 lg:gap-y-16">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, i) => (
              <motion.article
                key={project.id}
                layout={!reduced}
                initial={reduced ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, scale: 0.97 }}
                transition={{ duration: reduced ? 0.01 : 0.45, delay: reduced ? 0 : Math.min(i, 4) * 0.04, ease: [0.22, 1, 0.36, 1] }}
                className="group"
              >
                <button
                  type="button"
                  onClick={() => onOpenProject(project)}
                  aria-label={`View project: ${project.title}`}
                  className="block w-full text-left"
                >
                  <div className="art-frame relative aspect-[4/3] w-full overflow-hidden border border-white/10 transition-colors duration-500 group-hover:border-accent/70">
                    <img
                      src={asset(project.thumbnail)}
                      alt={`${project.title} — ${project.category} demo concept`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    />
                    <div className="absolute inset-0 z-[2] bg-ink/0 transition-colors duration-500 group-hover:bg-ink/25" />

                    {/* Badges */}
                    <div className="absolute left-4 top-4 z-[3] flex flex-wrap gap-2">
                      {project.isDemo && (
                        <span className="label-mono border border-accent/50 bg-ink/80 px-2.5 py-1 text-[9px] text-accent">
                          Demo Concept
                        </span>
                      )}
                    </div>

                    {/* View interaction */}
                    <div className="absolute inset-x-0 bottom-0 z-[3] flex items-center justify-between p-4 opacity-0 translate-y-3 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 sm:p-5">
                      <span className="inline-flex items-center gap-2 bg-accent px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink">
                        View Project
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                      <span className="label-mono text-[10px] text-white/85">
                        {project.gallery.length} {project.gallery.length === 1 ? 'Image' : 'Images'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="label-mono text-[10px] text-accent">{project.category}</span>
                        <span className="h-px w-4 bg-white/20" />
                        <span className="label-mono text-[10px] text-white/40">{project.type}</span>
                      </div>
                      <h3 className="mt-2.5 font-display text-2xl font-bold uppercase tracking-tight transition-colors group-hover:text-accent sm:text-[1.75rem]">
                        {project.title}
                      </h3>
                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                        {project.description}
                      </p>
                    </div>
                    <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center border border-white/15 text-muted transition-all duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-ink">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </button>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Data file callout */}
        <Reveal delay={0.1} className="mt-16 border border-white/10 bg-charcoal/60 p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="eyebrow">Your renders, your portfolio</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Add your own Blender renders and project details in one place —{' '}
                <code className="font-mono text-xs text-white/85">src/data/projects.ts</code>. The
                gallery, filters and detail views update automatically.
              </p>
            </div>
            <span className="label-mono shrink-0 text-[10px] text-accent">Central Project Data</span>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
