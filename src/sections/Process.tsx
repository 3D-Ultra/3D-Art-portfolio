import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { Reveal } from '../components/Reveal'
import { site } from '../data/site'

export function Process() {
  const [activeIndex, setActiveIndex] = useState(0)
  const reduced = useReducedMotion()
  const active = site.process[activeIndex]

  return (
    <section id="process" className="relative scroll-mt-20 overflow-hidden border-t border-white/10 bg-charcoal py-24 sm:py-36">
      <div
        className="pointer-events-none absolute right-0 top-1/3 h-[500px] w-[500px] translate-x-1/3 rounded-full bg-accent/[0.06] blur-[130px]"
        aria-hidden="true"
      />
      <div className="section-container relative z-10">
        <Reveal>
          <div className="flex items-center gap-4">
            <span className="h-px w-10 bg-accent/70" />
            <p className="eyebrow">06 / Creative Process</p>
          </div>
          <h2 className="mt-6 font-display text-[clamp(2.4rem,6.2vw,5.5rem)] font-extrabold uppercase leading-[0.96] tracking-[-0.05em]">
            FROM IDEA TO <span className="serif-italic font-normal normal-case text-accent">final frame.</span>
          </h2>
          <p className="mt-6 max-w-2xl text-base leading-[1.75] text-muted">
            A repeatable creative workflow that balances technical craft with atmosphere and visual
            storytelling.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-12 lg:mt-20 lg:grid-cols-[1fr_0.85fr] lg:gap-16">
          {/* Interactive workflow timeline */}
          <div role="tablist" aria-label="Creative workflow timeline" className="relative border-l border-white/15 pl-6 sm:pl-9">
            <motion.span
              className="absolute -left-px top-0 w-px bg-accent"
              initial={false}
              animate={{ height: `${((activeIndex + 1) / site.process.length) * 100}%` }}
              transition={reduced ? { duration: 0 } : { duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              aria-hidden="true"
            />
            {site.process.map((step, i) => {
              const isActive = i === activeIndex
              return (
                <div key={step.number} className="relative pb-8 last:pb-0">
                  <span
                    className={`absolute -left-[31px] top-2 flex h-3 w-3 items-center justify-center rounded-full border transition-all sm:-left-[43px] ${
                      isActive
                        ? 'border-accent bg-accent shadow-[0_0_18px_rgba(255,107,53,0.65)]'
                        : 'border-white/30 bg-void'
                    }`}
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    role="tab"
                    id={`process-tab-${i}`}
                    aria-selected={isActive}
                    aria-controls="process-panel"
                    onClick={() => setActiveIndex(i)}
                    onMouseEnter={() => setActiveIndex(i)}
                    className={`group flex w-full items-start gap-5 text-left transition-colors ${
                      isActive ? 'text-white' : 'text-muted hover:text-white'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs tracking-widest transition-colors ${
                        isActive ? 'text-accent' : 'text-white/35 group-hover:text-accent/70'
                      }`}
                    >
                      {step.number}
                    </span>
                    <span className="flex-1 border-b border-white/10 pb-6">
                      <span className="font-display text-xl font-bold uppercase tracking-tight sm:text-2xl">
                        {step.title}
                      </span>
                      <span className="mt-2 block max-w-xl text-sm leading-relaxed text-muted">
                        {step.description}
                      </span>
                    </span>
                    <ArrowUpRight
                      className={`mt-1 h-4 w-4 shrink-0 transition-all duration-300 ${
                        isActive
                          ? 'text-accent'
                          : 'text-white/25 group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                      }`}
                    />
                  </button>
                </div>
              )
            })}
          </div>

          {/* Active stage panel */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Reveal delay={0.1}>
              <div
                id="process-panel"
                role="tabpanel"
                aria-labelledby={`process-tab-${activeIndex}`}
                className="relative min-h-[360px] overflow-hidden border border-white/15 bg-void p-7 sm:min-h-[440px] sm:p-10"
              >
                <div className="pointer-events-none absolute inset-0 opacity-45" aria-hidden="true">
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
                      <span className="font-display text-[clamp(5rem,12vw,9rem)] font-extrabold leading-none text-stroke-accent">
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
