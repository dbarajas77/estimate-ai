import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Check, ChevronLeft, Copy, FileDown, Link2, Mail, MessageSquare, MoreHorizontal, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { SegmentedTabs } from '../components/SegmentedTabs'
import { DocShell } from '../components/DocShell'
import { AddItemRow, LineItemRow } from '../components/LineItemRow'
import type { LineItem } from '../components/LineItemRow'
import { StatusPill } from '../components/StatusPill'
import { BottomSheet } from '../components/BottomSheet'
import { Button } from '../components/Button'
import { CurrencyInput, TextInput } from '../components/AppInput'
import { useDebouncedCallback } from '../hooks/useDebouncedCallback'
import { useDocument, useUpdateDocument } from '../hooks/useDocuments'
import { useProfile } from '../hooks/useProfile'
import {
  companyFromProfile,
  getEstimateContent,
  getInvoiceContent,
  lineItemFromUi,
  lineItemToUi,
} from '../lib/document-mappers'
import { money } from '../lib/cn'
import {
  computeLineTotal,
  formatDocDate,
  recalculateEstimateContent,
  type EstimateContent,
} from '../lib/schemas/estimate'
import {
  formatInvoiceNumber,
  recalculateInvoiceContent,
  type InvoiceContent,
} from '../lib/schemas/invoice'

type Sheet = 'edit' | 'send' | 'more' | 'touchup' | null
type DocContent = EstimateContent | InvoiceContent

function isInvoiceContent(c: DocContent): c is InvoiceContent {
  return 'doc_kind' in c && c.doc_kind === 'invoice'
}

