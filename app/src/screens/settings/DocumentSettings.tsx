import { useEffect, useState } from 'react'
import { TextArea, TextInput } from '../../components/AppInput'
import { Button } from '../../components/Button'
import { SettingsChild } from './SettingsChild'
import { useProfile, useUpdateProfile } from '../../hooks/useProfile'
import type { ContractClauses } from '../../lib/database.types'
import { cn } from '../../lib/cn'

const CLAUSES = [
  'Change Orders', 'Delays & Weather', 'Materials & Substitutions', 'Warranty', 'Permits & Codes',
  'Cancellation', 'Dispute Resolution', 'Site Access', 'Cleanup', 'Photography Release',
]
const ACCENTS = ['#1E3A2E', '#C89B5A', '#2B2B28', '#2E7D4F', '#C6362B']

function parseClauses(raw: unknown): Record<string, boolean> {
  if (!raw || typeof raw !== 'object') return Object.fromEntries(CLAUSES.map((c) => [c, true]))
  return { ...Object.fromEntries(CLAUSES.map((c) => [c, true])), ...(raw as ContractClauses) }
}

export default function DocumentSettings() {
  const { data: profile, isLoading } = useProfile()
  const update = useUpdateProfile()
  const [invoiceNumber, setInvoiceNumber] = useState('')
  const [validDays, setValidDays] = useState('')
  const [warranty, setWarranty] = useState('')
  const [on, setOn] = useState<Record<string, boolean>>({})
  const [accent, setAccent] = useState('#1E3A2E')
  const [tagline, setTagline] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!profile) return
    setInvoiceNumber(String(profile.next_invoice_number))
    setValidDays(String(profile.estimate_valid_days))
    setWarranty(profile.warranty_text ?? '')
    setOn(parseClauses(profile.contract_clauses))
    setAccent(profile.pdf_accent || '#1E3A2E')
    setTagline(profile.footer_tagline ?? '')
  }, [profile])

  const save = async () => {
    setSaved(false)
    await update.mutateAsync({
      next_invoice_number: Number.parseInt(invoiceNumber, 10) || 1001,
      estimate_valid_days: Number.parseInt(validDays, 10) || 30,
      warranty_text: warranty || null,
      contract_clauses: on,
      pdf_accent: accent,
      footer_tagline: tagline || null,
    })
    setSaved(true)
  }

  if (isLoading) {
    return (
      <SettingsChild title="Document settings">
        <p className="text-body text-steel">Loading…</p>
      </SettingsChild>
    )
  }

  return (
    <SettingsChild title="Document settings">
      <div className="space-y-5">
        <TextInput label="Starting invoice number" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} showMic={false} inputMode="numeric" />
        <TextInput label="Estimate valid for (days)" value={validDays} onChange={(e) => setValidDays(e.target.value)} showMic={false} inputMode="numeric" />
        <TextArea label="Warranty text" value={warranty} onChange={(e) => setWarranty(e.target.value)} />

        <div>
          <p className="label-caps mb-2 text-caption font-semibold text-steel">Contract clauses</p>
          <div className="overflow-hidden rounded-lg border border-line bg-paper">
            {CLAUSES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setOn((s) => ({ ...s, [c]: !s[c] }))}
                className="flex w-full items-center justify-between border-b border-line px-4 py-3 text-left last:border-b-0"
              >
                <span className="text-body text-charcoal">{c}</span>
                <span className={cn('relative h-6 w-11 rounded-full transition-colors', on[c] ? 'bg-forest' : 'bg-line')}>
                  <span className={cn('absolute top-1 h-4 w-4 rounded-full bg-paper transition-all', on[c] ? 'left-6' : 'left-1')} />
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="label-caps mb-2 text-caption font-semibold text-steel">PDF accent color</p>
          <div className="flex gap-3">
            {ACCENTS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setAccent(c)}
                className={cn('h-10 w-10 rounded-full border-2', accent === c ? 'border-charcoal' : 'border-line')}
                style={{ background: c }}
                aria-label={`Accent ${c}`}
              />
            ))}
          </div>
        </div>

        <TextInput label="Footer tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} showMic={false} />
        {update.error && <p className="text-caption text-flag">{update.error.message}</p>}
        {saved && <p className="text-caption text-approve">Saved.</p>}
        <Button variant="primary" onClick={save} disabled={update.isPending}>
          {update.isPending ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </SettingsChild>
  )
}
