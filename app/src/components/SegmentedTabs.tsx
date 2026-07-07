import { cn } from '../lib/cn'

// Master Spec §4.6 / Blueprint §5 — segmented control (e.g. Estimate · Scope · Email).
// Active tab: forest underline + charcoal label (render 07); inactive steel.
export function SegmentedTabs({
  tabs,
  value,
  onChange,
}: {
  tabs: string[]
  value: string
  onChange?: (t: string) => void
}) {
  return (
    <div className="flex w-full border-b border-line">
      {tabs.map((t) => {
        const on = t === value
        return (
          <button
            key={t}
            type="button"
            onClick={() => onChange?.(t)}
            className={cn(
              'relative flex-1 px-2 pb-2.5 pt-1 text-body-lg font-semibold transition-colors',
              on ? 'text-charcoal' : 'text-steel',
            )}
          >
            {t}
            {on && <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-forest" />}
          </button>
        )
      })}
    </div>
  )
}
