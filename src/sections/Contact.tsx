import { ArrowUpRight, Copy, Check, Mail } from 'lucide-react'
import { useState } from 'react'
import { ConfigurableLink } from '../components/ConfigurableLink'
import { Reveal } from '../components/Reveal'
import { site } from '../data/site'

export function Contact() {
  const [showEmailHint, setShowEmailHint] = useState(false)
  const [copied, setCopied] = useState(false)
  const emailConfigured = Boolean(site.email.trim())

  const copyEmail = async () => {
    if (!emailConfigured) {
      setShowEmailHint((v) => !v)
      return
    }
    try {
      await navigator.clipboard.writeText(site.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setShowEmailHint(true)
    }
  }

  return (
    <section id="contact" className="relative scroll-mt-20 overflow-hidden border-t border-white/10 bg-ink py-24 sm:py-32">
      <div
        className="pointer-events-none absolute bottom-0 left-1/2 h-96 w-[700px] -translate-x-1/2 translate-y-1/2 rounded-full bg-accent/10 blur-[130px]"
        aria-hidden="true"
      />

      <div className="section-container relative z-10">
        <div className="mx-auto max-w-4xl text-center">
          <Reveal>
            <div className="mb-6 flex items-center justify-center gap-4">
              <span className="h-px w-10 bg-accent/70" />
              <p className="eyebrow">06 / Contact</p>
              <span className="h-px w-10 bg-accent/70" />
            </div>
            <h2 className="font-display text-[clamp(2.5rem,7.5vw,6.5rem)] font-extrabold uppercase leading-[0.94] tracking-[-0.05em]">
              HAVE A PROJECT <span className="text-accent">IN MIND?</span>
            </h2>
            <p className="mx-auto mt-7 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Whether it&apos;s a collaboration, a creative challenge or just a conversation about 3D
              art — I&apos;d love to hear from you.
            </p>
          </Reveal>

          {/* Primary email action */}
          <Reveal delay={0.1} className="mt-12">
            <div className="flex flex-col items-center gap-4">
              {emailConfigured ? (
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={`mailto:${site.email}`}
                    className="group inline-flex items-center gap-4 bg-accent px-7 py-5 font-display text-lg font-bold uppercase tracking-tight text-ink transition-colors hover:bg-white sm:px-10 sm:text-2xl"
                  >
                    <Mail className="h-5 w-5 sm:h-6 sm:w-6" />
                    {site.email}
                    <ArrowUpRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    aria-label="Copy email address"
                    className="flex h-[62px] w-[62px] items-center justify-center border border-white/20 text-white transition-colors hover:border-accent hover:text-accent"
                  >
                    {copied ? <Check className="h-5 w-5 text-accent" /> : <Copy className="h-5 w-5" />}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowEmailHint((v) => !v)}
                  aria-expanded={showEmailHint}
                  className="group inline-flex items-center gap-4 border border-accent/60 bg-accent/5 px-7 py-5 font-display text-base font-bold uppercase tracking-tight text-white transition-colors hover:bg-accent hover:text-ink sm:px-10 sm:text-xl"
                >
                  <Mail className="h-5 w-5 text-accent group-hover:text-ink" />
                  Add Your Email Address
                  <ArrowUpRight className="h-5 w-5" />
                </button>
              )}

              {(showEmailHint || !emailConfigured) && (
                <p
                  role={showEmailHint ? 'status' : undefined}
                  className={`text-xs leading-relaxed ${showEmailHint ? 'text-accent' : 'text-white/40'}`}
                >
                  {showEmailHint
                    ? 'Set site.email in src/data/site.ts to activate direct email contact.'
                    : 'Editable placeholder — set site.email in src/data/site.ts'}
                </p>
              )}
            </div>
          </Reveal>

          {/* Socials */}
          <Reveal delay={0.16} className="mt-16 border-t border-white/10 pt-10">
            <p className="eyebrow mb-7">Connect &amp; Follow</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {Object.values(site.socials).map((social) => (
                <ConfigurableLink
                  key={social.id}
                  href={social.href}
                  label={social.label}
                  hint={social.handle}
                  className="group flex items-center justify-between border border-white/12 bg-charcoal/60 px-5 py-5 text-left transition-colors hover:border-accent hover:bg-charcoal"
                >
                  <span className="flex flex-col">
                    <span className="font-display text-base font-bold uppercase tracking-tight transition-colors group-hover:text-accent">
                      {social.label}
                    </span>
                    <span className="mt-1 text-[11px] text-white/40">
                      {social.href ? 'Visit profile' : 'Add link in site.ts'}
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-white/40 transition-all group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </ConfigurableLink>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
