import { useNavigate } from 'react-router-dom'
import { TreePine } from 'lucide-react'
import { TabScaffold } from '../layout/TabScaffold'
import { JobCard } from '../components/JobCard'
import { StatusPill } from '../components/StatusPill'
import { ASK_AI_CARD, HOME_MODULE_ORDER, MODULES } from '../config/modules'
import { useDocuments } from '../hooks/useDocuments'
import { useProfile } from '../hooks/useProfile'
import { firstName, planLabel } from '../lib/database.types'
import { money } from '../lib/cn'

export default function Home() {
  const nav = useNavigate()
  const { data: profile, isLoading: profileLoading } = useProfile()
  const { data: documents = [], isLoading: docsLoading } = useDocuments()
  const recent = documents.slice(0, 3)
  const greeting = firstName(profile)
  const empty = documents.length === 0

  return (
    <TabScaffold active="home">
      <header className="flex items-center gap-3 px-4 pt-5">
        {profile?.logo_url ? (
          <img src={profile.logo_url} alt="" className="h-9 w-9 rounded-full object-cover" />
        ) : (
          <span className="grid h-9 w-9 place-items-center rounded-full bg-forest-tint text-forest">
            <TreePine size={20} strokeWidth={1.75} />
          </span>
        )}
        <span className="flex-1 truncate font-display text-body-lg font-bold text-charcoal">
          {profileLoading ? '…' : profile?.company_name ?? 'Your company'}
        </span>
        {profile && (
          <span className="rounded-full bg-brass-tint px-2.5 py-1 text-caption font-semibold text-brass-press">
            {planLabel(profile)}
          </span>
        )}
      </header>

      <h1 className="px-4 pb-4 pt-4 font-display text-screen font-bold text-charcoal">
        What do you need, {greeting}?
      </h1>

      <div className="grid grid-cols-2 gap-3 px-4">
        {HOME_MODULE_ORDER.map((key) => {
          const m = MODULES[key]
          const Icon = m.icon
          return (
            <JobCard
              key={key}
              icon={<Icon size={28} strokeWidth={1.75} />}
              label={m.label}
              sublabel={m.sublabel}
              onClick={() => nav(`/capture/${key}`)}
            />
          )
        })}
        <JobCard
          icon={<ASK_AI_CARD.icon size={28} strokeWidth={1.75} />}
          label={ASK_AI_CARD.label}
          sublabel={ASK_AI_CARD.sublabel}
          onClick={() => nav('/ask')}
        />
      </div>

      <section className="px-4 pb-4 pt-6">
        <h2 className="label-caps mb-2 text-caption font-bold tracking-widest text-steel">Recent</h2>
        {docsLoading ? (
          <p className="text-body text-steel">Loading…</p>
        ) : empty ? (
          <div className="rounded-lg border border-dashed border-line bg-paper p-6 text-center">
            <p className="font-display text-body-lg font-bold text-charcoal">Your documents will show up here.</p>
            <p className="mt-1 text-caption text-steel">Tap a card to make your first one.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-line bg-paper">
            {recent.map((r) => {
              const Icon = MODULES[r.doc_type as keyof typeof MODULES]?.icon ?? TreePine
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => nav(`/doc/${r.id}`, { state: { from: '/home' } })}
                  className="flex w-full items-center gap-3 border-b border-line px-3 py-3 text-left last:border-b-0 active:bg-bone"
                >
                  <Icon size={22} strokeWidth={1.75} className="shrink-0 text-brass" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body text-charcoal">
                      {r.title} — {r.customer_name}
                    </span>
                  </span>
                  {r.amount != null && (
                    <span className="font-mono text-body text-charcoal" data-mono>{money(r.amount)}</span>
                  )}
                  <StatusPill status={r.status as 'draft'} />
                </button>
              )
            })}
          </div>
        )}
      </section>
    </TabScaffold>
  )
}
