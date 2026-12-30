/** Convert a user-supplied showreel URL into an embeddable player URL, or null for direct video files. */
export function resolveShowreelSource(url: string): { type: 'embed' | 'video' | 'none'; src: string } {
  const trimmed = url.trim()
  if (!trimmed) return { type: 'none', src: '' }

  const yt = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
  )
  if (yt) return { type: 'embed', src: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0` }

  const vimeo = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeo) return { type: 'embed', src: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1` }

  if (/\.(mp4|webm|ogg|m4v)(\?.*)?$/i.test(trimmed)) {
    return { type: 'video', src: trimmed }
  }

  return { type: 'video', src: trimmed }
}
