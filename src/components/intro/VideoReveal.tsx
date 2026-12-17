import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'motion/react'
import { Pause, Play, RotateCcw, Volume2, VolumeX } from '../../icons'
import VideoTimeline from './VideoTimeline'
import VideoDoodles from './VideoDoodles'
import { cn } from '../../lib/utils'
import { SITE } from '../../data/site'
import thumbnail from '../../assets/thumbnail_intro.jpg'

// Picks up the intro video automatically once it's added; a drifting gradient stands in until then.
const videos = import.meta.glob<string>('../../assets/video/intro.{mp4,webm}', { eager: true, query: '?url', import: 'default' })
const videoSrc = Object.values(videos)[0]

/** Small round control button for the video box. */
function Control({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-full bg-white/85 text-coal shadow-lg shadow-black/10 backdrop-blur-sm transition-colors hover:bg-white"
    >
      {children}
    </button>
  )
}

/**
 * Thumbnail that fully covers the video until it's played: the intro thumbnail image with a
 * dark round play button in the middle. The whole cover is the button.
 */
function VideoCover({ onPlay }: { onPlay: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onPlay}
      aria-label={`Play intro video: Hi, I'm ${SITE.firstName}`}
      initial={false}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="group absolute inset-0 z-10 cursor-pointer overflow-hidden bg-[#fdf1e6]"
    >
      {/* The image has its own dark frame around a rounded card; zoom in so only the card shows */}
      <img
        src={thumbnail}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="absolute inset-0 size-full scale-[1.2] object-cover"
      />

      {/* Play button in the middle */}
      <span className="absolute inset-0 grid place-items-center">
        <span className="grid size-16 place-items-center rounded-full bg-coal text-white shadow-xl shadow-black/25 transition-transform duration-300 ease-out group-hover:scale-105 group-active:scale-95 sm:size-20">
          <Play size={26} className="translate-x-0.5 fill-white" aria-hidden="true" />
        </span>
      </span>
    </motion.button>
  )
}

/**
 * The intro video, after the hero: a rounded player in the video's own shape (never cropped),
 * with a seek bar and play / restart / mute. Shows a thumbnail until clicked, then plays with sound,
 * pausing whenever it scrolls off screen.
 */
function VideoReveal() {
  const boxRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)
  const [paused, setPaused] = useState(false)
  // Nothing plays until the visitor clicks the cover.
  const [started, setStarted] = useState(false)
  // The video's width ÷ height (portrait videos are below 1). Known once its metadata loads.
  const [aspect, setAspect] = useState(16 / 9)

  // Only play while the player is on screen.
  const inView = useInView(boxRef, { amount: 0.4 })
  // Doodles draw in once, the first time the player comes into view.
  const doodlesShown = useInView(boxRef, { amount: 0.4, once: true })
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (started && inView && !paused) void video.play().catch(() => {})
    else video.pause()
  }, [started, inView, paused])

  // The click is a user gesture, so the video can start with sound.
  const start = () => {
    const video = videoRef.current
    if (!video) return
    video.muted = false
    setMuted(false)
    setPaused(false)
    setStarted(true)
    void video.play().catch(() => {})
  }

  const toggleMute = () => {
    const video = videoRef.current
    if (!video) return
    video.muted = !video.muted
    setMuted(video.muted)
  }
  const togglePlay = () => setPaused((p) => !p)
  const restart = () => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = 0
    setPaused(false)
    void video.play()
  }

  const portrait = aspect < 1
  const unmute = () => {
    const video = videoRef.current
    if (!video) return
    video.muted = false
    setMuted(false)
  }

  return (
    // One screen tall. The top 26% is left open for the particle figure, which teleports here from the hero
    // and stands on the player's top edge (components/stage/FigureStage); the player fills the rest.
    <section
      aria-label="Intro video"
      className="mx-auto flex min-h-svh w-full max-w-[1440px] flex-col items-center justify-end overflow-x-clip px-5 pt-[26svh] pb-[6svh] md:px-10"
    >
      {/* Wrapper is exactly the player's size, so the doodles can sit around its edges */}
      <div className="relative mx-auto w-fit">
        <VideoDoodles shown={doodlesShown} muted={started && muted} onUnmute={unmute} />
        <div
          ref={boxRef}
          // The figure reads these: where to stand, and whether to hear the voice.
          data-figure="intro"
          data-playing={started && inView && !paused}
          className="relative isolate overflow-hidden rounded-[28px] bg-coal shadow-2xl shadow-black/10"
          // Sized by height to fit the screen below the figure, in the video's own shape; never wider than
          // the page (or 1120px landscape, 900px tall portrait).
          style={{
            aspectRatio: aspect,
            height: `min(68svh, calc((100vw - 5rem) / ${aspect}), ${portrait ? '900px' : `${Math.round(1120 / aspect)}px`})`,
          }}
        >
          {videoSrc ? (
            <>
              <video
                ref={videoRef}
                src={videoSrc}
                muted
                loop
                playsInline
                preload="metadata"
                onLoadedMetadata={(e) => {
                  const v = e.currentTarget
                  if (v.videoWidth && v.videoHeight) setAspect(v.videoWidth / v.videoHeight)
                }}
                className="absolute inset-0 size-full object-contain"
              />
              <AnimatePresence>{!started && <VideoCover onPlay={start} />}</AnimatePresence>
              {/* Player bar along the bottom: timeline on top, buttons below, over a soft dark fade for contrast */}
              <div
                inert={!started}
                className={cn(
                  'absolute inset-x-0 bottom-0 bg-linear-to-t from-black/60 via-black/30 to-transparent px-4 pt-10 pb-4 transition-opacity duration-300',
                  !started && 'opacity-0',
                )}
              >
                <VideoTimeline videoRef={videoRef} />
                <div className="mt-2 flex items-center gap-2">
                  <Control label={paused ? 'Play' : 'Pause'} onClick={togglePlay}>
                    {paused ? <Play size={18} /> : <Pause size={18} />}
                  </Control>
                  <span className="flex-1" />
                  <Control label="Restart" onClick={restart}>
                    <RotateCcw size={18} />
                  </Control>
                  <Control label={muted ? 'Unmute' : 'Mute'} onClick={toggleMute}>
                    {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                  </Control>
                </div>
              </div>
            </>
          ) : (
            <p className="absolute bottom-6 left-6 rounded-full bg-white/85 px-4 py-2 font-montserrat text-sm font-semibold text-coal backdrop-blur-sm">
              Intro video coming soon
            </p>
          )}
        </div>
      </div>
      <span className="sr-only">Intro video: a short walk through who I am and what I build.</span>
    </section>
  )
}

export default VideoReveal
