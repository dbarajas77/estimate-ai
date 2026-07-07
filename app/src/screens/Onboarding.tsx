import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ImagePlus, Minus, Plus } from 'lucide-react'
import { Button } from '../components/Button'
import { CurrencyInput, PhoneInput, TextArea, TextInput } from '../components/AppInput'
import { ScreenHeader } from '../components/ScreenHeader'
import { cn } from '../lib/cn'

const TRADES = ['Plumbing', 'Electrical', 'HVAC', 'Roofing', 'Fencing', 'Painting', 'Landscaping', 'General/Handyman', 'Other']
const METHODS = ['Cash', 'Check', 'Zelle', 'Venmo', 'Card']
const TERMS = ['Due on receipt', 'Net 15', 'Net 30', '50% deposit, balance on completion']

function Dots({ step }: { step: number }) {
  return (
    <div className="flex items-center justify-center gap-2">
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className={cn('h-2 w-2 rounded-full', i <= step ? 'bg-forest' : 'bg-line')}
        />
      ))}
    </div>
  )
}

function Chip({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-full border px-3.5 py-2 text-body',
        on ? 'border-forest bg-forest text-paper' : 'border-line bg-paper text-charcoal',
      )}
    >
      {label}
    </button>
  )
}

// Screens 02–03 — Master Spec §4.2. Steps 2 & 4 have no render; built from spec (D8).
export default function Onboarding() {
  const nav = useNavigate()
  const [step, setStep] = useState(0)
  const [trade, setTrade] = useState('Fencing')
  const [methods, setMethods] = useState<string[]>(['Zelle', 'Card'])
  const [markup, setMarkup] = useState(20)
  const [insured, setInsured] = useState(true)
  const [terms, setTerms] = useState(TERMS[3])

  const back = () => (step === 0 ? nav('/login') : setStep((s) => s - 1))
  const next = () => (step === 3 ? nav('/home') : setStep((s) => s + 1))
  const toggleMethod = (m: string) =>
    setMethods((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]))

  const titles = ['Set up your company.', 'Contact & legal.', 'Your rates.', 'Voice of your company.']
  const sublines = [
    'This goes on every document you make.',
    'Shown on documents so customers can reach you.',
    'AI Office uses these to price your estimates.',
    'The finishing touches on every document.',
  ]

  return (
    <div className="flex min-h-screen flex-col bg-bone">
      <ScreenHeader
        onBack={back}
        title={<Dots step={step} />}
        right={
          <button type="button" onClick={next} className="px-2 text-body text-steel">
            Skip
          </button>
        }
      />

      <div className="flex-1 overflow-y-auto px-5 pb-4">
        <h1 className="font-display text-screen font-bold text-charcoal">{titles[step]}</h1>
        <p className="mb-6 mt-1 text-body text-steel">{sublines[step]}</p>

        {step === 0 && (
          <div className="space-y-5">
            <TextInput label="Company name" defaultValue="Miller Fence & Outdoor" />
            <div>
              <p className="label-caps mb-2 text-caption font-semibold text-steel">Trade</p>
              <div className="flex flex-wrap gap-2">
                {TRADES.map((t) => (
                  <Chip key={t} label={t} on={trade === t} onClick={() => setTrade(t)} />
                ))}
              </div>
            </div>
            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-lg border border-dashed border-line bg-paper p-4 text-left"
            >
              <span className="grid h-12 w-12 place-items-center rounded-input bg-bone text-brass">
                <ImagePlus size={22} strokeWidth={1.75} />
              </span>
              <span>
                <span className="block text-body-lg font-semibold text-charcoal">Add your logo</span>
                <span className="block text-caption text-steel">Optional — shows on your PDFs</span>
              </span>
            </button>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <PhoneInput label="Phone" defaultValue="(512) 555-0142" />
            <TextInput label="Email" type="email" inputMode="email" defaultValue="dan@millerfence.com" />
            <TextInput label="Service area" defaultValue="Austin, TX" />
            <TextInput label="License number" placeholder="Optional" defaultValue="FC-104827" showMic={false} />
            <button
              type="button"
              onClick={() => setInsured((v) => !v)}
              className="flex w-full items-center justify-between rounded-input border border-line bg-paper px-4 py-3.5"
            >
              <span className="text-body-lg text-charcoal">Insured</span>
              <span className={cn('relative h-7 w-12 rounded-full transition-colors', insured ? 'bg-forest' : 'bg-line')}>
                <span className={cn('absolute top-1 h-5 w-5 rounded-full bg-paper transition-all', insured ? 'left-6' : 'left-1')} />
              </span>
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <CurrencyInput label="Hourly labor rate" defaultValue="95.00" />
            <div>
              <p className="label-caps mb-2 text-caption font-semibold text-steel">Material markup</p>
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setMarkup((m) => Math.max(0, m - 5))} className="grid h-12 w-12 place-items-center rounded-input border border-line bg-paper text-charcoal">
                  <Minus size={18} />
                </button>
                <span className="min-w-[64px] text-center font-mono text-section text-charcoal" data-mono>{markup}%</span>
                <button type="button" onClick={() => setMarkup((m) => m + 5)} className="grid h-12 w-12 place-items-center rounded-input border border-line bg-paper text-charcoal">
                  <Plus size={18} />
                </button>
              </div>
            </div>
            <div>
              <p className="label-caps mb-1.5 text-caption font-semibold text-steel">Tax rate</p>
              <div className="flex min-h-touch items-center rounded-input border border-line bg-paper px-3.5">
                <input defaultValue="7.0" inputMode="decimal" className="w-full bg-transparent text-right font-mono text-body-lg text-charcoal outline-none" data-mono />
                <span className="ml-1 font-mono text-body-lg text-steel">%</span>
              </div>
            </div>
            <div>
              <p className="label-caps mb-1.5 text-caption font-semibold text-steel">Payment terms</p>
              <select
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                className="min-h-touch w-full rounded-input border border-line bg-paper px-3.5 text-body-lg text-charcoal outline-none"
              >
                {TERMS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <p className="label-caps mb-2 text-caption font-semibold text-steel">Payment methods</p>
              <div className="flex flex-wrap gap-2">
                {METHODS.map((m) => (
                  <Chip key={m} label={m} on={methods.includes(m)} onClick={() => toggleMethod(m)} />
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <TextArea label="Warranty" defaultValue="1 year on all labor and workmanship." />
            <div>
              <p className="label-caps mb-1.5 text-caption font-semibold text-steel">Estimate valid for (days)</p>
              <div className="flex min-h-touch items-center rounded-input border border-line bg-paper px-3.5">
                <input defaultValue="30" inputMode="numeric" className="w-full bg-transparent font-mono text-body-lg text-charcoal outline-none" data-mono />
              </div>
            </div>
            <TextInput label="Preferred sign-off name" defaultValue="Dan Miller" />
          </div>
        )}
      </div>

      <div className="border-t border-line bg-bone p-4">
        <Button variant="primary" onClick={next}>
          {step === 3 ? 'Start making documents' : 'Continue'}
        </Button>
      </div>
    </div>
  )
}
