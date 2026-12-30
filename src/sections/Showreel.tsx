import { motion, useReducedMotion } from 'framer-motion'
import { Film, Play } from 'lucide-react'
import { Picture } from '../components/Picture'
import { Reveal } from '../components/Reveal'
import { site } from '../data/site'

interface ShowreelProps {
  onPlay: () => void
}

export function Showreel({ onPlay }: ShowreelProps) {
  const reduced = useReducedMotion()
  const configured = Boolean(site.showreel.videoUrl.trim())

  return (
    <section id="showreel" className="relative scroll-mt-20 overflow-hidden border-t border-white/10 bg-charcoal py-24 sm:py-36">
      <div className="section-container">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <Reveal>
            <div className="flex items-center gap-4">
              <span className="h-px w-10 bg-accent/70" />
              <p className="eyebrow">03 / Showreel</p>
            </div>
            <h2 className="mt-6 font-display text-[clamp(2.4rem,6.2vw,5.5rem)] font-extrabold uppercase leading-[0.96] tracking-[-0.05em]">
              MOTION IN <span className="text-accent">FOCUS.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-sm text-base leading-[1.75] text-muted">{site.showreel.caption}</p>
          </Reveal>
        </div>

        <Reveal clip delay={0.12} className="mt-12">
          <div className="group relative">
            <button
              type="button"
              onClick={onPlay}
              aria-label={configured ? 'Play showreel' : 'Open showreel placeholder preview'}
              data-cursor="view"
              className="art-frame relative block aspect-[16/9] w-full overflow-hidden border border-white/15 text-left transition-colors duration-500 hover:border-accent/70"
            >
              <Picture
                src={site.showreel.poster}
                avif={site.showreel.posterAvif}
                blur={site.showreel.posterBlur}
                alt="Cinematic showreel preview still — demonstration artwork"
                className="h-full w-full"
                imgClassName="transition-transform duration-[1.4s] ease-out group-hover:scale-[1.045]"
              />
              <div className="absolute inset-0 bg-void/30 transition-colors duration-500 group-hover:bg-void/15" />
              <div className="absolute inset-0 bg-gradient-to-t from-void/85 via-transparent to-void/25" />
              <div className="art-vignette" />

              <div className="absolute inset-x-5 top-5 z-10 flex items-start justify-between sm:inset-x-8 sm:top-7">
                <span className="label-mono flex items-center gap-2 border border-accent/45 bg-void/80 px-3 py-1.5 text-[10px] text-accent">
                  <Film className="h-3 w-3" />
                  {configured ? 'Showreel' : 'Placeholder Reel'}
                </span>
                <span className="label-mono hidden text-[10px] text-white/60 sm:block">
                  Fullscreen Playback Ready
                </span>
              </div>

              <span className="absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-5">
                <motion.span
                  className="flex h-20 w-20 items-center justify-center rounded-full border border-white/45 bg-void/50 backdrop-blur-sm transition-all duration-500 group-hover:scale-110 group-hover:border-accent group-hover:bg-accent group-hover:text-void sm:h-28 sm:w-28"
                  animate={
                    reduced
                      ? undefined
                      : {
                          boxShadow: [
                            '0 0 0 0 rgba(255,106,43,0)',
                            '0 0 0 20px rgba(255,106,43,0.14)',
                            '0 0 0 0 rgba(255,106,43,0)',
                          ],
                        }
                  }
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Play className="ml-1 h-6 w-6 fill-current sm:h-9 sm:w-9" />
                </motion.span>
                <span className="label-mono text-[10px] tracking-[0.25em] text-white/85">
                  {configured ? 'Play Reel' : 'Preview'}
                </span>
              </span>

              <div className="absolute inset-x-5 bottom-5 z-10 flex items-end justify-between gap-4 sm:inset-x-8 sm:bottom-7">
                <div>
                  <p className="font-display text-lg font-bold uppercase tracking-tight sm:text-2xl">
                    {site.showreel.title}
                  </p>
                  <p className="mt-1 text-xs text-white/65">{site.showreel.placeholderNote}</p>
                </div>
                <span className="label-mono hidden text-[10px] text-white/50 md:block">
                  YouTube · Vimeo · Local MP4
                </span>
              </div>
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
