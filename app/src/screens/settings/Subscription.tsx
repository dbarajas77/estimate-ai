import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { SettingsChild } from './SettingsChild'
import { COMPANY_PROFILE } from '../../lib/mock'

export default function Subscription() {
  const nav = useNavigate()
  const p = COMPANY_PROFILE
  return (
    <SettingsChild title="Subscription">
      <div className="space-y-4">
        <div className="rounded-lg border border-line bg-paper p-4 shadow-card">
          <div className="flex items-center justify-between">
            <span className="font-display text-body-lg font-bold text-charcoal">AI Office Pro</span>
            <span className="rounded-full bg-approve-tint px-2.5 py-1 text-caption font-semibold text-approve">Active</span>
          </div>
          <p className="mt-1 text-caption text-steel">Renews {p.renews} · $24/mo</p>
        </div>

        <div className="rounded-lg border border-line bg-paper p-4 shadow-card">
          <p className="label-caps text-caption text-steel">Usage this month</p>
          <p className="mt-1 font-mono text-section text-charcoal" data-mono>Unlimited</p>
          <p className="text-caption text-steel">Pro plan — no monthly document cap.</p>
        </div>

        <Button variant="secondary">Manage billing</Button>
        <Button variant="ghost" onClick={() => nav('/upgrade')}>See plan details</Button>
      </div>
    </SettingsChild>
  )
}
