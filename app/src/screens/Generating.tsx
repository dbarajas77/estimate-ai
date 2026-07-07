import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import { Button } from '../components/Button'
import { MODULES } from '../config/modules'
import type { ModuleKey } from '../config/modules'
import { cn } from '../lib/cn'

const STEPS = ['Read the job', 'Priced materials', 'Writing the scope', 'Formatting your document']

const MOCK_ERROR =
  "We couldn't turn that into a document. The AI response didn't match the expected format."

type GeneratingState = {
  module?: ModuleKey
  docId?: string
  transcript?: string
}

// Screen 06. Master Spec §4.5. Dark pine (D2). Fake ~3s success round-trip.
export default function Generating() {
  const nav = useNavigate()
  const loc = useLocation()
  const state = (loc.state ?? {}) as GeneratingState
  const module = state.module ?? 'estimate'
  const docId = state.docId ?? 'miller-1'
  const transcript = state.transcript ?? ''
  const label = MODULES[module]?.label.toLowerCase() ?? 'document'
  const [active, setActive] = useState(0)
  const [failed, setFailed] = useState(false)
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    if (failed) return
    const stepTimer = setInterval(() => setActive((a) => Math.min(a + 1, STEPS.length - 1)), 750)
    const done = setTimeout(() => nav(`/doc/${docId}`, { replace: true, state: { from: '/home' } }), 3000)
    return () => {
      clearInterval(stepTimer)
      clearTimeout(done)
    }
  }, [nav, docId, failed, retryKey])

  const tryAgain = () => {
    setFailed(false)
    setActive(0)
    setRetryKey((k) => k + 1)
  }

  const editTranscript = () => {
    nav(`/capture/${module}`, { state: { transcript, resumeReview: true } })
  }

  if (failed) {
    return (
      <div className="relative flex min-h-screen flex-col bg-pine px-5 text-on-dark sm:px-8">
        <button
          type="button"
          onClick={() => setFailed((v) => !v)}
          className="absolute right-4 top-4 rounded-full border border-on-dark-soft/40 px-2 py-1 text-[10px] text-on-dark-soft"
        >
          dev: {failed ? 'success' : 'failure'}
        </button>

        <div className="flex flex-1 flex-col items-center justify-center">
          <h1 className="text-center font-display text-section font-bold">Couldn&apos;t build that one.</h1>
          <p className="mt-3 max-w-[320px] text-center text-body text-on-dark-soft">{MOCK_ERROR}</p>

          <div className="mt-8 w-full max-w-[320px] space-y-2">
            <Button variant="primary" onClick={tryAgain}>
              Try again
            </Button>
            <Button variant="ghost" onClick={editTranscript} className="text-on-dark-soft">
              Edit transcript
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-pine px-5 text-on-dark sm:px-8">
      <button
        type="button"
        onClick={() => setFailed((v) => !v)}
        className="absolute right-4 top-4 rounded-full border border-on-dark-soft/40 px-2 py-1 text-[10px] text-on-dark-soft"
      >
        dev: {failed ? 'success' : 'failure'}
      </button>

      <h1 className="mb-6 text-center font-display text-section font-bold">Building your {label}.</h1>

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

      <p className="mt-10 font-mono text-caption text-on-dark-soft" data-mono>
        about 10 seconds
      </p>
    </div>
  )
}