export default function Document() {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const loc = useLocation()
  const from = ((loc.state as { from?: string })?.from) ?? '/home'
  const { data: doc, isLoading, error } = useDocument(id)
  const { data: profile } = useProfile()
  const update = useUpdateDocument(id ?? '')

  const isInvoice = doc?.doc_type === 'invoice'
  const [tab, setTab] = useState('Estimate')
  const [sheet, setSheet] = useState<Sheet>(null)
  const [content, setContent] = useState<DocContent | null>(null)
  const [title, setTitle] = useState('')
  const [editing, setEditing] = useState<LineItem | null>(null)
  const [editDesc, setEditDesc] = useState('')
  const [editQty, setEditQty] = useState('')
  const [editUnit, setEditUnit] = useState('')
  const [editPrice, setEditPrice] = useState('')
  const [itemType, setItemType] = useState('Material')

  useEffect(() => {
    if (!doc) return
    setTitle(doc.title ?? '')
    if (doc.doc_type === 'invoice') {
      const inv = getInvoiceContent(doc)
      if (inv) {
        setContent(inv)
        setTab('Invoice')
      }
    } else {
      const est = getEstimateContent(doc)
      if (est) {
        setContent(est)
        setTab('Estimate')
      }
    }
  }, [doc])

  const persist = useCallback(
    (next: DocContent, nextTitle?: string) => {
      if (!id) return
      update.mutate({
        title: nextTitle ?? title,
        content: next,
        amount: next.total,
        customer_name: next.customer.name || null,
      })
    },
    [id, title, update],
  )

  const debouncedPersist = useDebouncedCallback((next: DocContent, nextTitle?: string) => {
    persist(next, nextTitle)
  }, 800)

  const applyContent = (next: DocContent, nextTitle?: string, immediate = false) => {
    const recalc = isInvoiceContent(next)
      ? recalculateInvoiceContent(next)
      : recalculateEstimateContent(next)
    setContent(recalc)
    if (immediate) persist(recalc, nextTitle)
    else debouncedPersist(recalc, nextTitle)
  }

  const company = useMemo(() => {
    if (!profile) return { name: 'YOUR COMPANY', license: '', contact: '', logoSrc: undefined as string | undefined }
    return companyFromProfile(profile)
  }, [profile])

  const openEdit = (li: LineItem) => {
    setEditing(li)
    setEditDesc(li.description)
    setEditQty(String(li.qty))
    setEditUnit(li.unit)
    setEditPrice(li.unitPrice.toFixed(2))
    setItemType(li.type.charAt(0).toUpperCase() + li.type.slice(1))
    setSheet('edit')
  }

  const saveLineItem = () => {
    if (!content || !editing) return
    const qty = Number.parseFloat(editQty) || 0
    const unitPrice = Number.parseFloat(editPrice) || 0
    const type = itemType.toLowerCase() as 'labor' | 'material' | 'other'
    const updated = lineItemFromUi({
      ...editing,
      description: editDesc,
      qty,
      unit: editUnit,
      unitPrice,
      total: computeLineTotal(qty, unitPrice),
      type,
      estimated: false,
    })
    const line_items = content.line_items.map((li) =>
      (li.id ?? '') === editing.id ? updated : li,
    )
    applyContent({ ...content, line_items }, undefined, true)
    setSheet(null)
  }

  if (isLoading || !content || !doc) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bone">
        <p className="text-body text-steel">{error ? 'Could not load document.' : 'Loading…'}</p>
      </div>
    )
  }

  const lineItems = content.line_items.map(lineItemToUi)
  const docDate = formatDocDate(doc.created_at)
  const customerLabel = content.customer.name || doc.customer_name || ''
  const sendLabel = isInvoice ? 'Send invoice' : 'Send estimate'

  const docNumber = isInvoiceContent(content)
    ? formatInvoiceNumber(content.invoice_number)
    : (content.estimate_number ?? 'ESTIMATE')

  const tabs = isInvoice ? ['Invoice'] : ['Estimate', 'Scope', 'Email']
  const primaryTab = isInvoice ? 'Invoice' : 'Estimate'

  return (
    <div className="flex min-h-screen flex-col bg-bone">
      <header className="flex h-14 items-center gap-1 px-2">
        <button type="button" onClick={() => nav(from)} aria-label="Back" className="grid h-10 w-10 place-items-center rounded-full text-charcoal active:bg-line">
          <ChevronLeft size={24} strokeWidth={1.75} />
        </button>
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            debouncedPersist(content, e.target.value)
          }}
          className="min-w-0 flex-1 truncate bg-transparent text-body-lg font-semibold text-charcoal outline-none"
          aria-label="Document title"
        />
        <StatusPill status={doc.status as 'draft'} />
      </header>

      {!isInvoice && (
        <div className="px-4">
          <SegmentedTabs tabs={tabs} value={tab} onChange={setTab} />
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 pb-28">
        {(tab === primaryTab || isInvoice) && (
          <DocShell
            company={company}
            logoSrc={company.logoSrc}
            docType={isInvoice ? 'INVOICE' : 'ESTIMATE'}
            number={docNumber}
            date={docDate}
            customerName={customerLabel}
            totals={{
              subtotal: content.subtotal,
              taxRate: content.tax_rate,
              tax: content.tax,
              total: content.total,
              ...(isInvoiceContent(content)
                ? {
                    depositReceived: content.deposit_received,
                    balanceDue: content.balance_due,
                  }
                : {}),
            }}
            notes={
              isInvoiceContent(content)
                ? [
                    content.job_reference ? `Job ref: ${content.job_reference}` : '',
                    content.notes,
                    content.late_fee_note,
                    content.payment_methods?.length
                      ? `Payment methods: ${content.payment_methods.join(', ')}`
                      : '',
                  ]
                    .filter(Boolean)
                    .join('\n')
                : content.notes
            }
            terms={isInvoiceContent(content) ? content.due_terms : content.terms}
          >
            {isInvoiceContent(content) && content.job_summary ? (
              <p className="mb-4 text-body text-charcoal">{content.job_summary}</p>
            ) : null}
            {lineItems.map((li) => (
              <LineItemRow key={li.id} item={li} onClick={() => openEdit(li)} />
            ))}
            <AddItemRow onClick={() => openEdit(lineItems[0] ?? { id: 'new', description: '', qty: 1, unit: 'ea', unitPrice: 0, total: 0, type: 'material' })} />
          </DocShell>
        )}

        {!isInvoice && tab === 'Scope' && !isInvoiceContent(content) && (
          <DocShell company={company} logoSrc={company.logoSrc} docType="SCOPE OF WORK" number={docNumber} date={docDate} customerName={customerLabel}>
            <div className="space-y-4 pt-1">
              <p className="text-body text-charcoal">{content.scope_of_work.overview}</p>
              <List title="Included" items={content.scope_of_work.included} icon={<Check size={16} className="text-approve" />} />
              <List title="Excluded" items={content.scope_of_work.excluded} icon={<X size={16} className="text-flag" />} />
              <div>
                <p className="label-caps mb-1 text-caption text-steel">Timeline</p>
                <p className="text-body text-charcoal">{content.scope_of_work.timeline}</p>
              </div>
            </div>
          </DocShell>
        )}

        {!isInvoice && tab === 'Email' && !isInvoiceContent(content) && (
          <div className="rounded-card border border-line bg-paper p-5 shadow-card">
            <p className="label-caps text-caption text-steel">Subject</p>
            <p className="mb-3 text-body-lg font-semibold text-charcoal">{content.customer_email.subject}</p>
            <p className="whitespace-pre-line text-body text-charcoal">{content.customer_email.body}</p>
            <p className="mt-4 text-caption text-steel">No PDF for emails — copy or open in your mail app.</p>
          </div>
        )}
      </div>

      <div className="sticky bottom-0 flex items-center gap-2 bg-forest px-4 py-3">
        <button type="button" onClick={() => setSheet('send')} className="flex min-h-touch flex-1 items-center justify-center rounded-input bg-brass text-body-lg font-semibold text-pine active:bg-brass-press">
          Send
        </button>
        <BarIcon label="PDF" onClick={() => setSheet('send')}><FileDown size={22} strokeWidth={1.75} /></BarIcon>
        <BarIcon label="Copy" onClick={() => setSheet('send')}><Copy size={22} strokeWidth={1.75} /></BarIcon>
        <BarIcon label="More" onClick={() => setSheet('more')}><MoreHorizontal size={22} strokeWidth={1.75} /></BarIcon>
      </div>

      <BottomSheet open={sheet === 'edit'} onOpenChange={(o) => setSheet(o ? 'edit' : null)} title="Edit line item">
        <div className="space-y-4">
          <TextInput label="Description" value={editDesc} onChange={(e) => setEditDesc(e.target.value)} />
          <div className="grid grid-cols-3 gap-2">
            <TextInput label="Qty" value={editQty} onChange={(e) => setEditQty(e.target.value)} showMic={false} inputMode="decimal" />
            <TextInput label="Unit" value={editUnit} onChange={(e) => setEditUnit(e.target.value)} showMic={false} />
            <CurrencyInput label="Unit price" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} />
          </div>
          <div className="flex items-center justify-between rounded-input bg-bone px-3.5 py-3">
            <span className="label-caps text-caption text-steel">Line total</span>
            <span className="font-mono text-body-lg font-medium text-charcoal" data-mono>
              {money(computeLineTotal(Number.parseFloat(editQty) || 0, Number.parseFloat(editPrice) || 0))}
            </span>
          </div>
          <div>
            <p className="label-caps mb-1.5 text-caption font-semibold text-steel">Type</p>
            <SegmentedTabs tabs={['Labor', 'Material', 'Other']} value={itemType} onChange={setItemType} />
          </div>
          <Button variant="primary" onClick={saveLineItem}>Save item</Button>
        </div>
      </BottomSheet>

      <BottomSheet open={sheet === 'send'} onOpenChange={(o) => setSheet(o ? 'send' : null)} title={sendLabel} subtitle={<span>{customerLabel} — <span className="font-mono" data-mono>{money(isInvoiceContent(content) ? content.balance_due : content.total)}</span></span>}>
        <div className="space-y-2">
          <SendRow icon={<Mail size={20} strokeWidth={1.75} />} label="Email it" sub="Opens ready to send" />
          <SendRow icon={<MessageSquare size={20} strokeWidth={1.75} />} label="Text it" sub="Sends a link they can open" />
          <SendRow icon={<Copy size={20} strokeWidth={1.75} />} label="Share" sub="AirDrop, WhatsApp, anywhere" />
          <SendRow icon={<Link2 size={20} strokeWidth={1.75} />} label="Copy link" sub="Read-only web page" />
        </div>
      </BottomSheet>

      <BottomSheet open={sheet === 'more'} onOpenChange={(o) => setSheet(o ? 'more' : null)} title="Document actions">
        <div className="space-y-1">
          <MenuRow label="Duplicate" onClick={() => setSheet(null)} />
          <MenuRow label="Delete" destructive onClick={() => setSheet(null)} />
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

function BarIcon({ children, label, onClick }: { children: ReactNode; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="grid h-11 w-11 place-items-center rounded-input text-on-dark active:bg-white/10">
      {children}
    </button>
  )
}

function SendRow({ icon, label, sub }: { icon: ReactNode; label: string; sub: string }) {
  return (
    <button type="button" className="flex w-full items-center gap-3 rounded-card border border-line bg-paper p-3 text-left active:bg-bone">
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
    <button type="button" onClick={onClick} className={`w-full rounded-input px-3 py-3.5 text-left text-body-lg active:bg-bone ${destructive ? 'text-flag' : 'text-charcoal'}`}>
      {label}
    </button>
  )
}
