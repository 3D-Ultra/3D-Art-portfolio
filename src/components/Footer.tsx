import { ArrowUpRight } from 'lucide-react'
import { site } from '../data/site'
import { ConfigurableLink } from './ConfigurableLink'

const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'explore-3d', label: 'Explore in 3D' },
  { id: 'work', label: 'Work' },
  { id: 'showreel', label: 'Showreel' },
  { id: 'skills', label: 'Skills' },
  { id: 'process', label: 'Process' },
  { id: 'contact', label: 'Contact' },
]

const BUILD_YEAR = new Date().getFullYear()

interface FooterProps {
  onNavigate: (target: string) => void
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-void">
      <div className="section-container py-16 sm:py-24">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <button
              type="button"
              onClick={() => onNavigate('#top')}
              className="font-display text-3xl font-extrabold uppercase tracking-tight sm:text-4xl"
            >
              {site.brand.name}
              <span className="text-accent">.</span>
            </button>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">
              {site.brand.subtitle}. {site.brand.intro}
            </p>
            <p className="label-mono mt-6 text-[10px] text-white/40">{site.brand.status}</p>
          </div>

          <div>
            <p className="eyebrow mb-5">Navigate</p>
            <ul className="space-y-3">
              {LINKS.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(`#${link.id}`)}
                    className="text-sm text-muted transition-colors hover:text-accent"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-5">Elsewhere</p>
            <ul className="space-y-3">
              {[site.socials.github, site.socials.artstation, site.socials.instagram, site.socials.youtube].map(
                (social) => (
                  <li key={social.id}>
                    <ConfigurableLink
                      href={social.href}
                      label={social.label}
                      hint={social.handle}
                      className="group inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-accent"
                    >
                      <span>{social.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </ConfigurableLink>
                  </li>
                ),
              )}
            </ul>
          </div>
        </div>

        <div className="wordmark-cq mt-16 overflow-hidden border-t border-white/10 pt-6">
          <p className="footer-wordmark select-none whitespace-nowrap font-display font-extrabold uppercase leading-[0.85] text-stroke">
            {site.brand.name}
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 text-[11px] text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {BUILD_YEAR} {site.brand.name}. All rights reserved.</p>
          <p>{site.footerNote}</p>
        </div>
      </div>
    </footer>
  )
}
