import { cn } from '../lib/cn'

// Master Spec §2.4 / §3.2 — live amplitude bars in brass on the pine capture screen.
// Phase 1 is presentational only; Web Audio analyser wiring lands in Phase 4.
const HEIGHTS = [0.4, 0.7, 1, 0.55, 0.85, 0.35, 0.95, 0.6, 0.8, 0.45, 1, 0.5, 0.75, 0.4, 0.9]

export function Waveform({ active = true, className }: { active?: boolean; className?: string }) {
  return (
    <div className={cn('flex h-16 items-center justify-center gap-1', className)} aria-hidden>
      {HEIGHTS.map((h, i) => (
        <span
          key={i}
          className={cn('w-1 rounded-full bg-brass', active && 'wave-bar')}
          style={{
            height: `${Math.round(h * 100)}%`,
            transformOrigin: 'center',
            animation: active ? `wave ${700 + (i % 5) * 120}ms ease-in-out ${i * 60}ms infinite` : undefined,
            opacity: active ? 1 : 0.55,
          }}
        />
      ))}
    </div>
  )
}
