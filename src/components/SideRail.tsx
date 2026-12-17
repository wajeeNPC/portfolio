import { NAV_ITEMS } from '../data/site'
import { useActiveSection } from '../hooks/useActiveSection'

const SECTION_IDS = NAV_ITEMS.map((item) => item.id)

/**
 * Section navigation below lg: a floating pill bar at the bottom of the screen.
 * From lg up the links sit in the centre of the header (Navbar) instead.
 */
function SideRail() {
  const active = useActiveSection(SECTION_IDS)

  return (
    <nav aria-label="Sections" className="fixed inset-x-4 bottom-4 z-40 lg:hidden">
      <ul className="mx-auto flex max-w-sm items-center justify-between rounded-full border border-line bg-surface px-2 py-1.5 shadow-lg shadow-black/5 backdrop-blur-md">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = active === id
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={isActive ? 'true' : undefined}
                className={`flex min-h-11 min-w-12 flex-col items-center justify-center gap-0.5 rounded-full px-2 font-montserrat text-[11px] font-medium transition-colors ${
                  isActive ? 'text-accent' : 'text-muted'
                }`}
              >
                <Icon size={18} aria-hidden="true" />
                {label}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default SideRail
