import { Reveal } from './Reveal'

interface SectionHeadingProps {
  eyebrow: string
  title: string
  description?: string
  align?: 'left' | 'center'
  accentWord?: string
  index?: string
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  accentWord,
  index,
}: SectionHeadingProps) {
  const parts = accentWord ? title.split(accentWord) : null
  const centered = align === 'center'

  return (
    <Reveal className={centered ? 'mx-auto max-w-4xl text-center' : 'max-w-4xl'}>
      <div className={`flex items-center gap-4 ${centered ? 'justify-center' : ''}`}>
        <span className="h-px w-10 bg-accent/70" />
        <p className="eyebrow">{eyebrow}</p>
        {index && <span className="label-mono text-[10px] text-white/30">/ {index}</span>}
      </div>
      <h2 className="mt-6 font-display text-[clamp(2.25rem,6vw,5.25rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.045em]">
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
        <p className={`mt-7 max-w-2xl text-base leading-[1.75] text-muted ${centered ? 'mx-auto' : ''}`}>
          {description}
        </p>
      )}
    </Reveal>
  )
}
