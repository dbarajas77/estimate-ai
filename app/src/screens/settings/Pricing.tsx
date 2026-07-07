import { CurrencyInput, TextInput } from '../../components/AppInput'
import { Button } from '../../components/Button'
import { SettingsChild } from './SettingsChild'
import { COMPANY_PROFILE } from '../../lib/mock'

export default function Pricing() {
  const p = COMPANY_PROFILE
  return (
    <SettingsChild title="Rates & pricing">
      <div className="space-y-4">
        <CurrencyInput label="Hourly labor rate" defaultValue={p.hourlyRate.toFixed(2)} />
        <TextInput label="Material markup (%)" defaultValue={String(p.markupPct)} showMic={false} inputMode="decimal" />
        <TextInput label="Tax rate (%)" defaultValue={p.taxRate.toFixed(1)} showMic={false} inputMode="decimal" />
        <TextInput label="Payment terms" defaultValue={p.paymentTerms} showMic={false} />
        <Button variant="primary">Save changes</Button>
      </div>
    </SettingsChild>
  )
}
