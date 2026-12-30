import { ArrowUpRight, Maximize, Orbit, RotateCcw, ZoomIn } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ModelViewer } from '../components/ModelViewer'
import { Reveal } from '../components/Reveal'
import { models } from '../data/models'

const GUIDE = [
  { icon: Orbit, label: 'Drag or swipe to orbit the model 360°' },
  { icon: ZoomIn, label: 'Scroll or pinch to zoom into the details' },
  { icon: RotateCcw, label: 'Reset the camera or pause the turntable' },
  { icon: Maximize, label: 'Open fullscreen for a closer look' },
]

const EXTERNAL_LINKS = [
  { key: 'artstationUrl', label: 'ArtStation' },
  { key: 'sketchfabUrl', label: 'Sketchfab' },
] as const

export function ExploreIn3D() {
  const [activeId, setActiveId] = useState(models[0]?.id ?? '')
  const activeModel = useMemo(
    () => models.find((model) => model.id === activeId) ?? models[0],
    [activeId],
  )

  if (!activeModel) return null

  const index = models.findIndex((model) => model.id === activeModel.id)
  const links = EXTERNAL_LINKS.filter(({ key }) => Boolean(activeModel[key]?.trim()))

  return (
    <section
      id="explore-3d"
      aria-labelledby="explore-3d-title"
      className="relative scroll-mt-20 overflow-hidden border-t border-white/10 bg-void py-24 sm:py-32"
    >
      {/* Restrained warm glow echoing the accent — kept low so the model stays the star */}
      <div
        className="pointer-events-none absolute -right-40 top-1/4 h-[34rem] w-[34rem] rounded-full bg-accent/[0.055] blur-[130px]"
        aria-hidden="true"
      />

      <div className="section-container relative">
        {/* Section header */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <Reveal>
            <div className="flex items-center gap-4">
              <span className="h-px w-10 bg-accent/70" />
              <p className="eyebrow">02 / Interactive</p>
            </div>
            <h2
              id="explore-3d-title"
              className="mt-6 font-display text-[clamp(2.5rem,6.6vw,6rem)] font-extrabold uppercase leading-[0.94] tracking-[-0.05em]"
            >
              EXPLORE
              <br />
              <span className="text-accent">IN 3D.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="max-w-md lg:pb-2">
            <p className="text-base leading-[1.75] text-muted">
              Step inside the work. Real-time Blender exports you can orbit, zoom and inspect right in
              your browser — lit in a virtual studio and rendered live as you move around them.
            </p>
            <p className="label-mono mt-5 hidden items-center gap-2.5 text-[10px] text-white/40 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Real-time WebGL · No plugins or downloads
            </p>
          </Reveal>
        </div>

        {/* Model switcher — only appears once more than one model is published */}
        {models.length > 1 && (
          <Reveal delay={0.12} className="mt-12 border-y border-white/10 py-4">
            <div
              role="tablist"
              aria-label="Choose a 3D model to explore"
              className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
            >
              {models.map((model, i) => {
                const selected = model.id === activeModel.id
                return (
                  <button
                    key={model.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveId(model.id)}
                    className={`flex shrink-0 items-center gap-2.5 border px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
                      selected
                        ? 'border-accent bg-accent text-void'
                        : 'border-white/10 text-muted hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <span className="font-mono text-[9px] opacity-60">{String(i + 1).padStart(2, '0')}</span>
                    {model.title}
                  </button>
                )
              })}
            </div>
          </Reveal>
        )}

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-12 xl:gap-16">
          {/* Interactive stage — first on mobile, right column on desktop */}
          <Reveal delay={0.08} className="order-1 lg:order-2">
            <ModelViewer model={activeModel} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5">
              <p className="label-mono text-[9px] text-white/35">
                {activeModel.title} · {activeModel.software} export · {activeModel.lighting.toneMapping.toUpperCase()} tone mapping
              </p>
              <p className="label-mono text-[9px] text-white/35">Rendered live in your browser</p>
            </div>
          </Reveal>

          {/* Model dossier */}
          <Reveal delay={0.16} className="order-2 lg:order-1">
            <div data-model-info className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
              <span className="label-mono text-[10px] text-accent">
                Model {String(index + 1).padStart(2, '0')} / {String(models.length).padStart(2, '0')}
              </span>
              <span className="label-mono text-[10px] text-white/40">Real-time viewer</span>
            </div>

            <h3 className="mt-6 font-display text-[clamp(2.5rem,4.4vw,4rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.045em]">
              {activeModel.title}
            </h3>
            <p className="mt-4 max-w-md text-base leading-[1.75] text-muted">{activeModel.description}</p>

            <dl className="mt-8 grid grid-cols-1 gap-px border border-white/10 bg-white/10 sm:grid-cols-3">
              {[
                { label: 'Software', value: activeModel.software },
                { label: 'Category', value: activeModel.category },
                { label: 'Year', value: String(activeModel.year) },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-4 bg-void px-4 py-3.5 sm:block sm:px-5 sm:py-5"
                >
                  <dt className="label-mono text-[9px] text-white/40">{item.label}</dt>
                  <dd className="font-display text-base font-bold uppercase leading-tight tracking-tight text-white sm:mt-2 sm:text-lg">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            {activeModel.stats && activeModel.stats.length > 0 && (
              <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
                {activeModel.stats.map((stat) => (
                  <div key={stat.label}>
                    <p className="font-display text-xl font-bold leading-none tracking-tight text-white sm:text-2xl">
                      {stat.value}
                    </p>
                    <p className="label-mono mt-2 text-[9px] text-white/40">{stat.label}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-8 border-t border-white/10 pt-6">
              <p className="label-mono text-[10px] text-white/40">How to explore</p>
              <ul className="mt-4 space-y-3">
                {GUIDE.map((item) => (
                  <li key={item.label} className="flex items-center gap-3 text-sm leading-snug text-white/75">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-white/10 bg-charcoal/70 text-accent">
                      <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    {item.label}
                  </li>
                ))}
              </ul>
            </div>

            {links.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-3 border-t border-white/10 pt-6">
                {links.map(({ key, label }) => (
                  <a
                    key={key}
                    href={activeModel[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 border border-white/20 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:border-accent hover:bg-accent hover:text-void"
                  >
                    View on {label}
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
