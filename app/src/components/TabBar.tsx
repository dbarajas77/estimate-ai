import { Clock, LayoutGrid, Settings } from 'lucide-react'
import { cn } from '../lib/cn'

export type TabKey = 'home' | 'history' | 'settings'

const tabs: { key: TabKey; label: string; Icon: typeof Clock }[] = [
  { key: 'home', label: 'Home', Icon: LayoutGrid },
  { key: 'history', label: 'History', Icon: Clock },
  { key: 'settings', label: 'Settings', Icon: Settings },
]

// Master Spec §3.10 — 3 tabs, 64px, paper bg, top hairline. Active=forest (render 04),
// inactive=steel. No badges.
export function TabBar({ active, onChange }: { active: TabKey; onChange?: (k: TabKey) => void }) {
  return (
    <nav className="flex h-16 w-full items-stretch border-t border-line bg-paper">
      {tabs.map(({ key, label, Icon }) => {
        const on = key === active
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange?.(key)}
            className={cn(
              'flex flex-1 flex-col items-center justify-center gap-0.5',
              on ? 'text-forest' : 'text-steel',
            )}
          >
            <Icon size={22} strokeWidth={1.75} />
            <span className={cn('text-caption', on ? 'font-semibold' : 'font-medium')}>{label}</span>
          </button>
        )
      })}
    </nav>
  )
}
