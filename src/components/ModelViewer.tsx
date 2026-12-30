import { AnimatePresence, motion } from 'framer-motion'
import { CircleAlert, Hand, Maximize, Minimize, Mouse, Orbit, RefreshCw, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { FeaturedModel } from '../data/models'
import { useLockBodyScroll } from '../hooks/useLockBodyScroll'
import { asset } from '../utils/assets'
import { Picture } from './Picture'

type ViewerStatus = 'idle' | 'loading' | 'ready' | 'error'

/** Minimal surface of <model-viewer> that this component drives imperatively. */
interface ModelViewerElement extends HTMLElement {
  cameraOrbit: string
  cameraTarget: string
  fieldOfView: string
  loaded: boolean
  updateComplete: Promise<boolean>
  jumpCameraToGoal: () => void
  dismissPoster: () => void
  getCameraOrbit: () => { theta: number; phi: number; radius: number }
}

const MODEL_VIEWER_PRESETS = new Set(['neutral', 'legacy'])

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setMatches(mql.matches)
    onChange()
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [query])

  return matches
}

function resolveEnvironment(image: string) {
  return MODEL_VIEWER_PRESETS.has(image) ? image : asset(image)
}

/**
 * model-viewer caches GLTF loads per URL, including failed ones, so a plain
 * retry of the same URL never hits the network again. A cache-busting query on
 * retries (attempt > 0) forces a fresh request while keeping the first load URL
 * clean. Static hosts ignore the query string and serve the same file.
 */
function withRetryParam(url: string, attempt: number) {
  if (attempt <= 0) return url
  const [base, hash] = url.split('#')
  const sep = base.includes('?') ? '&' : '?'
  return `${base}${sep}retry=${attempt}${hash ? `#${hash}` : ''}`
}

/** Apply every camera / lighting / material setting from the model config. */
function configureElement(el: ModelViewerElement, model: FeaturedModel, attempt: number) {
  const { camera, lighting } = model
  const set = (name: string, value: string) => el.setAttribute(name, value)

  set('alt', model.alt)
  set('camera-controls', '')
  // 'pan-y' keeps vertical page scrolling on touch screens while horizontal
  // and circular drags orbit the model — the best of both worlds on mobile.
  set('touch-action', 'pan-y')
  set('interaction-prompt', 'none')
  set('camera-orbit', camera.orbit)
  set('camera-target', camera.target ?? 'auto auto auto')
  set('field-of-view', camera.fov ?? 'auto')
  set('min-field-of-view', camera.minFov ?? 'auto')
  set('max-field-of-view', camera.maxFov ?? 'auto')
  if (camera.minOrbit) set('min-camera-orbit', camera.minOrbit)
  if (camera.maxOrbit) set('max-camera-orbit', camera.maxOrbit)
  if (camera.disablePan) set('disable-pan', '')
  set('interpolation-decay', String(camera.interpolationDecay ?? 100))
  set('auto-rotate-delay', String(camera.autoRotateDelayMs ?? 1500))
  set('rotation-per-second', camera.rotationPerSecond ?? '20deg')
  set('environment-image', resolveEnvironment(lighting.environmentImage))
  set('exposure', String(lighting.exposure))
  set('tone-mapping', lighting.toneMapping)
  set('shadow-intensity', String(lighting.shadowIntensity))
  set('shadow-softness', String(lighting.shadowSoftness))
  set('loading', 'eager')
  set('reveal', 'auto')
  // src last: everything else is already in place when the request starts.
  set('src', withRetryParam(asset(model.modelPath), attempt))
}

interface ModelViewerProps {
  model: FeaturedModel
  className?: string
}

/**
 * Reusable interactive 3D stage built on <model-viewer>.
 *
 *  • Lazy: the library (+ model, HDR environment) only downloads once the stage
 *    approaches the viewport, and a lightweight poster is shown until then.
 *  • Respectful: turntable auto-rotation pauses off-screen / on hidden tabs and
 *    defaults to off with prefers-reduced-motion.
 *  • Resilient: any load failure falls back to the static poster with a clear
 *    note and a retry button — the section never breaks.
 */
