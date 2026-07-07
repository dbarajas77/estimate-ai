import { useState } from 'react'
import { TextArea, TextInput } from '../../components/AppInput'
import { Button } from '../../components/Button'
import { SettingsChild } from './SettingsChild'
import { cn } from '../../lib/cn'

const CLAUSES = [
  'Change Orders', 'Delays & Weather', 'Materials & Substitutions', 'Warranty', 'Permits & Codes',
  'Cancellation', 'Dispute Resolution', 'Site Access', 'Cleanup', 'Photography Release',
]
const ACCENTS = ['#1E3A2E', '#C89B5A', '#2B2B28', '#2E7D4F', '#C6362B']

export default function DocumentSettings() {
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(CLAUSES.map((c) => [c, true])))
  const [accent, setAccent] = useState('#1E3A2E')

  return (
    <SettingsChild title="Document settings">
      <div className="space-y-5">
        <TextInput label="Starting invoice number" defaultValue="1028" showMic={false} inputMode="numeric" />
        <TextInput label="Estimate valid for (days)" defaultValue="30" showMic={false} inputMode="numeric" />
        <TextArea label="Warranty text" defaultValue="1 year on all labor and workmanship." />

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

        <TextInput label="Footer tagline" defaultValue="Miller Fence & Outdoor · Licensed & insured" showMic={false} />
        <Button variant="primary">Save changes</Button>
      </div>
    </SettingsChild>
  )
}
