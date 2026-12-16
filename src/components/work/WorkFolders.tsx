import { useEffect, useState } from 'react'
import GlassFolder from '../ui/glass-folder-cards'
import { PROJECTS } from '../../data/projects'
import { FOLDERS } from '../../data/folders'
import { STACK_ICON } from '../../data/skills'
import SkillLogo from '../skills/SkillLogo'
import { DOCS } from '../../data/docs'
import FileViewer from './FileViewer'

/**
 * Folder width for the screen, sized so the row count fits the page's content width:
 *   phones 320 (one per row) · tablets 400 (one) · 1024px+ 360 (two) · 1280px+ 320 (three) · 1440px+ 360 (three)
 */
const WIDTHS: [query: string, width: number][] = [
  ['(min-width: 1440px)', 360],
  ['(min-width: 1280px)', 320],
  ['(min-width: 1024px)', 360],
  ['(min-width: 640px)', 400],
]

function useFolderWidth() {
  const pick = () => WIDTHS.find(([q]) => window.matchMedia(q).matches)?.[1] ?? 320
  const [width, setWidth] = useState(() => (typeof window !== 'undefined' ? pick() : 320))
  useEffect(() => {
    const lists = WIDTHS.map(([q]) => window.matchMedia(q))
    const onChange = () => setWidth(pick())
    lists.forEach((mq) => mq.addEventListener('change', onChange))
    return () => lists.forEach((mq) => mq.removeEventListener('change', onChange))
  }, [])
  return width
}

// Entrance delays per folder: shrinking gaps so the grid arrives as one wave.
const DELAYS = [0, 120, 200, 260, 300]

/**
 * Selected work as glass folders on a dotted desk. Hover a folder to lean its glass toward you,
 * click to open it and fan out the files (illustration first, then the key facts).
 */
/** Which file is pulled out of which folder, and the sheet it came from */
type Viewing = { slug: string; index: number; sheet: HTMLElement }

function WorkFolders() {
  const width = useFolderWidth()
  const [viewing, setViewing] = useState<Viewing | null>(null)

  // Pages for a project, in folder order. Only files with a page in data/docs.ts can be pulled out.
  const pagesFor = (slug: string) =>
    (FOLDERS[slug]?.files ?? []).flatMap((file) => {
      const page = DOCS[slug]?.[file.name]
      return page ? [{ name: file.name, page }] : []
    })

  return (
    <div className="relative isolate -mx-5 overflow-hidden px-5 py-12 md:mx-0 md:rounded-[32px] md:px-8 md:py-16">
      {/* Dotted desk */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 text-ink opacity-[0.13]"
        style={{ backgroundImage: 'radial-gradient(currentColor 1.1px, transparent 1.4px)', backgroundSize: '22px 22px' }}
      />

      {/* Wrapping row, centred: three per row on wide screens, two on laptops, one on phones.
          A short last row stays centred instead of hanging on the left. */}
      <div className="mx-auto flex max-w-[1200px] flex-wrap justify-center gap-x-10 gap-y-14">
        {PROJECTS.map((project, i) => {
          const look = FOLDERS[project.slug]
          if (!look) return null
          return (
            <article key={project.slug} className="flex flex-col items-center" style={{ width }}>
              <GlassFolder
                label={project.title}
                meta={project.kind}
                tone={look.tone}
                art={look.art}
                seed={look.seed}
                files={look.files}
                action="none"
                width={width}
                appearDelay={DELAYS[i] ?? 0}
                cover={look.cover}
                coverText={look.coverText}
                onFileSelect={
                  DOCS[project.slug]
                    ? (file, _i, sheet) => {
                        const index = pagesFor(project.slug).findIndex((p) => p.name === file.name)
                        if (index >= 0 && !viewing) setViewing({ slug: project.slug, index, sheet })
                      }
                    : undefined
                }
              />
              <p className="mt-6 max-w-[360px] text-center font-montserrat text-sm leading-relaxed text-muted">
                {project.tagline}
              </p>
              <ul className="mt-3 flex flex-wrap justify-center gap-1.5">
                {project.stack.map((tech) => {
                  const skill = STACK_ICON[tech]
                  return (
                    <li
                      key={tech}
                      className="flex items-center gap-1.5 rounded-full border border-line py-1 pr-2.5 pl-2 font-montserrat text-[11px] font-semibold"
                    >
                      {skill && <SkillLogo skill={skill} className="size-3.5 shrink-0" />}
                      {tech}
                    </li>
                  )
                })}
              </ul>
            </article>
          )
        })}
      </div>

      <p className="mt-12 text-center font-montserrat text-[11px] font-semibold tracking-[0.18em] text-muted uppercase">
        Hover to lean · Click to open
      </p>

      {viewing && (
        <FileViewer
          project={PROJECTS.find((p) => p.slug === viewing.slug)?.title ?? ''}
          pages={pagesFor(viewing.slug)}
          index={viewing.index}
          onIndexChange={(index) => setViewing((v) => (v ? { ...v, index } : v))}
          sheet={viewing.sheet}
          onClosed={() => setViewing(null)}
        />
      )}
    </div>
  )
}

export default WorkFolders