export function ModelViewer({ model, className = '' }: ModelViewerProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const mountRef = useRef<HTMLDivElement>(null)
  const elementRef = useRef<ModelViewerElement | null>(null)
  const libraryRef = useRef<Promise<unknown> | null>(null)

  const [shouldLoad, setShouldLoad] = useState(false)
  const [status, setStatus] = useState<ViewerStatus>('idle')
  const [progress, setProgress] = useState(0)
  const [elementReady, setElementReady] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [inView, setInView] = useState(false)
  const [pageVisible, setPageVisible] = useState(() => document.visibilityState === 'visible')
  const [rotating, setRotating] = useState<boolean | null>(null)
  const [nativeFullscreen, setNativeFullscreen] = useState(false)
  const [pseudoFullscreen, setPseudoFullscreen] = useState(false)

  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const coarsePointer = useMediaQuery('(pointer: coarse)')

  // Effective user preference: an explicit toggle wins, otherwise follow the config
  // and stay still for visitors who prefer reduced motion.
  const wantsAutoRotate = rotating ?? (model.autoRotate && !reducedMotion)
  const autoRotateActive = wantsAutoRotate && inView && pageVisible && status === 'ready'
  const isFullscreen = nativeFullscreen || pseudoFullscreen

  useLockBodyScroll(pseudoFullscreen)

  /* ── 1. Load the library only when the stage nears the viewport ───────── */
  useEffect(() => {
    const node = stageRef.current
    if (!node || shouldLoad) return
    if (typeof IntersectionObserver === 'undefined') {
      // Ancient browser: no lazy-load signal available, so load immediately.
      // oxlint-disable-next-line react/set-state-in-effect
      setShouldLoad(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true)
          observer.disconnect()
        }
      },
      { rootMargin: '500px 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [shouldLoad])

  /* ── 2. Dynamically import <model-viewer> and mount the element ───────── */
  useEffect(() => {
    if (!shouldLoad) return
    let cancelled = false

    // Reset the stage to its loading state while the lazy chunk + model arrive.
    // oxlint-disable-next-line react/set-state-in-effect
    setStatus('loading')
    setProgress(0)

    if (!libraryRef.current) {
      libraryRef.current = import('@google/model-viewer').catch((error: unknown) => {
        libraryRef.current = null
        throw error
      })
    }

    libraryRef.current
      .then(() => {
        if (cancelled) return
        const host = mountRef.current
        if (!host) return

        const el = document.createElement('model-viewer') as ModelViewerElement
        el.className = 'viewer-canvas'

        const onProgress = (event: Event) => {
          const detail = (event as CustomEvent<{ totalProgress?: number }>).detail
          const next = Math.round(Math.min(1, Math.max(0, detail?.totalProgress ?? 0)) * 100)
          setProgress(next)
        }
        const onLoad = () => {
          setProgress(100)
          // model-viewer's built-in poster can stay "revealed = false" when its
          // 100% progress event lands before the load event. Dismissing explicitly
          // (a no-op when already hidden) guarantees the turntable + controls run.
          el.dismissPoster()
          setStatus('ready')
        }
        const onError = () => {
          setStatus('error')
        }

        el.addEventListener('progress', onProgress)
        el.addEventListener('load', onLoad)
        el.addEventListener('error', onError)

        configureElement(el, model, attempt)
        host.replaceChildren(el)
        elementRef.current = el
        setStatus('loading')
        setElementReady(true)
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })

    return () => {
      cancelled = true
      const el = elementRef.current
      elementRef.current = null
      setElementReady(false)
      if (el) el.remove()
    }
  }, [shouldLoad, attempt, model])

  /* ── 3. Pause the turntable when off-screen or on a hidden tab ────────── */
  useEffect(() => {
    const node = stageRef.current
    if (!node) return
    if (typeof IntersectionObserver === 'undefined') {
      // oxlint-disable-next-line react/set-state-in-effect
      setInView(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) setInView(entry.isIntersecting)
      },
      { threshold: 0.02 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onVisibility = () => setPageVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', onVisibility)
    onVisibility()
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  useEffect(() => {
    const el = elementRef.current
    if (!el || !elementReady) return
    el.toggleAttribute('auto-rotate', autoRotateActive)
  }, [elementReady, autoRotateActive, model])

  /* ── 4. Fullscreen (native API + fixed-position fallback for iOS) ─────── */
  useEffect(() => {
    const onFullscreenChange = () => {
      setNativeFullscreen(document.fullscreenElement === stageRef.current)
    }
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [])

  useEffect(() => {
    if (!pseudoFullscreen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPseudoFullscreen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [pseudoFullscreen])

  const toggleAutoRotate = useCallback(() => {
    setRotating(!wantsAutoRotate)
  }, [wantsAutoRotate])

  const resetView = useCallback(async () => {
    const el = elementRef.current
    if (!el) return
    el.cameraOrbit = model.camera.orbit
    el.cameraTarget = model.camera.target ?? 'auto auto auto'
    el.fieldOfView = model.camera.fov ?? 'auto'
    await el.updateComplete
    el.jumpCameraToGoal()
  }, [model])

  const toggleFullscreen = useCallback(async () => {
    const stage = stageRef.current
    if (!stage) return

    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen()
      } catch {
        /* nothing to recover from */
      }
      return
    }
    if (pseudoFullscreen) {
      setPseudoFullscreen(false)
      return
    }
    if (typeof stage.requestFullscreen === 'function' && document.fullscreenEnabled !== false) {
      try {
        await stage.requestFullscreen()
        return
      } catch {
        /* user gesture unavailable or API blocked → fall back below */
      }
    }
    setPseudoFullscreen(true)
  }, [pseudoFullscreen])

  const retry = useCallback(() => {
    setAttempt((value) => value + 1)
  }, [])

  const loading = status === 'loading'
  const failed = status === 'error'
  const ready = status === 'ready'
  const showPoster = Boolean(model.poster) && !ready

  return (
    <div
      ref={stageRef}
      role="group"
      aria-label={`Interactive 3D viewer: ${model.title}`}
      data-model-viewer
      data-state={status}
      data-auto-rotate={autoRotateActive ? 'on' : 'off'}
      data-fullscreen={isFullscreen ? 'true' : 'false'}
      data-pseudo-fullscreen={pseudoFullscreen ? 'true' : 'false'}
      data-in-view={inView ? 'true' : 'false'}
      data-progress={progress}
      className={`viewer-stage relative isolate aspect-[4/5] w-full overflow-hidden border border-white/10 sm:aspect-[6/5] lg:aspect-auto lg:min-h-[560px] xl:min-h-[620px] ${className}`}
    >
      {/* Studio backdrop: deep charcoal with a warm pool of light behind the model */}
      <div className="viewer-backdrop pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-accent/[0.09] blur-[90px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-10 bottom-[16%] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
        aria-hidden="true"
      />

      {/* Live 3D canvas (mounted imperatively after the lazy import resolves) */}
      <div ref={mountRef} className="absolute inset-0 z-[1]" />

      {/* Static poster: shown before load, while loading, and as the error fallback */}
      <AnimatePresence>
        {showPoster && (
          <motion.div
            key="poster"
            data-viewer-poster
            className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center px-8 py-12 sm:px-12 sm:py-10"
            initial={false}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.8, ease: 'easeOut' }}
          >
            <Picture
              src={model.poster!}
              avif={model.posterAvif}
              blur={model.posterBlur}
              alt=""
              fit="contain"
              background="none"
              loading="lazy"
              className="h-full w-full"
              imgClassName="drop-shadow-[0_28px_36px_rgba(0,0,0,0.55)]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom scrim keeps HUD + controls legible over any camera angle */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-36 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
        aria-hidden="true"
      />

      {/* Elegant loading pill — non-blocking so the poster stays in view */}
      <AnimatePresence>
        {loading && (
          <motion.div
            key="loading"
            data-viewer-loading
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute inset-x-0 bottom-[4.6rem] z-[4] flex flex-col items-center gap-2.5 px-6 sm:bottom-24"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: reducedMotion ? 0 : 0.35, ease: 'easeOut' }}
          >
            <div className="flex items-center gap-2.5 border border-white/10 bg-void/75 px-3.5 py-2 backdrop-blur-md">
              <span className="relative flex h-3.5 w-3.5 items-center justify-center" aria-hidden="true">
                <span className="absolute inset-0 rounded-full border border-white/20" />
                <span className="absolute inset-0 animate-spin rounded-full border border-transparent border-t-accent" />
              </span>
              <span className="label-mono text-[9px] text-white/80">Preparing 3D model</span>
              <span className="label-mono w-8 text-right text-[9px] text-white/45">
                {progress > 0 ? `${progress}%` : '···'}
              </span>
            </div>
            <div className="h-px w-40 overflow-hidden bg-white/10" aria-hidden="true">
              <div
                className="h-full bg-accent transition-[width] duration-300 ease-out"
                style={{ width: `${Math.max(6, progress)}%` }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Graceful fallback when the model or WebGL is unavailable */}
      {failed && (
        <div className="absolute inset-0 z-[4] flex items-end justify-center p-4 pb-24 sm:items-center sm:p-8">
          <div
            role="alert"
            data-viewer-error
            className="max-w-sm border border-white/10 bg-void/90 p-5 text-center backdrop-blur-md"
          >
            <CircleAlert className="mx-auto h-5 w-5 text-accent" aria-hidden="true" />
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              {model.unavailableNote ??
                'The interactive model could not be loaded right now. A static preview is shown instead.'}
            </p>
            <button
              type="button"
              onClick={retry}
              className="mt-4 inline-flex items-center gap-2 border border-white/20 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition-colors hover:border-accent hover:bg-accent hover:text-void"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              Reload 3D viewer
            </button>
          </div>
        </div>
      )}

      {/* Top HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[5] flex items-start justify-between gap-3 p-4 sm:p-5">
        <div className="flex items-center gap-2.5 border border-white/10 bg-void/55 px-3 py-1.5 backdrop-blur-sm">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              ready ? 'animate-pulse-soft bg-accent' : failed ? 'bg-white/40' : 'bg-accent/60'
            }`}
            aria-hidden="true"
          />
          <span className="label-mono text-[9px] text-white/80">
            {ready ? 'Live 3D' : failed ? 'Preview' : loading ? 'Loading 3D' : '3D Ready'}
          </span>
          <span className="hidden h-3 w-px bg-white/15 sm:block" aria-hidden="true" />
          <span className="label-mono hidden text-[9px] text-white/45 sm:inline">{model.title}</span>
        </div>
        <span className="label-mono inline-flex items-center gap-1.5 border border-white/10 bg-void/55 px-3 py-1.5 text-[9px] text-white/70 backdrop-blur-sm">
          <Orbit className="h-3 w-3 text-accent" aria-hidden="true" />
          360°
        </span>
      </div>

      {/* Bottom bar: subtle instructions + minimal controls */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] flex items-end justify-between gap-3 p-3 sm:p-5">
        <div className="flex min-w-0 items-center gap-2 pb-2 text-white/60 sm:pb-2.5">
          {coarsePointer ? (
            <Hand className="h-3.5 w-3.5 shrink-0 text-white/50" aria-hidden="true" />
          ) : (
            <Mouse className="h-3.5 w-3.5 shrink-0 text-white/50" aria-hidden="true" />
          )}
          <p className="label-mono truncate text-[9px]">
            <span className="sm:hidden">{coarsePointer ? 'Drag · Pinch to zoom' : 'Drag to rotate'}</span>
            <span className="hidden sm:inline">
              {coarsePointer ? 'Drag to rotate · Pinch to zoom' : 'Drag to rotate · Scroll to zoom'}
            </span>
          </p>
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-1 border border-white/10 bg-void/70 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={toggleAutoRotate}
            aria-label={wantsAutoRotate ? 'Pause auto-rotate' : 'Resume auto-rotate'}
            aria-pressed={wantsAutoRotate}
            title={wantsAutoRotate ? 'Pause auto-rotate' : 'Resume auto-rotate'}
            className={`flex h-10 w-10 items-center justify-center transition-colors ${
              wantsAutoRotate
                ? 'bg-accent text-void'
                : 'text-white/70 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Orbit className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={resetView}
            disabled={!ready}
            aria-label="Reset camera view"
            title="Reset camera view"
            className="flex h-10 w-10 items-center justify-center text-white/70 transition-colors hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-white/70"
          >
            <RotateCcw className="h-[17px] w-[17px]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="flex h-10 w-10 items-center justify-center text-white/70 transition-colors hover:bg-white/5 hover:text-white"
          >
            {isFullscreen ? (
              <Minimize className="h-[18px] w-[18px]" aria-hidden="true" />
            ) : (
              <Maximize className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
