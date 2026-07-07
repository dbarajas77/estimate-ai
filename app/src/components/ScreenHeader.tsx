import type { ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import { cn } from '../lib/cn'

interface ScreenHeaderProps {
  title?: ReactNode
  onBack?: () => void
  right?: ReactNode
  dark?: boolean
  className?: string
}

// Shared back-arrow header for interior screens.
export function ScreenHeader({ title, onBack, right, dark, className }: ScreenHeaderProps) {
  return (
    <header className={cn('flex h-14 items-center gap-2 px-2', className)}>
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className={cn(
            'grid h-10 w-10 place-items-center rounded-full',
            dark ? 'text-on-dark active:bg-white/10' : 'text-charcoal active:bg-line',
          )}
        >
          <ChevronLeft size={24} strokeWidth={1.75} />
        </button>
      ) : (
        <span className="w-10" />
      )}
      <div className={cn('min-w-0 flex-1 truncate text-body-lg font-semibold', dark ? 'text-on-dark' : 'text-charcoal')}>
        {title}
      </div>
      <div className="flex items-center gap-1">{right}</div>
    </header>
  )
}
