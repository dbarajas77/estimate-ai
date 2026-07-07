import type { ReactNode } from 'react'
import { cn } from '../lib/cn'

interface JobCardProps {
  icon: ReactNode
  label: string
  sublabel?: string
  disabled?: boolean
  onClick?: () => void
}

// Master Spec §3.1 / §2.5 — clipboard-style card: white, 1px line, brass icon
// top-left, all-caps Roboto Slab label, 3px left rule (forest at rest -> brass on
// press). min-height 104px, 2-col grid on mobile.
export function JobCard({ icon, label, sublabel, disabled, onClick }: JobCardProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'group flex min-h-[104px] w-full flex-col items-start gap-2 rounded-lg border border-line bg-paper',
        'border-l-[3px] border-l-forest p-4 text-left shadow-card transition-all duration-[var(--dur-tap)] ease-out',
        'active:scale-[0.98] active:border-l-brass active:bg-brass-tint',
        'disabled:opacity-40 disabled:pointer-events-none',
      )}
    >
      <span className="text-brass">{icon}</span>
      <span className="mt-auto">
        <span className="label-caps block text-body-lg font-bold leading-tight text-charcoal">
          {label}
        </span>
        {sublabel && <span className="mt-0.5 block text-caption text-steel">{sublabel}</span>}
      </span>
    </button>
  )
}
