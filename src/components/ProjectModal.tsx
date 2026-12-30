import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Project } from '../data/projects'
import { useLockBodyScroll } from '../hooks/useLockBodyScroll'
import { asset } from '../utils/assets'

interface ProjectModalProps {
  project: Project | null
  projects: Project[]
  onClose: () => void
  onSelect: (project: Project) => void
}

export function ProjectModal({ project, projects, onClose, onSelect }: ProjectModalProps) {
  const [galleryState, setGalleryState] = useState<{ id: string; index: number }>({ id: '', index: 0 })
  const imageIndex = project && galleryState.id === project.id ? galleryState.index : 0
  const closeRef = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  useLockBodyScroll(Boolean(project))

  useEffect(() => {
    if (!project) return
    const t = window.setTimeout(() => closeRef.current?.focus(), 60)
    return () => window.clearTimeout(t)
  }, [project])

  const currentIndex = project ? projects.findIndex((p) => p.id === project.id) : -1
  const goPrevProject = useCallback(() => {
    if (currentIndex < 0 || !projects.length) return
    onSelect(projects[(currentIndex - 1 + projects.length) % projects.length])
  }, [currentIndex, projects, onSelect])

  const goNextProject = useCallback(() => {
    if (currentIndex < 0 || !projects.length) return
    onSelect(projects[(currentIndex + 1) % projects.length])
  }, [currentIndex, projects, onSelect])

  const stepImage = useCallback(
    (delta: number) => {
      if (!project) return
      setGalleryState((s) => ({
        id: project.id,
        index: ((s.id === project.id ? s.index : 0) + delta + project.gallery.length) % project.gallery.length,
      }))
    },
    [project],
  )

  useEffect(() => {
    if (!project) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') stepImage(-1)
      if (e.key === 'ArrowRight') stepImage(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [project, onClose, stepImage])

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="fixed inset-0 z-[80] overflow-y-auto bg-ink/97 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.01 : 0.3 }}
        >
          {/* Top bar */}
          <div className="sticky top-0 z-10 border-b border-white/10 bg-ink/95 backdrop-blur-md">
            <div className="section-container flex h-16 items-center justify-between sm:h-20">
              <span className="label-mono text-muted">
                Project <span className="text-accent">{String(currentIndex + 1).padStart(2, '0')}</span> /{' '}
                {String(projects.length).padStart(2, '0')}
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close project view"
                className="flex items-center gap-2 border border-white/20 px-3 py-2 text-xs uppercase tracking-widest transition-colors hover:border-accent hover:text-accent sm:px-4"
              >
                <span className="hidden sm:inline">Close</span>
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="section-container py-8 sm:py-12">
            <div className="grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:gap-14">
              {/* Gallery */}
              <div>
                <div className="art-frame relative aspect-[4/3] w-full border border-white/10">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={`${project.id}-${imageIndex}`}
                      src={asset(project.gallery[imageIndex]?.src ?? project.thumbnail)}
                      alt={project.gallery[imageIndex]?.alt ?? project.title}
                      className="h-full w-full object-cover"
                      initial={reduced ? false : { opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduced ? undefined : { opacity: 0 }}
                      transition={{ duration: reduced ? 0.01 : 0.4, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </AnimatePresence>
                  {project.isDemo && (
                    <span className="label-mono absolute left-4 top-4 z-10 border border-accent/50 bg-ink/85 px-3 py-1.5 text-[10px] text-accent">
                      Demo Concept
                    </span>
                  )}
                  {project.gallery.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => stepImage(-1)}
                        aria-label="Previous image"
                        className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-white/20 bg-ink/75 text-white transition-colors hover:border-accent hover:text-accent"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepImage(1)}
                        aria-label="Next image"
                        className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-white/20 bg-ink/75 text-white transition-colors hover:border-accent hover:text-accent"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between gap-4">
                  <p className="label-mono text-[10px] text-muted">
                    {project.gallery[imageIndex]?.caption}
                  </p>
                  <p className="label-mono text-[10px] text-white/40">
                    {String(imageIndex + 1).padStart(2, '0')} / {String(project.gallery.length).padStart(2, '0')}
                  </p>
                </div>

                {project.gallery.length > 1 && (
                  <div className="mt-5 flex gap-3 overflow-x-auto pb-1">
                    {project.gallery.map((img, i) => (
                      <button
                        key={img.src + i}
                        type="button"
                        onClick={() => setGalleryState({ id: project.id, index: i })}
                        aria-label={`View image ${i + 1}: ${img.caption}`}
                        aria-current={i === imageIndex}
                        className={`relative aspect-[4/3] w-24 shrink-0 overflow-hidden border transition-all sm:w-28 ${
                          i === imageIndex ? 'border-accent opacity-100' : 'border-white/10 opacity-50 hover:opacity-85'
                        }`}
                      >
                        <img src={asset(img.src)} alt="" loading="lazy" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="flex flex-col">
                <p className="eyebrow">{project.category}</p>
                <h2
                  id="project-modal-title"
                  className="mt-4 font-display text-[clamp(2rem,4vw,3.5rem)] font-extrabold uppercase leading-[1.02]"
                >
                  {project.title}
                </h2>
                <p className="mt-4 text-sm text-accent/90">{project.type}</p>

                <div className="my-7 h-px w-full bg-white/10" />

                <p className="text-[0.98rem] leading-relaxed text-white/80">{project.story}</p>

                {project.isDemo && (
                  <p className="mt-5 border-l-2 border-accent/60 pl-4 text-sm leading-relaxed text-muted">
                    Placeholder demonstration artwork. Replace this project and its renders in{' '}
                    <code className="font-mono text-xs text-white/80">src/data/projects.ts</code>.
                  </p>
                )}

                <div className="mt-8">
                  <p className="label-mono mb-3 text-muted">Tools &amp; Techniques</p>
                  <div className="flex flex-wrap gap-2">
                    {project.tools.map((tool) => (
                      <span
                        key={tool}
                        className="border border-white/15 px-3 py-1.5 text-xs text-white/80"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-auto pt-10">
                  <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-6">
                    <button
                      type="button"
                      onClick={goPrevProject}
                      className="group flex items-center gap-2 text-xs uppercase tracking-[0.15em] text-muted transition-colors hover:text-accent"
                    >
                      <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                      Previous
                    </button>
                    <button
                      type="button"
                      onClick={goNextProject}
                      className="group flex items-center gap-2 text-xs uppercase tracking-[0.15em] text-muted transition-colors hover:text-accent"
                    >
                      Next
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
