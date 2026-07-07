import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Check, ChevronLeft, Copy, FileDown, Link2, Mail, MessageSquare, MoreHorizontal, Sparkles, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { SegmentedTabs } from '../components/SegmentedTabs'
import { DocShell } from '../components/DocShell'
import { AddItemRow, LineItemRow } from '../components/LineItemRow'
import type { LineItem } from '../components/LineItemRow'
import { StatusPill } from '../components/StatusPill'
import { BottomSheet } from '../components/BottomSheet'
import { Button } from '../components/Button'
import { CurrencyInput, TextInput } from '../components/AppInput'
import { MILLER_EMAIL, MILLER_ESTIMATE, MILLER_SCOPE } from '../lib/mock'
import { money } from '../lib/cn'

type Sheet = 'edit' | 'send' | 'more' | 'touchup' | null

// Screen 07 + sheets 08/09. Master Spec §4.6.
export default function Document() {
  const nav = useNavigate()
  const loc = useLocation()
  const from = ((loc.state as { from?: string })?.from) ?? '/home'
  const e = MILLER_ESTIMATE

  const [tab, setTab] = useState('Estimate')
  const [sheet, setSheet] = useState<Sheet>(null)
  const [editing, setEditing] = useState<LineItem | null>(null)
  const [itemType, setItemType] = useState('Material')

  const openEdit = (li: LineItem) => {
    setEditing(li)
    setItemType(li.type.charAt(0).toUpperCase() + li.type.slice(1))
    setSheet('edit')
  }

  return (
    <div className="flex min-h-screen flex-col bg-bone">
      {/* Header */}
      <header className="flex h-14 items-center gap-1 px-2">
        <button type="button" onClick={() => nav(from)} aria-label="Back" className="grid h-10 w-10 place-items-center rounded-full text-charcoal active:bg-line">
          <ChevronLeft size={24} strokeWidth={1.75} />
        </button>
        <input
          defaultValue="Fence Estimate — Miller Residence"
          className="min-w-0 flex-1 truncate bg-transparent text-body-lg font-semibold text-charcoal outline-none"
          aria-label="Document title"
        />
        <StatusPill status="draft" />
      </header>

      {/* Tabs */}
      <div className="px-4">
        <SegmentedTabs tabs={['Estimate', 'Scope', 'Email']} value={tab} onChange={setTab} />
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 pb-28">
        {tab === 'Estimate' && (
          <DocShell
            company={e.company}
            docType={e.docType}
            number={e.number}
            date={e.date}
            customerName={e.customer}
            totals={{ subtotal: e.subtotal, taxRate: e.taxRate, tax: e.tax, total: e.total }}
            notes={e.notes}
            terms={e.terms}
          >
            {e.lineItems.map((li) => (
              <LineItemRow key={li.id} item={li} onClick={() => openEdit(li)} />
            ))}
            <AddItemRow onClick={() => openEdit(e.lineItems[0])} />
          </DocShell>
        )}

        {tab === 'Scope' && (
          <DocShell company={e.company} docType="SCOPE OF WORK" number={e.number} date={e.date} customerName={e.customer}>
            <div className="space-y-4 pt-1">
              <p className="text-body text-charcoal">{MILLER_SCOPE.overview}</p>
              <List title="Included" items={MILLER_SCOPE.included} icon={<Check size={16} className="text-approve" />} />
              <List title="Excluded" items={MILLER_SCOPE.excluded} icon={<X size={16} className="text-flag" />} />
              <div>
                <p className="label-caps mb-1 text-caption text-steel">Timeline</p>
                <p className="text-body text-charcoal">{MILLER_SCOPE.timeline}</p>
              </div>
              <TouchUp onClick={() => setSheet('touchup')} />
            </div>
          </DocShell>
        )}

        {tab === 'Email' && (
          <div className="rounded-card border border-line bg-paper p-5 shadow-card">
            <p className="label-caps text-caption text-steel">Subject</p>
            <p className="mb-3 text-body-lg font-semibold text-charcoal">{MILLER_EMAIL.subject}</p>
            <p className="whitespace-pre-line text-body text-charcoal">{MILLER_EMAIL.body}</p>
            <p className="mt-4 text-caption text-steel">No PDF for emails — copy or open in your mail app.</p>
            <TouchUp onClick={() => setSheet('touchup')} />
          </div>
        )}
      </div>

      {/* Sticky action bar (forest, brass Send) */}
      <div className="sticky bottom-0 flex items-center gap-2 bg-forest px-4 py-3">
        <button
          type="button"
          onClick={() => setSheet('send')}
          className="flex min-h-touch flex-1 items-center justify-center rounded-input bg-brass text-body-lg font-semibold text-pine active:bg-brass-press"
        >
          Send
        </button>
        <BarIcon label="PDF" onClick={() => setSheet('send')}><FileDown size={22} strokeWidth={1.75} /></BarIcon>
        <BarIcon label="Copy" onClick={() => setSheet('send')}><Copy size={22} strokeWidth={1.75} /></BarIcon>
        <BarIcon label="More" onClick={() => setSheet('more')}><MoreHorizontal size={22} strokeWidth={1.75} /></BarIcon>
      </div>

      {/* -------- Sheets -------- */}
      <BottomSheet open={sheet === 'edit'} onOpenChange={(o) => setSheet(o ? 'edit' : null)} title="Edit line item">
        <div className="space-y-4">
          <TextInput label="Description" defaultValue={editing?.description} />
          <div className="grid grid-cols-3 gap-2">
            <TextInput label="Qty" defaultValue={String(editing?.qty ?? '')} showMic={false} inputMode="decimal" />
            <TextInput label="Unit" defaultValue={editing?.unit} showMic={false} />
            <CurrencyInput label="Unit price" defaultValue={editing?.unitPrice.toFixed(2)} />
          </div>
          <div className="flex items-center justify-between rounded-input bg-bone px-3.5 py-3">
            <span className="label-caps text-caption text-steel">Line total</span>
            <span className="font-mono text-body-lg font-medium text-charcoal" data-mono>{money(editing?.total ?? 0)}</span>
          </div>
          <div>
            <p className="label-caps mb-1.5 text-caption font-semibold text-steel">Type</p>
            <SegmentedTabs tabs={['Labor', 'Material', 'Other']} value={itemType} onChange={setItemType} />
          </div>
          <Button variant="primary" onClick={() => setSheet(null)}>Save item</Button>
          <button type="button" onClick={() => setSheet(null)} className="mx-auto block text-body font-semibold text-flag">Delete item</button>
        </div>
      </BottomSheet>

      <BottomSheet
        open={sheet === 'send'}
        onOpenChange={(o) => setSheet(o ? 'send' : null)}
        title="Send estimate"
        subtitle={<span>Miller Residence — <span className="font-mono" data-mono>{money(5400)}</span></span>}
      >
        <div className="space-y-2">
          <SendRow icon={<Mail size={20} strokeWidth={1.75} />} label="Email it" sub="Opens ready to send" />
          <SendRow icon={<MessageSquare size={20} strokeWidth={1.75} />} label="Text it" sub="Sends a link they can open" />
          <SendRow icon={<Copy size={20} strokeWidth={1.75} />} label="Share" sub="AirDrop, WhatsApp, anywhere" />
          <SendRow icon={<Link2 size={20} strokeWidth={1.75} />} label="Copy link" sub="Read-only web page" onClick={() => nav('/share/demo-token')} />
        </div>
      </BottomSheet>

      <BottomSheet open={sheet === 'more'} onOpenChange={(o) => setSheet(o ? 'more' : null)} title="Document actions">
        <div className="space-y-1">
          <MenuRow label="Duplicate" onClick={() => setSheet(null)} />
          <MenuRow label="Mark accepted" onClick={() => setSheet(null)} />
          <MenuRow label="Mark paid" onClick={() => setSheet(null)} />
          <MenuRow label="Delete" destructive onClick={() => setSheet(null)} />
        </div>
      </BottomSheet>

      <BottomSheet open={sheet === 'touchup'} onOpenChange={(o) => setSheet(o ? 'touchup' : null)} title="AI touch-up">
        <div className="space-y-2">
          <MenuRow label="More formal" onClick={() => setSheet(null)} />
          <MenuRow label="Shorter" onClick={() => setSheet(null)} />
          <MenuRow label="Add detail" onClick={() => setSheet(null)} />
          <TextInput label="Or tell it what to change" placeholder="e.g. mention the 1-year warranty" />
          <Button variant="primary" onClick={() => setSheet(null)}>Apply</Button>
        </div>
      </BottomSheet>
    </div>
  )
}

