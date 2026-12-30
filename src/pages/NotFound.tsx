import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { site } from '../data/site'

interface NotFoundProps {
  onNavigate: (target: string) => void
}

export function NotFound({ onNavigate }: NotFoundProps) {
  const reduced = useReducedMotion()

  return (
    <main className="relative flex min-h-[100svh] items-center overflow-hidden bg-void pt-20">
      <div
        className="pointer-events-none absolute right-0 top-1/2 h-[500px] w-[500px] -translate-y-1/2 translate-x-1/3 rounded-full bg-accent/10 blur-[120px]"
        aria-hidden="true"
      />
      <div className="section-container relative z-10 py-20">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0.01 : 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="eyebrow">Error / 404</p>
          <h1 className="mt-5 font-display text-[clamp(5rem,20vw,14rem)] font-extrabold leading-none tracking-tighter text-stroke-accent">
            404
          </h1>
          <h2 className="mt-4 font-display text-2xl font-bold uppercase tracking-tight sm:text-4xl">
            This world hasn&apos;t been rendered yet<span className="text-accent">.</span>
          </h2>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-muted">
            The page you&apos;re looking for doesn&apos;t exist or has been moved. Head back to the
            portfolio to explore the work instead.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('#top')}
            className="mt-9 inline-flex items-center gap-3 bg-accent px-7 py-4 text-xs font-bold uppercase tracking-[0.16em] text-void transition-colors hover:bg-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to {site.brand.name}
          </button>
        </motion.div>
      </div>
    </main>
  )
}
