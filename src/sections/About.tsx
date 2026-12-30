import { ArrowUpRight, Layers, Sparkles } from 'lucide-react'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { site } from '../data/site'
import { asset } from '../utils/assets'

export function About() {
  const { about, software } = site

  return (
    <section id="about" className="relative scroll-mt-20 border-t border-white/10 bg-ink py-24 sm:py-32">
      <div className="section-container">
        <SectionHeading eyebrow={about.eyebrow} title={about.title} accentWord="DETAIL" />

        <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
          {/* Portrait / studio placeholder */}
          <Reveal className="relative">
            <div className="art-frame relative aspect-[4/5] w-full border border-white/10">
              <img
                src={asset(about.portrait)}
                alt={about.portraitAlt}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-4">
                <span className="label-mono border border-accent/40 bg-ink/80 px-2.5 py-1 text-[9px] text-accent">
                  Portrait Placeholder
                </span>
                <span className="label-mono text-[9px] text-white/50">NILANSHU</span>
              </div>
              <div className="absolute inset-x-0 bottom-0 z-10 border-t border-white/10 bg-ink/80 p-5 backdrop-blur-sm">
                <p className="font-display text-lg font-bold uppercase tracking-tight">{site.brand.name}</p>
                <p className="label-mono mt-1 text-[10px] text-muted">{site.brand.subtitle}</p>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-white/40">
              Replace with your own portrait or studio image via{' '}
              <code className="font-mono text-white/60">site.about.portrait</code>.
            </p>
          </Reveal>

          {/* Bio and interests */}
          <div className="flex flex-col">
            <Reveal delay={0.08}>
              <p className="font-display text-[clamp(1.25rem,2.4vw,1.9rem)] font-semibold leading-[1.4] text-white">
                {about.lead}
              </p>
              <p className="mt-6 text-[0.98rem] leading-relaxed text-muted">{about.secondary}</p>
            </Reveal>

            <Reveal delay={0.15} className="mt-10">
              <div className="flex items-center gap-3">
                <Sparkles className="h-4 w-4 text-accent" />
                <h3 className="eyebrow !text-white">Creative Interests</h3>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
                {about.interests.map((interest, i) => (
                  <div
                    key={interest}
                    className="group flex items-center gap-3 border-b border-white/10 pb-3 transition-colors hover:border-accent/60"
                  >
                    <span className="font-mono text-[10px] text-accent/70">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm text-white/85 transition-colors group-hover:text-white">
                      {interest}
                    </span>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.2} className="mt-10">
              <div className="flex items-center gap-3">
                <Layers className="h-4 w-4 text-accent" />
                <h3 className="eyebrow !text-white">Software</h3>
              </div>
              <div className="mt-5 flex flex-wrap gap-2.5">
                {software.map((item) => (
                  <span
                    key={item.name}
                    className="group inline-flex items-center gap-2 border border-white/15 bg-charcoal px-4 py-2.5 text-sm text-white/90 transition-colors hover:border-accent"
                  >
                    {item.name}
                    <span className="font-mono text-[9px] uppercase tracking-wider text-accent/80">
                      {item.role}
                    </span>
                  </span>
                ))}
              </div>
            </Reveal>
          </div>
        </div>

        {/* Journey / timeline */}
        <div className="mt-24 border-t border-white/10 pt-14 sm:mt-28">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">The Journey</p>
              <h3 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight sm:text-3xl">
                A path of constant learning<span className="text-accent">.</span>
              </h3>
            </div>
            <p className="label-mono max-w-xs text-[10px] leading-relaxed text-white/40">
              Personal milestones — no invented clients, awards or professional experience.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {about.journey.map((step, i) => (
              <Reveal key={step.title} delay={i * 0.07} className="group bg-ink p-6 transition-colors hover:bg-charcoal sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-accent">
                    0{i + 1} · {step.phase}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-white/25 transition-colors group-hover:text-accent" />
                </div>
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
