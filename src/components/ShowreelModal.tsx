import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { site } from '../data/site'
import { useLockBodyScroll } from '../hooks/useLockBodyScroll'
import { VideoPlayer } from './VideoPlayer'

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

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[85] flex items-center justify-center bg-void/96 p-3 backdrop-blur-sm sm:p-8"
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
            className="w-full max-w-7xl border border-white/15 bg-charcoal shadow-2xl shadow-black"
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

            <VideoPlayer
              url={site.showreel.videoUrl}
              poster={site.showreel.poster}
              title={site.showreel.title}
              emptyMessage="This is a cinematic placeholder. Add your showreel file to public/videos/showreel.mp4 or paste a YouTube / Vimeo URL in site.showreel.videoUrl — MP4, YouTube and Vimeo are supported, with fullscreen playback."
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
