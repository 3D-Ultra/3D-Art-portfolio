import { useState } from 'react'
import { asset } from '../utils/assets'

interface PictureProps {
  src: string
  avif?: string
  blur?: string
  alt: string
  className?: string
  imgClassName?: string
  loading?: 'lazy' | 'eager'
  fetchPriority?: 'high' | 'low' | 'auto'
  sizes?: string
  /** How the main image fills its box. Defaults to cover. */
  fit?: 'cover' | 'contain'
  /** Surface behind the image while it loads. Use 'none' when layering over a styled stage. */
  background?: 'charcoal' | 'none'
}

/**
 * Modern image component: serves AVIF when provided, WebP otherwise,
 * with a tiny blur-up placeholder while the full render decodes.
 * All paths are resolved against the GitHub Pages base path via asset().
 */
export function Picture({
  src,
  avif,
  blur,
  alt,
  className = '',
  imgClassName = '',
  loading = 'lazy',
  fetchPriority,
  sizes,
  fit = 'cover',
  background = 'charcoal',
}: PictureProps) {
  const [loaded, setLoaded] = useState(false)
  const isExternal = /^(https?:)?\/\//i.test(src)

  return (
    <div
      className={`relative overflow-hidden ${background === 'charcoal' ? 'bg-charcoal' : 'bg-transparent'} ${className}`}
    >
      {blur && !loaded && (
        <img
          src={asset(blur)}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full scale-110 object-cover blur-xl ${imgClassName}`}
        />
      )}
      <picture className="block h-full w-full">
        {avif && <source type="image/avif" srcSet={asset(avif)} sizes={sizes} />}
        {!isExternal && /\.webp(\?.*)?$/i.test(src) && (
          <source type="image/webp" srcSet={asset(src)} sizes={sizes} />
        )}
        <img
          src={asset(src)}
          alt={alt}
          loading={loading}
          decoding="async"
          fetchPriority={fetchPriority}
          onLoad={() => setLoaded(true)}
          className={`h-full w-full ${fit === 'contain' ? 'object-contain' : 'object-cover'} transition-opacity duration-700 ease-out ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
        />
      </picture>
    </div>
  )
}
