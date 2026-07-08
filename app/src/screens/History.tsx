import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, TreePine } from 'lucide-react'
import { TabScaffold } from '../layout/TabScaffold'
import { StatusPill } from '../components/StatusPill'
import { MODULES } from '../config/modules'
import { useDocuments } from '../hooks/useDocuments'
import { cn, money } from '../lib/cn'

const FILTERS = ['All', 'Estimates', 'Invoices', 'Proposals', 'Contracts', 'Reports', 'Emails'] as const
const FILTER_TYPE: Record<string, string | null> = {
  All: null,
  Estimates: 'estimate',
  Invoices: 'invoice',
  Proposals: 'proposal',
  Contracts: 'contract',
  Reports: 'inspection',
  Emails: 'email',
}

function monthLabel(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toUpperCase()
}

export default function History() {
  const nav = useNavigate()
  const { data: documents = [], isLoading } = useDocuments()
  const [filter, setFilter] = useState<string>('All')
  const [q, setQ] = useState('')

  const rows = useMemo(() => {
    const type = FILTER_TYPE[filter]
    return documents
      .filter((r) => !type || r.doc_type === type)
      .filter((r) => {
        const s = q.trim().toLowerCase()
        return !s || (r.title ?? '').toLowerCase().includes(s) || (r.customer_name ?? '').toLowerCase().includes(s)
      })
  }, [documents, filter, q])

  const months = useMemo(() => {
    const map = new Map<string, typeof rows>()
    rows.forEach((r) => {
      const m = monthLabel(r.created_at)
      const arr = map.get(m) ?? []
      arr.push(r)
      map.set(m, arr)
    })
    return [...map.entries()]
  }, [rows])

  return (
    <TabScaffold active="history">
      <div className="px-4 pt-5">
        <h1 className="mb-3 font-display text-screen font-bold text-charcoal">History</h1>
        <div className="flex min-h-[52px] items-center gap-2 rounded-input border border-line bg-paper px-3.5">
          <Search size={18} className="text-steel" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search documents…"
            className="w-full bg-transparent text-body-lg text-charcoal outline-none placeholder:text-steel"
          />
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                'shrink-0 rounded-full border px-3 py-1.5 text-caption',
                f === filter ? 'border-forest bg-forest text-paper' : 'border-line bg-paper text-steel',
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pt-4">
        {isLoading && <p className="py-10 text-center text-body text-steel">Loading…</p>}
        {!isLoading && months.length === 0 && <p className="py-10 text-center text-body text-steel">No documents match.</p>}
        {months.map(([month, list]) => (
          <div key={month} className="mb-5">
            <p className="label-caps mb-2 text-caption font-bold tracking-widest text-steel">{month}</p>
            <div className="overflow-hidden rounded-lg border border-line bg-paper">
              {list.map((r) => {
                const Icon = MODULES[r.doc_type as keyof typeof MODULES]?.icon ?? TreePine
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => nav(`/doc/${r.id}`, { state: { from: '/history' } })}
                    className="flex w-full items-center gap-3 border-b border-line px-3 py-3 text-left last:border-b-0 active:bg-bone"
                  >
                    <Icon size={22} strokeWidth={1.75} className="shrink-0 text-brass" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-body text-charcoal">{r.title}</span>
                      <span className="block truncate text-caption text-steel">{r.customer_name}</span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      {r.amount != null && <span className="font-mono text-body text-charcoal" data-mono>{money(r.amount)}</span>}
                      <StatusPill status={r.status as 'draft'} />
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </TabScaffold>
  )
}
