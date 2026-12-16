import locopickHome from '../assets/projects/locopick/home.webp'
import locopickVideo from '../assets/projects/locopick/home.mp4'
import kandosHome from '../assets/projects/kandos/home.webp'
import kandosVideo from '../assets/projects/kandos/home.mp4'

export type Site = {
  /** Name on the label under the screen */
  name: string
  /** One line about what the site is */
  summary: string
  /** Shown in the browser bar, e.g. "locopickup.app" */
  address: string
  /** Live link. Leave out while the site isn't live: the card then has no link and says so. */
  url?: string
  /** Home page screenshot, 1440 × 900. Also the video's poster, and what reduced-motion visitors see. */
  image: string
  /**
   * Optional silent scroll-through loop: H.264 MP4, 1280px wide. MP4 only: a VP9 WebM of the same
   * clip failed to decode in Chromium (MEDIA_ERR_DECODE) and the browser never fell back.
   */
  video?: string
}

/**
 * Websites I've built, shown in the "Websites" section as their home page in a browser window.
 * To add one: screenshot its home page at 1440 × 900, save it as webp under src/assets/projects/<slug>/home.webp,
 * and add an entry here. For a video, record a 1440 × 900 scroll-through and encode it to a 1280px H.264 MP4, no audio.
 */
export const SITES: Site[] = [
  {
    name: 'LocoPick',
    summary: 'Marketing site for a white-label courier platform',
    address: 'locopickup.app',
    url: 'https://locopickup.app',
    image: locopickHome,
    video: locopickVideo,
  },
  {
    name: 'Kandos',
    summary: 'Online store redesign for a Sri Lankan chocolate brand',
    address: 'kandos.lk',
    image: kandosHome,
    video: kandosVideo,
  },
]
