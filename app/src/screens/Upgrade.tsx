import { useNavigate } from 'react-router-dom'
import { UpgradeGate } from '../components/UpgradeGate'
import { COMPANY_PROFILE } from '../lib/mock'

// Screen 13 — modal route. Master Spec §4.10. Pricing per D5.
export default function Upgrade() {
  const nav = useNavigate()
  const back = () => nav(-1)
  return (
    <div className="min-h-screen bg-bone">
      <UpgradeGate used={COMPANY_PROFILE.docsUsed} quota={COMPANY_PROFILE.quota} onDismiss={back} onUpgrade={back} />
    </div>
  )
}
