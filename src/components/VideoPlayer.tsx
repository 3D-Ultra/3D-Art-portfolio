import { Film, Maximize2 } from 'lucide-react'
import { useRef } from 'react'
import { asset } from '../utils/assets'
import { resolveVideoSource } from '../utils/video'

interface VideoPlayerProps {
  url?: string
  poster?: string
  title: string
  emptyTitle?: string
  emptyMessage?: string
}

/**
 * Unified video player for local MP4/WebM, YouTube and Vimeo links,
 * with fullscreen playback and an honest "coming soon" state.
 */
export function VideoPlayer({
  url,
  poster,
  title,
  emptyTitle = 'Showreel Coming Soon',
  emptyMessage,
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const source = resolveVideoSource(url)

  const goFullscreen = () => {
    const el = containerRef.current
    if (!el) return
    if (document.fullscreenElement) {
      void document.exitFullscreen()
    } else if (el.requestFullscreen) {
      void el.requestFullscreen()
    }
  }

  return (
    <div ref={containerRef} className="relative aspect-video w-full overflow-hidden bg-black">
      {source.type === 'none' ? (
        <>
          {poster && (
            <img
              src={asset(poster)}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
          )}
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-void/60 px-6 text-center">
            <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-accent/60 text-accent">
              <Film className="h-7 w-7" />
            </span>
            <p className="font-display text-2xl font-extrabold uppercase tracking-tight sm:text-4xl">
              {emptyTitle}
            </p>
            {emptyMessage && (
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{emptyMessage}</p>
            )}
          </div>
        </>
      ) : source.type === 'embed' ? (
        <iframe
          src={source.src}
          title={title}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <video
          src={asset(source.src)}
          poster={poster ? asset(poster) : undefined}
          controls
          autoPlay
          playsInline
          preload="metadata"
          className="h-full w-full object-contain"
        >
          Your browser does not support HTML5 video.
        </video>
      )}

      {source.type !== 'none' && (
        <button
          type="button"
          onClick={goFullscreen}
          aria-label="Toggle fullscreen playback"
          title="Fullscreen"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center border border-white/25 bg-void/75 text-white backdrop-blur-sm transition-colors hover:border-accent hover:text-accent"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
