import { motion } from 'motion/react'
import { cn } from '../../lib/utils'
import Doodle from '../ui/doodle'
import braceOpen from '../../assets/doodles/braces, curly braces, symbol, open, character, line.png'
import braceClose from '../../assets/doodles/braces, curly braces, symbol, close, character, line.png'
import smiley from '../../assets/doodles/emoji, emoticon, smiley, smile, grin, happy, face, emotion, 2.png'
import arrow from '../../assets/doodles/arrow, hand drawn, scribble, doodle, 10.png'
import dots from '../../assets/doodles/snow, rain, drops, weather, sparkle, pattern.png'
import cloud from '../../assets/doodles/cloud, fluff, clouds, 32.png'
import loops from '../../assets/doodles/swirl, loops, doodle, scribble, 97.png'
import curl from '../../assets/doodles/curve, loop, curl, doodle, scribble, 110.png'
import plant from '../../assets/doodles/plant, leaves, leaf, branch, plants, nature, green, 52.png'
import pulse from '../../assets/doodles/pulse, heart rate,.png'
import triangle from '../../assets/doodles/triangle, outline, border, frame, 47.png'
import semicolon from '../../assets/doodles/semicolon, colon, symbol, filled.png'
import circle from '../../assets/doodles/circle, round, mark, 30.png'
import scribble from '../../assets/doodles/scribble, loop, outline, 90.png'

/*
 * Hand-drawn doodles around the intro video, so the portrait player doesn't float in empty space.
 * The PNGs are black line art; they're used as masks over `currentColor`, so they can be tinted
 * (ink or pink) and still show in dark mode.
 *
 * Desktop (lg+) gets the full scene in the side space: { braces } around the player like a code block,
 * a smiley, dots, a cloud, swirls, a plant, a voice line, a play triangle, a semicolon, a ring and a
 * scribble, and a "Turn the sound on" note pointing at the mute button. (No sparkles or speech bubbles.)
 * Nothing goes above the player: that's where the particle figure stands.
 * Smaller screens have no side space, so no doodles show there.
 */

/**
 * Put inside a `relative` wrapper that is exactly the player's size.
 * `shown` plays the entrance (once the player scrolls into view).
 */
function VideoDoodles({ shown, muted, onUnmute }: { shown: boolean; muted: boolean; onUnmute: () => void }) {
  return (
    <>
      {/* Code-block braces either side of the player */}
      <Doodle
        src={braceOpen}
        shown={shown}
        delay={0}
        className="top-1/2 -left-28 hidden h-[46%] w-auto -translate-y-1/2 text-accent lg:block"
      />
      <Doodle
        src={braceClose}
        shown={shown}
        delay={0}
        className="top-1/2 -right-28 hidden h-[46%] w-auto -translate-y-1/2 text-accent lg:block"
      />

      {/* Smiley + dots: lower left */}
      <Doodle
        src={smiley}
        shown={shown}
        delay={0.26}
        rotate={-10}
        className="bottom-[14%] -left-56 hidden w-20 text-ink lg:block"
      />
      <Doodle src={dots} shown={shown} delay={0.3} className="top-[42%] -left-80 hidden w-28 text-ink/40 xl:block" />

      {/* Left side, top to bottom: a cloud, a loop of swirls, a curl further out, a plant at the foot.
          The far-out ones need xl's side space. */}
      <Doodle src={cloud} shown={shown} delay={0.08} rotate={-4} className="top-[4%] -left-60 hidden w-24 text-ink/50 lg:block" />
      <Doodle src={loops} shown={shown} delay={0.16} rotate={-12} className="top-[26%] -left-44 hidden w-14 text-accent lg:block" />
      <Doodle src={curl} shown={shown} delay={0.22} rotate={8} className="top-[18%] -left-[22rem] hidden w-16 text-ink/40 xl:block" />
      <Doodle src={plant} shown={shown} delay={0.36} rotate={-6} className="bottom-0 -left-[22rem] hidden w-24 text-ink/60 xl:block" />

      {/* Right side: a voice line (the video talks), a play triangle, a code semicolon, a ring, a scribble */}
      <Doodle src={pulse} shown={shown} delay={0.1} rotate={-6} className="top-[6%] -right-52 hidden w-28 text-accent lg:block" />
      <Doodle src={triangle} shown={shown} delay={0.18} rotate={90} className="top-[28%] -right-48 hidden w-14 text-ink/60 lg:block" />
      <Doodle src={circle} shown={shown} delay={0.24} className="top-[16%] -right-[22rem] hidden w-20 text-ink/30 xl:block" />
      <Doodle src={semicolon} shown={shown} delay={0.3} rotate={10} className="top-[46%] -right-80 hidden w-8 text-accent xl:block" />
      <Doodle src={scribble} shown={shown} delay={0.38} rotate={-8} className="bottom-[2%] -right-[22rem] hidden w-20 text-ink/40 xl:block" />

      {/* "Turn the sound on" note, with an arrow down to the mute button (bottom-right of the player) */}
      <motion.button
        type="button"
        onClick={onUnmute}
        initial={false}
        animate={{ opacity: shown && muted ? 1 : 0 }}
        transition={{ duration: 0.4, delay: shown && muted ? 0.34 : 0 }}
        tabIndex={muted ? 0 : -1}
        aria-hidden={!muted}
        className={cn(
          'absolute -right-64 bottom-[8.5rem] hidden w-40 text-left text-base leading-tight font-semibold text-ink lg:block',
          !muted && 'pointer-events-none',
        )}
      >
        Turn the sound on<span className="text-accent">.</span>
      </motion.button>
      <Doodle src={arrow} shown={shown && muted} delay={0.4} className="-right-28 bottom-6 hidden w-24 text-ink lg:block" />
    </>
  )
}

export default VideoDoodles
