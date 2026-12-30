import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Film, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { site } from '../data/site'
import { useLockBodyScroll } from '../hooks/useLockBodyScroll'
import { asset } from '../utils/assets'
import { resolveShowreelSource } from '../utils/video'

interface ShowreelModalProps {
  open: boolean
  onClose: () => void
}

export function ShowreelModal({ open, onClose }: ShowreelModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  useLockBodyScroll(open)

  useEffect(() => {
    if (!open) return
    const t = window.setTimeout(() => closeRef.current?.focus(), 60)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const source = resolveShowreelSource(site.showreel.videoUrl)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[85] flex items-center justify-center bg-ink/96 p-4 backdrop-blur-sm sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="showreel-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.01 : 0.28 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          <motion.div
            className="w-full max-w-6xl border border-white/15 bg-charcoal"
            initial={reduced ? false : { opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: reduced ? 0.01 : 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-7">
              <div>
                <p className="eyebrow">Showreel</p>
                <h2 id="showreel-modal-title" className="mt-1 font-display text-lg font-bold uppercase sm:text-xl">
                  {site.showreel.title}
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close showreel"
                className="flex h-10 w-10 items-center justify-center border border-white/20 transition-colors hover:border-accent hover:text-accent"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {source.type === 'none' ? (
              <div className="relative aspect-video w-full overflow-hidden bg-ink">
                <img
                  src={asset(site.showreel.poster)}
                  alt="Showreel placeholder still"
                  className="h-full w-full object-cover opacity-45"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-ink/55 px-6 text-center">
                  <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-accent/60 text-accent">
                    <Film className="h-7 w-7" />
                  </span>
                  <p className="font-display text-2xl font-extrabold uppercase tracking-tight sm:text-4xl">
                    Showreel Coming Soon
                  </p>
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
                    This is a cinematic placeholder. Drop your animation file into{' '}
                    <code className="font-mono text-xs text-white/85">public/videos/showreel.mp4</code>{' '}
                    and set{' '}
                    <code className="font-mono text-xs text-white/85">site.showreel.videoUrl</code>{' '}
                    in <code className="font-mono text-xs text-white/85">src/data/site.ts</code> —
                    MP4, YouTube and Vimeo links are supported.
                  </p>
                </div>
              </div>
            ) : source.type === 'embed' ? (
              <div className="aspect-video w-full bg-black">
                <iframe
                  src={source.src}
                  title={site.showreel.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <video
                src={asset(source.src)}
                poster={asset(site.showreel.poster)}
                controls
                autoPlay
                playsInline
                className="aspect-video w-full bg-black object-contain"
              >
                Your browser does not support HTML5 video.
              </video>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