function List({ title, items, icon }: { title: string; items: string[]; icon: ReactNode }) {
  return (
    <div>
      <p className="label-caps mb-1 text-caption text-steel">{title}</p>
      <ul className="space-y-1">
        {items.map((it) => (
          <li key={it} className="flex items-start gap-2 text-body text-charcoal">
            <span className="mt-0.5 shrink-0">{icon}</span>
            {it}
          </li>
        ))}
      </ul>
    </div>
  )
}

function TouchUp({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="mt-2 flex items-center gap-1.5 text-body font-semibold text-steel active:text-charcoal">
      <Sparkles size={16} className="text-brass" /> AI touch-up
    </button>
  )
}

function BarIcon({ children, label, onClick }: { children: ReactNode; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="grid h-11 w-11 place-items-center rounded-input text-on-dark active:bg-white/10">
      {children}
    </button>
  )
}

function SendRow({ icon, label, sub, onClick }: { icon: ReactNode; label: string; sub: string; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 rounded-card border border-line bg-paper p-3 text-left active:bg-bone">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-bone text-brass">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-body-lg font-semibold text-charcoal">{label}</span>
        <span className="block text-caption text-steel">{sub}</span>
      </span>
    </button>
  )
}

function MenuRow({ label, onClick, destructive }: { label: string; onClick: () => void; destructive?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-input px-3 py-3.5 text-left text-body-lg active:bg-bone ${destructive ? 'text-flag' : 'text-charcoal'}`}
    >
      {label}
    </button>
  )
}
