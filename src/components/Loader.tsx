import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { site } from '../data/site'

const STORAGE_KEY = 'nilanshu-loader-seen'

export function Loader({ onComplete }: { onComplete?: () => void }) {
  const reduced = useReducedMotion()
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem(STORAGE_KEY)
    } catch {
      return true
    }
  })
  const [progress, setProgress] = useState(0)
  const shouldShow = visible && !reduced

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // Ignore storage unavailable (private browsing)
    }
    if (!shouldShow) onComplete?.()
  }, [shouldShow, onComplete])

  useEffect(() => {
    if (!shouldShow) return
    const start = performance.now()
    const duration = 620
    let frame = 0
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      setProgress(Math.round(p * 100))
      if (p < 1) {
        frame = requestAnimationFrame(tick)
      } else {
        window.setTimeout(() => {
          setVisible(false)
          onComplete?.()
        }, 120)
      }
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [shouldShow, onComplete])

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-ink px-6 py-8 sm:px-12"
          initial={{ opacity: 1 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          aria-hidden="true"
        >
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-extrabold tracking-tight">
              {site.brand.name}
              <span className="text-accent">.</span>
            </span>
            <span className="label-mono text-muted">Loading experience</span>
          </div>

          <div className="mx-auto w-full max-w-2xl text-center">
            <motion.p
              className="font-display text-[clamp(2.5rem,9vw,6.5rem)] font-extrabold leading-none tracking-tight"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              IMAGINATION
              <br />
              <span className="text-accent">BUILT IN 3D.</span>
            </motion.p>
          </div>

          <div>
            <div className="mb-3 flex items-end justify-between">
              <span className="label-mono text-muted">{site.brand.subtitle}</span>
              <span className="font-mono text-sm text-accent">{String(progress).padStart(3, '0')}%</span>
            </div>
            <div className="h-px w-full bg-white/15">
              <div className="h-full bg-accent transition-[width] duration-75" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
