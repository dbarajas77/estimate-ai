import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Check } from 'lucide-react'
import { Button } from '../components/Button'
import { MODULES } from '../config/modules'
import type { ModuleKey } from '../config/modules'
import { documentsQueryKey, generateDocument, type GenerateCustomer } from '../hooks/useDocuments'
import { profileQueryKey } from '../hooks/useProfile'
import { clearCaptureDraft } from '../lib/capture-storage'
import { cn } from '../lib/cn'

const ESTIMATE_STEPS = ['Read the job', 'Priced materials', 'Writing the scope', 'Formatting your document']
const INVOICE_STEPS = ['Read the job', 'Priced materials', 'Calculating totals', 'Formatting your invoice']

type GeneratingState = {
  module?: ModuleKey
  transcript?: string
  customer?: GenerateCustomer
}

// Screen 06. Live POST to generate-document (Phase 4).
export default function Generating() {
  const nav = useNavigate()
  const loc = useLocation()
  const qc = useQueryClient()
  const state = (loc.state ?? {}) as GeneratingState
  const module = state.module ?? 'estimate'
  const transcript = state.transcript ?? ''
  const customer = state.customer
  const label = MODULES[module]?.label.toLowerCase() ?? 'document'
  const steps = module === 'invoice' ? INVOICE_STEPS : ESTIMATE_STEPS
  const [active, setActive] = useState(0)
  const [failed, setFailed] = useState(false)
  const [errorDetail, setErrorDetail] = useState('')
  const [retryKey, setRetryKey] = useState(0)
  const ran = useRef(false)

  useEffect(() => {
    if (failed) return
    if (import.meta.env.DEV && new URLSearchParams(loc.search).get('dev') === 'failure') {
      setFailed(true)
      setErrorDetail("We couldn't turn that into a document. The AI response didn't match the expected format.")
      return
    }

    const stepTimer = setInterval(() => setActive((a) => Math.min(a + 1, steps.length - 1)), 1200)

    const run = async () => {
      if (ran.current) return
      ran.current = true
      try {
        if (module !== 'estimate' && module !== 'invoice') {
          throw new Error('Only estimates and invoices are supported in this release.')
        }
        const { document } = await generateDocument(module, transcript, customer)
        clearCaptureDraft()
        await qc.invalidateQueries({ queryKey: documentsQueryKey })
        await qc.invalidateQueries({ queryKey: profileQueryKey })
        nav(`/doc/${document.id}`, { replace: true, state: { from: '/home' } })
      } catch (e) {
        const err = e as Error & { code?: string }
        if (err.code === 'quota_exceeded') {
          nav('/upgrade', { replace: true })
          return
        }
        setErrorDetail(err.message || "We couldn't turn that into a document.")
        setFailed(true)
      }
    }

    void run()

    return () => clearInterval(stepTimer)
  }, [failed, retryKey, module, transcript, customer, nav, qc, loc.search, steps.length])

  const tryAgain = () => {
    ran.current = false
    setFailed(false)
    setErrorDetail('')
    setActive(0)
    setRetryKey((k) => k + 1)
  }

  const editTranscript = () => {
    nav(`/capture/${module}`, { state: { transcript, resumeReview: true } })
  }

  if (failed) {
    return (
      <div className="relative flex min-h-screen flex-col bg-pine px-5 text-on-dark sm:px-8">
        <div className="flex flex-1 flex-col items-center justify-center">
          <h1 className="text-center font-display text-section font-bold">Couldn&apos;t build that one.</h1>
          <p className="mt-3 max-w-[320px] text-center text-body text-on-dark-soft">{errorDetail}</p>
          <div className="mt-8 w-full max-w-[320px] space-y-2">
            <Button variant="primary" onClick={tryAgain}>Try again</Button>
            <Button variant="ghost" onClick={editTranscript} className="text-on-dark-soft">Edit transcript</Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-pine px-5 text-on-dark sm:px-8">
      <h1 className="mb-6 text-center font-display text-section font-bold">Building your {label}.</h1>
      <div className="mb-8 h-0.5 w-full max-w-[240px] overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-brass transition-all duration-700 ease-out"
          style={{ width: `${((active + 1) / steps.length) * 100}%` }}
        />
      </div>
      <div className="space-y-2">
        {steps.map((s, i) => (
          <p
            key={s}
            className={cn(
              'flex items-center gap-2 text-body',
              i < active ? 'text-on-dark-soft' : i === active ? 'text-on-dark' : 'text-on-dark-soft/40',
            )}
          >
            {i < active ? <Check size={16} className="text-brass" /> : <span className="w-4 text-center">{i === active ? '→' : '·'}</span>}
            {s}
          </p>
        ))}
      </div>
      <p className="mt-10 font-mono text-caption text-on-dark-soft" data-mono>about 10 seconds</p>
    </div>
  )
}
