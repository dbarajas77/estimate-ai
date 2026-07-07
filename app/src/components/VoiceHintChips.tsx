import { cn } from '../lib/cn'

// Master Spec §3.11 — horizontal scroll of example phrases; tap inserts as draft.
// `dark` variant is for the pine capture screen (Screen 05).
export function VoiceHintChips({
  hints,
  dark = false,
  onPick,
}: {
  hints: string[]
  dark?: boolean
  onPick?: (hint: string) => void
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {hints.map((h) => (
        <button
          key={h}
          type="button"
          onClick={() => onPick?.(h)}
          className={cn(
            'shrink-0 whitespace-nowrap rounded-full border px-3 py-2 text-caption',
            dark
              ? 'border-on-dark-soft/40 text-on-dark-soft active:bg-white/5'
              : 'border-line text-steel active:bg-bone',
          )}
        >
          {h}
        </button>
      ))}
    </div>
  )
}
