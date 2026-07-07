import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import { MODULES } from '../config/modules'
import type { ModuleKey } from '../config/modules'
import { cn } from '../lib/cn'

const STEPS = ['Read the job', 'Priced materials', 'Writing the scope', 'Formatting your document']

// Screen 06. Master Spec §4.5. Dark pine (D2). Fake ~3s success round-trip.
export default function Generating() {
  const nav = useNavigate()
  const loc = useLocation()
  const state = (loc.state ?? {}) as { module?: ModuleKey; docId?: string }
  const module = state.module ?? 'estimate'
  const docId = state.docId ?? 'miller-1'
  const label = MODULES[module]?.label.toLowerCase() ?? 'document'
  const [active, setActive] = useState(0)

  useEffect(() => {
    const stepTimer = setInterval(() => setActive((a) => Math.min(a + 1, STEPS.length - 1)), 750)
    const done = setTimeout(() => nav(`/doc/${docId}`, { replace: true, state: { from: '/home' } }), 3000)
    return () => {
      clearInterval(stepTimer)
      clearTimeout(done)
    }
  }, [nav, docId])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-pine px-8 text-on-dark">
      <h1 className="mb-6 font-display text-section font-bold">Building your {label}.</h1>

      {/* progress line */}
      <div className="mb-8 h-0.5 w-full max-w-[240px] overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-brass transition-all duration-700 ease-out"
          style={{ width: `${((active + 1) / STEPS.length) * 100}%` }}
        />
      </div>

      <div className="space-y-2">
        {STEPS.map((s, i) => (
          <p
            key={s}
            className={cn(
              'flex items-center gap-2 text-body',
              i < active ? 'text-on-dark-soft' : i === active ? 'text-on-dark' : 'text-on-dark-soft/40',
            )}
          >
            {i < active ? (
              <Check size={16} className="text-brass" />
            ) : (
              <span className="w-4 text-center">{i === active ? '→' : '·'}</span>
            )}
            {s}
          </p>
        ))}
      </div>

      <p className="mt-10 font-mono text-caption text-on-dark-soft" data-mono>about 10 seconds</p>
    </div>
  )
}
