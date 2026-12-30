import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useRef } from 'react'
import { Picture } from '../components/Picture'
import { Reveal } from '../components/Reveal'
import { site } from '../data/site'

export function About() {
  const { about, introSection } = site
  const reduced = useReducedMotion()
  const visualRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: visualRef,
    offset: ['start end', 'end start'],
  })
  const floatY = useTransform(scrollYProgress, [0, 1], ['6%', '-6%'])

  return (
    <section id="about" className="relative scroll-mt-20 overflow-hidden border-t border-white/10 bg-void py-24 sm:py-36">
      <div
        className="pointer-events-none absolute -left-40 top-1/4 h-[600px] w-[600px] rounded-full bg-accent/[0.05] blur-[130px]"
        aria-hidden="true"
      />

      <div className="section-container relative z-10">
        {/* Editorial introduction */}
        <div className="grid gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
          <div>
            <Reveal>
              <div className="flex items-center gap-4">
                <span className="h-px w-10 bg-accent/70" />
                <p className="eyebrow">{introSection.eyebrow}</p>
              </div>
              <h2 className="mt-7 font-display text-[clamp(2.5rem,6.6vw,6rem)] font-extrabold uppercase leading-[0.94] tracking-[-0.05em]">
                BEYOND THE
                <br />
                <span className="serif-italic font-normal normal-case tracking-[-0.03em] text-accent">
                  imagination.
                </span>
              </h2>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="mt-10 max-w-2xl font-display text-[clamp(1.2rem,2.3vw,1.85rem)] font-semibold leading-[1.45] text-white">
                {introSection.lead}
              </p>
              <p className="mt-6 max-w-xl text-base leading-[1.8] text-muted">
                {introSection.secondary}
              </p>
            </Reveal>

            <Reveal delay={0.18} className="mt-12 border-t border-white/10 pt-8">
              <div className="flex flex-wrap items-center gap-x-10 gap-y-5">
                <div>
                  <p className="label-mono text-[10px] text-white/35">Name</p>
                  <p className="mt-1 font-display text-xl font-bold uppercase tracking-tight">
                    {site.brand.name}
                  </p>
                </div>
                <div>
                  <p className="label-mono text-[10px] text-white/35">Practice</p>
                  <p className="mt-1 text-sm text-white/85">{site.brand.location}</p>
                </div>
                <div>
                  <p className="label-mono text-[10px] text-white/35">Focus</p>
                  <p className="mt-1 text-sm text-white/85">Worlds · Form · Light · Motion</p>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Supporting editorial artwork — overlapping plates with gentle parallax */}
          <div ref={visualRef} className="relative lg:pt-8">
            <Reveal clip className="relative ml-auto w-[86%] sm:w-[78%] lg:w-full">
              <motion.div style={reduced ? undefined : { y: floatY }}>
                <div className="art-frame relative aspect-[4/5] border border-white/12">
                  <Picture
                    src={about.portrait}
                    avif={about.portraitAvif}
                    blur={about.portraitBlur}
                    alt={about.portraitAlt}
                    className="h-full w-full"
                  />
                  <div className="art-vignette" />
                  <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-4">
                    <span className="label-mono border border-accent/45 bg-void/80 px-2.5 py-1 text-[9px] text-accent">
                      Demo Artwork
                    </span>
                    <span className="label-mono text-[9px] text-white/55">001 / Studio</span>
                  </div>
                </div>
              </motion.div>
            </Reveal>

            <Reveal delay={0.18} className="relative -mt-16 w-[68%] sm:-mt-24 sm:w-[54%] lg:-ml-10">
              <div className="art-frame border border-white/15 bg-charcoal shadow-2xl shadow-black/70">
                <Picture
                  src={introSection.artwork}
                  avif={introSection.artworkAvif}
                  blur={introSection.artworkBlur}
                  alt="Atmospheric lighting and material study — demonstration artwork"
                  className="aspect-[16/10] w-full"
                />
              </div>
              <p className="label-mono mt-3 text-[9px] text-white/40">{introSection.artworkCaption}</p>
            </Reveal>
          </div>
        </div>

        {/* Creative interests */}
        <div className="mt-24 border-t border-white/10 pt-12 sm:mt-32">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Areas of Exploration</p>
              <h3 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight sm:text-4xl">
                What I love to <span className="serif-italic font-normal normal-case text-accent">create.</span>
              </h3>
            </div>
            <p className="label-mono max-w-xs text-[10px] leading-relaxed text-white/40">
              Creative interests — not proficiency ratings or professional claims.
            </p>
          </Reveal>

          <div className="mt-10 grid grid-cols-2 gap-px border border-white/10 bg-white/10 sm:grid-cols-4">
            {about.interests.map((interest, i) => (
              <Reveal
                key={interest}
                delay={i * 0.04}
                className="group flex min-h-[112px] flex-col justify-between bg-void p-5 transition-colors duration-300 hover:bg-surface sm:p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-accent/75">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-white/20 transition-colors group-hover:text-accent" />
                </div>
                <span className="font-display text-sm font-bold uppercase leading-tight tracking-tight text-white/90 transition-colors group-hover:text-accent sm:text-base">
                  {interest}
                </span>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Learning journey — preserved honest timeline */}
        <div className="mt-24 border-t border-white/10 pt-12 sm:mt-28">
          <Reveal>
            <p className="eyebrow">The Journey</p>
            <h3 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight sm:text-3xl">
              A path of constant learning<span className="text-accent">.</span>
            </h3>
          </Reveal>

          <div className="relative mt-10 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {about.journey.map((step, i) => (
              <Reveal
                key={step.title}
                delay={i * 0.06}
                className="group bg-void p-6 transition-colors hover:bg-charcoal sm:p-7"
              >
                <span className="font-mono text-[10px] tracking-[0.2em] text-accent">
                  0{i + 1} · {step.phase}
                </span>
                <h4 className="mt-6 font-display text-lg font-bold leading-snug">{step.title}</h4>
                <p className="mt-3 text-sm leading-relaxed text-muted">{step.description}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
