import { useEffect } from 'react'
import { lenis, startLenis } from './lib/lenis'
import { isLoaderDone, onLoaderDone } from './lib/loader'
import Gradient from './components/Gradient'
import Navbar from './components/Navbar'
import SideRail from './components/SideRail'
import FigureStage from './components/stage/FigureStage'
import Section, { SectionHeader } from './components/Section'
import Hero from './components/hero/Hero'
import ProofStats from './components/hero/ProofStats'
import VideoReveal from './components/intro/VideoReveal'
import LiveSites from './components/sites/LiveSites'
import WorkFolders from './components/work/WorkFolders'
import WorkPanels from './components/work/WorkPanels'
import { LAB } from './data/lab'
import Bookshelf from './components/books/Bookshelf'
import ContactCard from './components/contact/ContactCard'
import Footer from './components/Footer'
import Skills from './components/Skills'
// The blurred backdrop gradient is kept in the system but hidden for the flat look. Flip to bring it back.
const SHOW_BACKDROP_GRADIENT = false

// Page width and even side gutters (section links live in the header now, so no rail gutter on the left).
const PAGE = 'mx-auto w-full max-w-[1440px] px-5 md:px-10'

function App() {
  // Smooth, weighted scrolling for the whole page (skipped for reduced motion).
  // Held still while the page loader is up, so the visitor lands at the top when it lifts.
  useEffect(() => {
    const stopLenis = startLenis()
    if (isLoaderDone()) return stopLenis
    lenis?.stop()
    const unsubscribe = onLoaderDone(() => lenis?.start())
    return () => {
      unsubscribe()
      stopLenis()
    }
  }, [])

  return (
    <>
      {SHOW_BACKDROP_GRADIENT && (
        <Gradient className="pointer-events-none fixed -top-[25%] -right-[15%] -z-10 h-[55vw] w-[55vw] opacity-100 transition-opacity duration-300 dark:opacity-40" />
      )}
      <Navbar />
      <SideRail />
      {/* The particle figure: one fixed full-screen layer behind the content that the scroll carries from
          section to section (hero → intro video). */}
      <FigureStage />

      {/* overflow-x-clip keeps wide decorations from adding sideways scroll; clip (not hidden) keeps sticky
          and scroll behaviour intact. */}
      <main className="overflow-x-clip">
        <div className={PAGE}>
          <section id="about" className="scroll-mt-24 pt-4 pb-16">
            <Hero />
          </section>
        </div>

        {/* Full-width: the giant "HELLO." that zooms into the intro video */}
        <VideoReveal />

        <div className={PAGE}>
          <section aria-label="Proof" data-figure="proof" className="py-16 md:py-24">
            <ProofStats />
          </section>

          <Section id="skills" title="Skills & technologies" intro="The stack I ship with, from model to database.">
            <Skills />
          </Section>

        </div>

        {/* Full-width: the website row runs edge to edge, neighbouring sites peeking in at the sides */}
        <section id="sites" className="scroll-mt-24 py-16 md:py-24">
          {/* Plain side padding so the headline centres on the same line as the row */}
          <div className="mx-auto w-full max-w-[1440px] px-5">
            <SectionHeader center title="Websites" intro="Sites I've designed and built. Drag through them." />
          </div>
          <LiveSites />
        </section>

        <div className={PAGE}>
          <Section id="work" title="Selected work" intro="Case studies and architecture write-ups. Open a folder to read the files.">
            <WorkFolders />
          </Section>

          <Section id="lab" title="The lab" intro="What I'm learning in public right now.">
            <WorkPanels items={LAB} />
          </Section>

          <Section id="blog" title="On my shelf" intro="Books I'm reading and the ones that stuck with me.">
            <Bookshelf />
          </Section>

          <Section id="contact">
            <ContactCard />
          </Section>
        </div>
      </main>

      <Footer page={PAGE} />
    </>
  )
}

export default App
