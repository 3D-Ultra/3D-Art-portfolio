import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { site } from '../data/site'

export function Process() {
  const [activeIndex, setActiveIndex] = useState(0)
  const reduced = useReducedMotion()
  const active = site.process[activeIndex]

  return (
    <section id="process" className="relative scroll-mt-20 border-t border-white/10 bg-charcoal py-24 sm:py-32">
      <div className="section-container">
        <SectionHeading
          eyebrow="05 / Creative Process"
          title="FROM IDEA TO FINAL FRAME."
          description="A repeatable workflow that balances technical craft with atmosphere and storytelling."
        />

        <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
          {/* Interactive step list */}
          <div role="tablist" aria-label="Creative process steps" className="border-t border-white/10">
            {site.process.map((step, i) => {
              const isActive = i === activeIndex
              return (
                <Reveal key={step.number} delay={i * 0.05}>
                  <button
                    type="button"
                    role="tab"
                    id={`process-tab-${i}`}
                    aria-selected={isActive}
                    aria-controls="process-panel"
                    onClick={() => setActiveIndex(i)}
                    onMouseEnter={() => setActiveIndex(i)}
                    className={`group relative flex w-full items-start gap-5 border-b border-white/10 py-5 text-left transition-colors sm:gap-7 sm:py-6 ${
                      isActive ? 'text-white' : 'text-muted hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="process-active-bar"
                        className="absolute -bottom-px left-0 h-px w-full bg-accent"
                        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                      />
                    )}
                    <span
                      className={`font-mono text-xs tracking-widest transition-colors ${
                        isActive ? 'text-accent' : 'text-white/35 group-hover:text-accent/70'
                      }`}
                    >
                      {step.number}
                    </span>
                    <span className="flex-1">
                      <span className="font-display text-xl font-bold uppercase tracking-tight sm:text-2xl">
                        {step.title}
                      </span>
                      <span className="mt-2 block max-w-xl text-sm leading-relaxed text-muted">
                        {step.description}
                      </span>
                    </span>
                    <ArrowUpRight
                      className={`mt-1 h-4 w-4 shrink-0 transition-all duration-300 ${
                        isActive ? 'text-accent' : 'text-white/25 group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                      }`}
                    />
                  </button>
                </Reveal>
              )
            })}
          </div>

          {/* Active visual panel */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Reveal delay={0.1}>
              <div
                id="process-panel"
                role="tabpanel"
                aria-labelledby={`process-tab-${activeIndex}`}
                className="relative min-h-[340px] overflow-hidden border border-white/15 bg-ink p-7 sm:min-h-[420px] sm:p-10"
              >
                {/* Architectural background motif */}
                <div className="pointer-events-none absolute inset-0 opacity-40" aria-hidden="true">
                  <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-accent/10 blur-[80px]" />
                  <div
                    className="absolute inset-0"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.05) 1px, transparent 1px)',
                      backgroundSize: '48px 48px',
                    }}
                  />
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.number}
                    initial={reduced ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? undefined : { opacity: 0, y: -12 }}
                    transition={{ duration: reduced ? 0.01 : 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10 flex h-full flex-col justify-between"
                  >
                    <div>
                      <span className="font-display text-[clamp(5rem,12vw,9rem)] font-extrabold leading-none text-outline-accent">
                        {active.number}
                      </span>
                      <p className="eyebrow mt-3">Stage {active.number} of 06</p>
                      <h3 className="mt-4 font-display text-2xl font-bold uppercase leading-tight sm:text-3xl">
                        {active.title}
                      </h3>
                      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted sm:text-base">
                        {active.description}
                      </p>
                    </div>

                    <div className="mt-10 border-t border-white/10 pt-5">
                      <p className="label-mono text-[10px] text-white/40">Focus</p>
                      <p className="mt-2 font-mono text-xs leading-relaxed text-accent/90">
                        {active.detail}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Step indicators */}
                <div className="absolute bottom-5 right-6 z-10 flex gap-1.5" aria-hidden="true">
                  {site.process.map((step, i) => (
                    <span
                      key={step.number}
                      className={`h-1 transition-all duration-300 ${
                        i === activeIndex ? 'w-6 bg-accent' : 'w-2 bg-white/20'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
