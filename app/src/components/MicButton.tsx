import { Mic } from 'lucide-react'
import { cn } from '../lib/cn'

interface MicButtonProps {
  recording?: boolean
  onClick?: () => void
  className?: string
}

// Master Spec §3.2 — 88px brass circle, white mic (36px). Recording: two expanding
// pulse rings (1.6s loop) + white stop square. Pressed: brass-press, scale .95.
// Reduced motion handled in index.css (rings fade instead of expand).
export function MicButton({ recording = false, onClick, className }: MicButtonProps) {
  return (
    <div className={cn('relative grid place-items-center', className)}>
      {recording && (
        <>
          <span className="pointer-events-none absolute h-[88px] w-[88px] rounded-full bg-brass/40 animate-pulse-ring" />
          <span
            className="pointer-events-none absolute h-[88px] w-[88px] rounded-full bg-brass/40 animate-pulse-ring"
            style={{ animationDelay: '0.8s' }}
          />
        </>
      )}
      <button
        type="button"
        onClick={onClick}
        aria-label={recording ? 'Stop recording' : 'Start recording'}
        aria-pressed={recording}
        className={cn(
          'relative grid h-[88px] w-[88px] place-items-center rounded-full bg-brass text-paper',
          'transition-transform duration-[var(--dur-tap)] ease-out active:scale-95 active:bg-brass-press',
        )}
      >
        {recording ? (
          <span aria-hidden className="h-8 w-8 rounded-[6px] bg-paper" />
        ) : (
          <Mic size={36} strokeWidth={1.75} />
        )}
      </button>
    </div>
  )
}
