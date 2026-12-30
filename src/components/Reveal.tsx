import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useRef, type ReactNode } from 'react'

interface RevealProps {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  as?: 'div' | 'section' | 'article' | 'li'
  /** Cinematic curtain reveal (clip-path) — ideal for artwork frames */
  clip?: boolean
}

export function Reveal({
  children,
  delay = 0,
  y = 28,
  className = '',
  as = 'div',
  clip = false,
}: RevealProps) {
  const reduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.12, margin: '0px 0px -40px 0px' })

  if (clip) {
    // Observe the unclipped outer wrapper; animate an inner layer so the
    // clip-path never prevents IntersectionObserver from firing.
    return (
      <div ref={ref} className={className}>
        <motion.div
          initial={reduced ? false : { clipPath: 'inset(0 0 100% 0)', scale: 1.04 }}
          animate={inView || reduced ? { clipPath: 'inset(0 0 0% 0)', scale: 1 } : undefined}
          transition={{
            duration: reduced ? 0.01 : 0.8,
            delay: reduced ? 0 : delay,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {children}
        </motion.div>
      </div>
    )
  }

  const Component = motion[as]
  return (
    <Component
      ref={ref as never}
      className={className}
      initial={reduced ? { opacity: 1 } : { opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: reduced ? 0.01 : 0.7, delay: reduced ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Component>
  )
}
