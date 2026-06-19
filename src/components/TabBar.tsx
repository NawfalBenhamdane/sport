import { NavLink } from 'react-router-dom'
import { DumbbellIcon, AppleIcon, ChartIcon, GearIcon } from './icons'
import type { SVGProps } from 'react'
import type { ComponentType } from 'react'

interface Tab {
  to: string
  label: string
  Icon: ComponentType<SVGProps<SVGSVGElement>>
  end?: boolean
}

const TABS: Tab[] = [
  { to: '/', label: 'Séance', Icon: DumbbellIcon, end: true },
  { to: '/nutrition', label: 'Nutrition', Icon: AppleIcon },
  { to: '/history', label: 'Progrès', Icon: ChartIcon },
  { to: '/settings', label: 'Réglages', Icon: GearIcon },
]

/** Barre d'onglets flottante en verre dépoli (façon iOS). */
export function TabBar() {
  return (
    <nav
      className="fixed inset-x-0 z-40 flex justify-center px-5"
      style={{ bottom: 'max(env(safe-area-inset-bottom), 12px)' }}
    >
      <div className="glass-strong flex w-full max-w-md items-center justify-around rounded-[26px] px-2 py-2">
        {TABS.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className="flex flex-1 flex-col items-center gap-1 rounded-2xl py-1.5 transition-transform active:scale-95"
          >
            {({ isActive }) => (
              <span
                className="flex flex-col items-center gap-1"
                style={{ color: isActive ? 'var(--accent)' : 'var(--text-2)' }}
              >
                <Icon width={25} height={25} strokeWidth={isActive ? 2.2 : 1.8} />
                <span className="text-[11px] font-medium tracking-tight">{label}</span>
              </span>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
