import { useState } from 'react'
import { ArrowUpRight, Link2 } from 'lucide-react'

interface ConfigurableLinkProps {
  href: string
  label: string
  hint?: string
  className?: string
  children?: React.ReactNode
  showHintText?: boolean
}

/**
 * Renders a real external link when configured, or an interactive button that
 * explains where to add the URL — never a dead href or an invented profile URL.
 */
export function ConfigurableLink({
  href,
  label,
  hint = 'Add your URL in src/data/site.ts',
  className = '',
  children,
  showHintText = false,
}: ConfigurableLinkProps) {
  const [showInfo, setShowInfo] = useState(false)
  const configured = Boolean(href.trim())

  if (configured) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        className={className}
      >
        {children ?? (
          <>
            <span>{label}</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </a>
    )
  }

  return (
    <span className="relative inline-flex w-full flex-col items-start">
      <button
        type="button"
        onClick={() => setShowInfo((v) => !v)}
        aria-expanded={showInfo}
        aria-label={`${label} link not configured — click for instructions`}
        title={hint}
        className={className}
      >
        {children ?? (
          <>
            <span>{label}</span>
            <Link2 className="h-4 w-4 opacity-60" aria-hidden="true" />
          </>
        )}
      </button>
      {(showInfo || showHintText) && (
        <span
          role="status"
          className="label-mono mt-2 border border-accent/30 bg-charcoal px-3 py-2 text-[10px] leading-relaxed text-muted"
        >
          {hint}
        </span>
      )}
    </span>
  )
}
