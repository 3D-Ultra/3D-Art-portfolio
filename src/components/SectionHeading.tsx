import { Reveal } from './Reveal'

interface SectionHeadingProps {
  eyebrow: string
  title: string
  description?: string
  align?: 'left' | 'center'
  accentWord?: string
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  accentWord,
}: SectionHeadingProps) {
  const parts = accentWord ? title.split(accentWord) : null
  return (
    <Reveal className={align === 'center' ? 'text-center mx-auto max-w-3xl' : 'max-w-3xl'}>
      <p className="eyebrow mb-5 flex items-center gap-3">
        {align === 'center' && <span className="hidden sm:inline-block h-px w-8 bg-accent/60" />}
        {eyebrow}
        {align === 'center' && <span className="hidden sm:inline-block h-px w-8 bg-accent/60" />}
        {align === 'left' && <span className="h-px w-10 bg-accent/60 inline-block" />}
      </p>
      <h2 className="font-display text-[clamp(2rem,5.2vw,4.25rem)] font-extrabold leading-[1.04] uppercase">
        {parts && parts.length === 2 ? (
          <>
            {parts[0]}
            <span className="text-accent">{accentWord}</span>
            {parts[1]}
          </>
        ) : (
          title
        )}
      </h2>
      {description && (
        <p className="mt-6 max-w-2xl text-[0.98rem] leading-relaxed text-muted sm:text-base">
          {description}
        </p>
      )}
    </Reveal>
  )
}
