import { Button } from '../../components/Button'
import { SettingsChild } from './SettingsChild'

const FAQ = [
  { q: 'How does voice capture work?', a: 'Tap a document type, tap the mic, and describe the job. AI Office turns your words into a finished document.' },
  { q: 'Can I edit a document after it’s made?', a: 'Yes — every field is tap-to-edit, and line items recalculate as you change them.' },
  { q: 'Do you take a cut of my invoices?', a: 'No. Never.' },
  { q: 'Does it work on iPhone and Android?', a: 'Yes, it runs in any modern mobile browser and installs as an app.' },
]

export default function Help() {
  return (
    <SettingsChild title="Help">
      <div className="space-y-3">
        {FAQ.map((f) => (
          <div key={f.q} className="rounded-lg border border-line bg-paper p-4 shadow-card">
            <p className="font-display text-body-lg font-bold text-charcoal">{f.q}</p>
            <p className="mt-1 text-body text-steel">{f.a}</p>
          </div>
        ))}
        <Button variant="secondary">Email support</Button>
      </div>
    </SettingsChild>
  )
}
