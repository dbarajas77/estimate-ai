import { useEffect, useState } from 'react'
import { CurrencyInput, TextInput } from '../../components/AppInput'
import { Button } from '../../components/Button'
import { SettingsChild } from './SettingsChild'
import { useProfile, useUpdateProfile } from '../../hooks/useProfile'

export default function Pricing() {
  const { data: profile, isLoading } = useProfile()
  const update = useUpdateProfile()
  const [hourlyRate, setHourlyRate] = useState('')
  const [markupPct, setMarkupPct] = useState('')
  const [taxRate, setTaxRate] = useState('')
  const [paymentTerms, setPaymentTerms] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!profile) return
    setHourlyRate(profile.hourly_rate.toFixed(2))
    setMarkupPct(String(profile.markup_pct))
    setTaxRate(String(profile.tax_rate))
    setPaymentTerms(profile.payment_terms)
  }, [profile])

  const save = async () => {
    setSaved(false)
    await update.mutateAsync({
      hourly_rate: Number.parseFloat(hourlyRate) || 0,
      markup_pct: Number.parseFloat(markupPct) || 0,
      tax_rate: Number.parseFloat(taxRate) || 0,
      payment_terms: paymentTerms,
    })
    setSaved(true)
  }

  if (isLoading) {
    return (
      <SettingsChild title="Rates & pricing">
        <p className="text-body text-steel">Loading…</p>
      </SettingsChild>
    )
  }

  return (
    <SettingsChild title="Rates & pricing">
      <div className="space-y-4">
        <CurrencyInput label="Hourly labor rate" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} />
        <TextInput label="Material markup (%)" value={markupPct} onChange={(e) => setMarkupPct(e.target.value)} showMic={false} inputMode="decimal" />
        <TextInput label="Tax rate (%)" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} showMic={false} inputMode="decimal" />
        <TextInput label="Payment terms" value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)} showMic={false} />
        {update.error && <p className="text-caption text-flag">{update.error.message}</p>}
        {saved && <p className="text-caption text-approve">Saved.</p>}
        <Button variant="primary" onClick={save} disabled={update.isPending}>
          {update.isPending ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </SettingsChild>
  )
}
