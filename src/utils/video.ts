export type VideoSource = { type: 'embed' | 'video' | 'none'; src: string }

/**
 * Convert a user-supplied video URL into an embeddable player URL,
 * or a direct video file source. Supports YouTube, Vimeo and local MP4/WebM.
 */
export function resolveVideoSource(url?: string): VideoSource {
  const trimmed = (url ?? '').trim()
  if (!trimmed) return { type: 'none', src: '' }

  const yt = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
  )
  if (yt) {
    return { type: 'embed', src: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0` }
  }

  const vimeo = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeo) return { type: 'embed', src: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1` }

  return { type: 'video', src: trimmed }
}

export const resolveShowreelSource = resolveVideoSource
