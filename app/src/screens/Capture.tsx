import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Camera, ChevronDown, Plus, X } from 'lucide-react'
import { MicButton } from '../components/MicButton'
import { Waveform } from '../components/Waveform'
import { VoiceHintChips } from '../components/VoiceHintChips'
import { Button } from '../components/Button'
import { MODULES } from '../config/modules'
import type { ModuleKey } from '../config/modules'
import { useSpeechRecognition } from '../hooks/useSpeechRecognition'
import { clearCaptureDraft, loadCaptureDraft, saveCaptureDraft } from '../lib/capture-storage'
import { cn } from '../lib/cn'

type Phase = 'idle' | 'recording' | 'review'

function fmt(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

const PHOTO_TILES = ['#4a5d4f', '#6b5744', '#3f4a55', '#5a4f3f']

type CaptureRestoreState = {
  transcript?: string
  resumeReview?: boolean
}

type CustomerFields = {
  name: string
  phone: string
  email: string
  address: string
}

function customerFieldValue(customer: CustomerFields, f: string) {
  return f === 'customer' ? customer.name : customer[f as keyof CustomerFields]
}

function setCustomerField(customer: CustomerFields, f: string, value: string): CustomerFields {
  if (f === 'customer') return { ...customer, name: value }
  return { ...customer, [f]: value }
}

// Screen 05. Master Spec §4.4. Web Speech + localStorage (Phase 4).
export default function Capture() {
  const { module } = useParams<{ module: string }>()
  const nav = useNavigate()
  const loc = useLocation()
  const restore = (loc.state ?? {}) as CaptureRestoreState
  const key = (module as ModuleKey) in MODULES ? (module as ModuleKey) : 'estimate'
  const cfg = MODULES[key]

  const speech = useSpeechRecognition()
  const [phase, setPhase] = useState<Phase>(restore.resumeReview ? 'review' : 'idle')
  const [seconds, setSeconds] = useState(0)
  const [transcript, setTranscript] = useState(restore.transcript ?? '')
  const [details, setDetails] = useState(false)
  const [typing, setTyping] = useState(false)
  const [customer, setCustomer] = useState<CustomerFields>({ name: '', phone: '', email: '', address: '' })
  const [showRestore, setShowRestore] = useState(false)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!restore.resumeReview) return
    nav(loc.pathname, { replace: true, state: {} })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one-time restore cleanup
  }, [])

  useEffect(() => {
    const draft = loadCaptureDraft(key)
    if (draft?.transcript && !restore.transcript && !transcript) {
      setShowRestore(true)
    }
  }, [key, restore.transcript, transcript])

  useEffect(() => {
    saveCaptureDraft({
      module: key,
      transcript,
      customer,
    })
  }, [key, transcript, customer])

  useEffect(() => {
    if (phase === 'recording') {
      setTranscript(speech.transcript)
    }
  }, [phase, speech.transcript])

  useEffect(() => {
    if (phase !== 'recording') return
    timer.current = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => {
      if (timer.current) clearInterval(timer.current)
    }
  }, [phase])

  const start = () => {
    speech.resetTranscript()
    setTranscript('')
    setSeconds(0)
    setPhase('recording')
    if (!speech.supported) {
      setTyping(true)
      return
    }
    const ok = speech.start()
    if (!ok) setTyping(true)
  }

  const stop = () => {
    speech.stop()
    setTranscript(speech.transcript)
    setPhase('review')
  }

  const build = () => {
    nav('/generating', {
      state: {
        module: key,
        transcript,
        customer: {
          name: customer.name || undefined,
          phone: customer.phone || undefined,
          email: customer.email || undefined,
          address: customer.address || undefined,
        },
      },
    })
  }

  const restoreDraft = () => {
    const draft = loadCaptureDraft(key)
    if (!draft) return
    setTranscript(draft.transcript)
    setCustomer(draft.customer)
    setPhase('review')
    setShowRestore(false)
  }

  const liveTranscript =
    phase === 'recording' ? [speech.transcript, speech.interim].filter(Boolean).join(' ') : transcript

  return (
    <div className="flex min-h-screen flex-col bg-pine text-on-dark">
      <header className="flex h-14 items-center px-2">
        <button type="button" onClick={() => nav('/home')} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full text-on-dark active:bg-white/10">
          <X size={24} strokeWidth={1.75} />
        </button>
        <span className="label-caps flex-1 text-center text-body-lg font-bold tracking-wide">{cfg.title}</span>
        <span className="w-10" />
      </header>

      <div className="flex flex-1 flex-col px-5 pb-6">
        {showRestore && (
          <div className="mb-4 rounded-lg border border-brass/40 bg-white/5 p-3">
            <p className="text-body text-on-dark">Pick up where you left off?</p>
            <div className="mt-2 flex gap-2">
              <Button variant="primary" onClick={restoreDraft} className="!min-h-[44px] !py-2">
                Restore
              </Button>
              <Button variant="ghost" onClick={() => { setShowRestore(false); clearCaptureDraft() }} className="text-on-dark-soft">
                Dismiss
              </Button>
            </div>
          </div>
        )}

        {cfg.photos && (
          <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
            {PHOTO_TILES.map((c, i) => (
              <span key={i} className="h-16 w-16 shrink-0 rounded-card" style={{ background: c }} />
            ))}
            <button type="button" className="grid h-16 w-16 shrink-0 place-items-center rounded-card border border-on-dark-soft/40 text-brass">
              <Camera size={20} strokeWidth={1.75} />
              <span className="text-[9px] text-on-dark-soft">+8 more</span>
            </button>
          </div>
        )}

        {typing || phase === 'review' ? (
          <div className="flex flex-1 flex-col">
            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Type the job here…"
              className="min-h-[180px] flex-1 rounded-lg border border-on-dark-soft/30 bg-white/5 p-4 text-body-lg text-on-dark outline-none placeholder:text-on-dark-soft focus:border-brass"
            />
            <div className="mt-4 space-y-2">
              <Button variant="primary" onClick={build} disabled={!transcript.trim()}>
                Build it
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setTyping(false)
                  setPhase('idle')
                  setTranscript('')
                  speech.resetTranscript()
                }}
                className="text-on-dark-soft"
              >
                {phase === 'review' ? 'Re-record' : 'Cancel'}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center">
            {phase === 'idle' && (
              <div className="mb-8 w-full">
                <VoiceHintChips hints={cfg.hints} dark />
              </div>
            )}

            <Waveform active={phase === 'recording'} className="mb-3 w-full" />
            <p className="mb-8 font-mono text-body text-on-dark" data-mono>{fmt(seconds)}</p>

            <MicButton recording={phase === 'recording'} onClick={phase === 'recording' ? stop : start} />
            <p className="mt-5 text-body text-on-dark-soft">
              {phase === 'recording' ? 'Tap to stop' : speech.supported ? 'Tap and talk' : 'Voice unavailable — type instead'}
            </p>

            {phase === 'recording' && liveTranscript && (
              <p className="mt-6 max-h-28 overflow-y-auto text-center text-body-lg text-on-dark">
                {liveTranscript}
                <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-brass align-middle" />
              </p>
            )}

            {phase === 'idle' && (
              <button type="button" onClick={() => setTyping(true)} className="mt-10 text-body text-on-dark-soft">
                Type instead
              </button>
            )}
          </div>
        )}

        {phase !== 'recording' && (
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setDetails((v) => !v)}
              className="flex w-full items-center justify-between rounded-input border border-on-dark-soft/30 bg-white/5 px-4 py-3 text-body text-on-dark"
            >
              Add details
              <ChevronDown size={18} className={cn('transition-transform', details && 'rotate-180')} />
            </button>
            {details && (
              <div className="mt-2 space-y-2">
                {cfg.optionalFields.map((f) => (
                  <input
                    key={f}
                    value={customerFieldValue(customer, f)}
                    onChange={(e) => setCustomer((c) => setCustomerField(c, f, e.target.value))}
                    placeholder={{ customer: 'Customer name', phone: 'Phone', email: 'Email', address: 'Job address' }[f]}
                    className="min-h-touch w-full rounded-input border border-on-dark-soft/30 bg-white/5 px-3.5 text-body-lg text-on-dark outline-none placeholder:text-on-dark-soft focus:border-brass"
                  />
                ))}
                {cfg.photos && (
                  <button type="button" className="flex w-full items-center gap-2 rounded-input border border-on-dark-soft/30 bg-white/5 px-3.5 py-3 text-body text-on-dark-soft">
                    <Plus size={18} /> Add photos (up to 12)
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
