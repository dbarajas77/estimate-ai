import { useNavigate } from 'react-router-dom'
import { Building2, ChevronRight, CircleHelp, CreditCard, FileCog, LogOut, Mail, TreePine, Wallet } from 'lucide-react'
import type { ReactNode } from 'react'
import { TabScaffold } from '../../layout/TabScaffold'
import { COMPANY_PROFILE } from '../../lib/mock'

// Screen 11. Master Spec §4.8.
export default function Settings() {
  const nav = useNavigate()
  const p = COMPANY_PROFILE
  return (
    <TabScaffold active="settings">
      <div className="px-4 pt-5">
        <h1 className="mb-4 font-display text-screen font-bold text-charcoal">Settings</h1>

        {/* Identity card */}
        <div className="mb-5 flex items-center gap-3 rounded-lg border border-line bg-paper p-4 shadow-card">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-forest-tint text-forest">
            <TreePine size={22} strokeWidth={1.75} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-body-lg font-bold text-charcoal">{p.name}</p>
            <span className="mt-0.5 inline-block rounded-full bg-brass-tint px-2 py-0.5 text-caption font-semibold text-brass-press">Pro plan</span>
          </div>
          <button type="button" onClick={() => nav('/settings/company')} className="text-body font-semibold text-forest">Edit</button>
        </div>

        <Group label="Your company">
          <Row icon={<Building2 size={20} strokeWidth={1.75} />} label="Company profile" onClick={() => nav('/settings/company')} />
          <Row icon={<Wallet size={20} strokeWidth={1.75} />} label="Rates & pricing" onClick={() => nav('/settings/pricing')} />
          <Row icon={<FileCog size={20} strokeWidth={1.75} />} label="Document settings" onClick={() => nav('/settings/documents')} />
        </Group>

        <Group label="Account">
          <Row icon={<CreditCard size={20} strokeWidth={1.75} />} label="Subscription" detail="Pro · renews Aug 3" onClick={() => nav('/settings/subscription')} />
          <Row icon={<Mail size={20} strokeWidth={1.75} />} label="Email & sign-in" onClick={() => nav('/settings/account')} />
          <Row icon={<CircleHelp size={20} strokeWidth={1.75} />} label="Help" onClick={() => nav('/settings/help')} />
        </Group>

        <button
          type="button"
          onClick={() => nav('/login')}
          className="mt-2 flex w-full items-center gap-3 rounded-lg border border-line bg-paper px-4 py-3.5 text-body-lg font-semibold text-flag shadow-card"
        >
          <LogOut size={20} strokeWidth={1.75} /> Sign out
        </button>
      </div>
    </TabScaffold>
  )
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mb-5">
      <p className="label-caps mb-2 text-caption font-bold tracking-widest text-steel">{label}</p>
      <div className="overflow-hidden rounded-lg border border-line bg-paper shadow-card">{children}</div>
    </div>
  )
}

function Row({ icon, label, detail, onClick }: { icon: ReactNode; label: string; detail?: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 border-b border-line px-4 py-3.5 text-left last:border-b-0 active:bg-bone">
      <span className="text-brass">{icon}</span>
      <span className="flex-1 text-body-lg text-charcoal">{label}</span>
      {detail && <span className="text-caption text-steel">{detail}</span>}
      <ChevronRight size={18} strokeWidth={1.75} className="text-steel" />
    </button>
  )
}
