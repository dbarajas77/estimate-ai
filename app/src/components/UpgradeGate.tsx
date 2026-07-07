import { Check, X } from 'lucide-react'
import { Button } from './Button'

interface UpgradeGateProps {
  used?: number
  quota?: number
  onUpgrade?: () => void
  onDismiss?: () => void
}

// Master Spec §3.12 / §4.10 + render 13. Pricing per DECISIONS.md D5:
// $24/mo, $190/yr, label "save $98 a year" ("2 months free" is dead).
const BENEFITS = [
  'Unlimited documents',
  'Your logo on every PDF',
  'Send by email and text from the app',
  'Best voice accuracy on loud jobsites',
  'Priority generation',
]

export function UpgradeGate({ used = 3, quota = 3, onUpgrade, onDismiss }: UpgradeGateProps) {
  return (
    <div className="flex h-full flex-col bg-bone">
      <div className="flex justify-end p-3">
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close"
          className="grid h-9 w-9 place-items-center rounded-full text-steel active:bg-line"
        >
          <X size={22} strokeWidth={1.75} />
        </button>
      </div>

      {/* Forest hero */}
      <div className="mx-4 rounded-lg bg-forest p-5 text-on-dark">
        <h2 className="font-display text-screen font-bold leading-tight">
          You're out of free documents.
        </h2>
        <p className="mt-2 font-mono text-body text-brass" data-mono>
          {used} of {quota} used this month
        </p>
      </div>

      {/* Plan card */}
      <div className="mx-4 mt-4 rounded-lg border border-line bg-paper p-5 shadow-card">
        <p className="label-caps text-body-lg font-bold text-charcoal">AI Office Pro</p>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-mono text-display font-medium text-charcoal" data-mono>
            $24
          </span>
          <span className="text-body text-steel">/mo</span>
        </div>
        <p className="mt-0.5 text-caption text-steel">or $190/yr — save $98 a year</p>

        <ul className="mt-4 space-y-2.5">
          {BENEFITS.map((b) => (
            <li key={b} className="flex items-center gap-2.5 text-body text-charcoal">
              <Check size={18} strokeWidth={2.25} className="shrink-0 text-brass" />
              {b}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto space-y-2 p-4">
        <Button variant="primary" onClick={onUpgrade}>
          Upgrade to Pro
        </Button>
        <Button variant="ghost" onClick={onDismiss}>
          Not now
        </Button>
        <p className="text-center text-caption text-steel">Cancel anytime.</p>
      </div>
    </div>
  )
}
