import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'

export function Cursor() {
  const reduced = useReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [mode, setMode] = useState<'idle' | 'hover' | 'view'>('idle')
  const [visible, setVisible] = useState(false)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const ringX = useSpring(x, { stiffness: 260, damping: 28, mass: 0.45 })
  const ringY = useSpring(y, { stiffness: 260, damping: 28, mass: 0.45 })

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => setEnabled(mq.matches && !reduced)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [reduced])

  useEffect(() => {
    if (!enabled) return

    const onMove = (e: MouseEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
      const target = e.target as HTMLElement | null
      setMode(
        target?.closest('[data-cursor="view"]')
          ? 'view'
          : target?.closest('a, button, [data-cursor="hover"], input, textarea')
            ? 'hover'
            : 'idle',
      )
    }
    const onLeave = () => setVisible(false)

    window.addEventListener('mousemove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    return () => {
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  const size = mode === 'view' ? 76 : mode === 'hover' ? 44 : 28

  return (
    <div className="custom-cursor pointer-events-none fixed inset-0 z-[90]" aria-hidden="true">
      <motion.div
        className="fixed left-0 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent"
        style={{ x, y, opacity: visible && mode !== 'view' ? 1 : 0 }}
      />
      <motion.div
        className="fixed left-0 top-0 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-accent/60"
        style={{ x: ringX, y: ringY, opacity: visible ? 1 : 0 }}
        animate={{
          width: size,
          height: size,
          backgroundColor: mode === 'view' ? 'rgba(255,106,43,0.92)' : 'rgba(255,106,43,0)',
          borderColor: mode === 'idle' ? 'rgba(255,106,43,0.4)' : 'rgba(255,106,43,0.95)',
        }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
      >
        {mode === 'view' && (
          <span className="font-mono text-[9px] font-semibold tracking-[0.18em] text-ink">VIEW</span>
        )}
      </motion.div>
    </div>
  )
}
