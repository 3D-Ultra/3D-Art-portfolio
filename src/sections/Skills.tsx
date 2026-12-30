import { motion, useReducedMotion } from 'framer-motion'
import { Box, Clapperboard, Cpu } from 'lucide-react'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { site } from '../data/site'

const SOFTWARE_ICONS = [Box, Clapperboard, Cpu]

export function Skills() {
  const reduced = useReducedMotion()

  return (
    <section id="skills" className="relative scroll-mt-20 border-t border-white/10 bg-ink py-24 sm:py-32">
      <div className="section-container">
        <SectionHeading
          eyebrow="04 / Skills & Software"
          title="THE CREATIVE TOOLKIT."
          description="A growing set of 3D disciplines and the tools I use to explore them — always learning, always refining."
        />

        <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          {/* Skills grid — honest, no invented percentages */}
          <div>
            <div className="mb-6 flex items-center justify-between">
              <p className="eyebrow !text-white">Disciplines</p>
              <span className="label-mono text-[10px] text-white/35">
                {String(site.skills.length).padStart(2, '0')} Areas
              </span>
            </div>

            <div className="grid grid-cols-1 gap-px border border-white/10 bg-white/10 sm:grid-cols-3">
              {site.skills.map((skill, i) => (
                <motion.div
                  key={skill}
                  initial={reduced ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: reduced ? 0.01 : 0.5, delay: reduced ? 0 : i * 0.045 }}
                  className="group relative flex min-h-[132px] flex-col justify-between overflow-hidden bg-ink p-5 transition-colors duration-300 hover:bg-charcoal"
                >
                  <span className="font-mono text-[10px] text-accent/70">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold uppercase leading-tight tracking-tight transition-colors group-hover:text-accent sm:text-lg">
                      {skill}
                    </h3>
                    <span className="mt-3 block h-px w-full bg-white/10" />
                    <motion.span
                      className="absolute bottom-0 left-0 h-[2px] bg-accent"
                      initial={{ width: '0%' }}
                      whileHover={{ width: '100%' }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Software stack */}
          <div>
            <div className="mb-6 flex items-center justify-between">
              <p className="eyebrow !text-white">Software</p>
              <span className="label-mono text-[10px] text-white/35">Daily &amp; Exploring</span>
            </div>

            <div className="space-y-4">
              {site.software.map((item, i) => {
                const Icon = SOFTWARE_ICONS[i % SOFTWARE_ICONS.length]
                return (
                  <Reveal key={item.name} delay={i * 0.08}>
                    <div className="group relative overflow-hidden border border-white/10 bg-charcoal/60 p-6 transition-colors duration-500 hover:border-accent/50">
                      <div className="flex items-start justify-between gap-4">
                        <span className="flex h-11 w-11 items-center justify-center border border-white/15 text-accent transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-ink">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="label-mono text-[9px] text-accent">{item.role}</span>
                      </div>
                      <h3 className="mt-6 font-display text-2xl font-bold uppercase tracking-tight">
                        {item.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{item.note}</p>
                      <div className="mt-5 h-px w-full bg-white/10">
                        <motion.div
                          className="h-full bg-accent"
                          initial={reduced ? { width: '18%' } : { width: '0%' }}
                          whileInView={{ width: '18%' }}
                          viewport={{ once: true }}
                          transition={{ duration: reduced ? 0.01 : 1, delay: reduced ? 0 : 0.15 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </div>
                    </div>
                  </Reveal>
                )
              })}
            </div>

            <Reveal delay={0.25}>
              <p className="mt-6 text-xs leading-relaxed text-white/40">
                Skills are shown as areas of practice and exploration, not proficiency ratings.
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
