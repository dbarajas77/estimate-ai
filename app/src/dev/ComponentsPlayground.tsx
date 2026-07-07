import { useState } from 'react'
import {
  BadgeDollarSign,
  Bot,
  Camera,
  ChevronRight,
  ClipboardList,
  Copy,
  FileSignature,
  FileText,
  Link2,
  Mail,
  MessageSquare,
  ReceiptText,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '../components/Button'
import { CurrencyInput, PhoneInput, TextArea, TextInput } from '../components/AppInput'
import { JobCard } from '../components/JobCard'
import { StatusPill } from '../components/StatusPill'
import type { DocStatus } from '../components/StatusPill'
import { Toast } from '../components/Toast'
import { TabBar } from '../components/TabBar'
import type { TabKey } from '../components/TabBar'
import { BottomSheet } from '../components/BottomSheet'
import { MicButton } from '../components/MicButton'
import { Waveform } from '../components/Waveform'
import { DocShell } from '../components/DocShell'
import { AddItemRow, LineItemRow } from '../components/LineItemRow'
import { SegmentedTabs } from '../components/SegmentedTabs'
import { VoiceHintChips } from '../components/VoiceHintChips'
import { UpgradeGate } from '../components/UpgradeGate'
import { ESTIMATE_HINTS, MILLER_ESTIMATE } from '../lib/mock'
import { money } from '../lib/cn'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line px-4 py-6">
      <h2 className="label-caps mb-4 text-caption font-bold tracking-widest text-steel">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  )
}

function Sub({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-caption text-steel">{label}</p>
      {children}
    </div>
  )
}

const MODULES = [
  { icon: <FileText size={28} strokeWidth={1.75} />, label: 'Proposal', sub: 'Win the job' },
  { icon: <BadgeDollarSign size={28} strokeWidth={1.75} />, label: 'Estimate', sub: 'Price it fast' },
  { icon: <Mail size={28} strokeWidth={1.75} />, label: 'Email', sub: 'Say it right' },
  { icon: <ClipboardList size={28} strokeWidth={1.75} />, label: 'Scope of Work', sub: 'Define the job' },
  { icon: <ReceiptText size={28} strokeWidth={1.75} />, label: 'Invoice', sub: 'Get paid' },
  { icon: <FileSignature size={28} strokeWidth={1.75} />, label: 'Contract', sub: 'Protect yourself' },
  { icon: <Camera size={28} strokeWidth={1.75} />, label: 'Inspection', sub: 'Document it' },
  { icon: <Bot size={28} strokeWidth={1.75} />, label: 'Ask AI', sub: 'Anything else' },
]

const ALL_STATUSES: DocStatus[] = ['draft', 'sent', 'accepted', 'paid', 'overdue', 'void']

const SWATCHES = [
  ['forest', '#1E3A2E'],
  ['brass', '#C89B5A'],
  ['bone', '#F6F2EA'],
  ['paper', '#FFFFFF'],
  ['charcoal', '#2B2B28'],
  ['steel', '#7A756A'],
  ['line', '#E6DFD2'],
  ['pine', '#14231C'],
  ['approve', '#2E7D4F'],
  ['flag', '#C6362B'],
]

export default function ComponentsPlayground() {
  const [tab, setTab] = useState<TabKey>('home')
  const [recording, setRecording] = useState(false)
  const [seg, setSeg] = useState('Estimate')
  const [itemType, setItemType] = useState('Material')
  const [sheet, setSheet] = useState<'edit' | 'send' | null>(null)
  const e = MILLER_ESTIMATE

  return (
    <div className="mx-auto min-h-screen w-full max-w-[390px] bg-bone">
      <header className="px-4 pb-4 pt-6">
        <h1 className="font-display text-screen font-bold text-charcoal">AI Office</h1>
        <p className="text-body text-steel">
          Component playground · Phase 1 · <span className="font-mono" data-mono>390px</span>
        </p>
      </header>

      {/* -------- Tokens -------- */}
      <Section title="Tokens (D1 / D2)">
        <Sub label="Palette">
          <div className="grid grid-cols-5 gap-2">
            {SWATCHES.map(([name, hex]) => (
              <div key={name} className="text-center">
                <div
                  className="mx-auto mb-1 h-10 w-full rounded-input border border-line"
                  style={{ background: hex }}
                />
                <p className="text-[10px] font-semibold text-charcoal">{name}</p>
                <p className="font-mono text-[9px] text-steel" data-mono>{hex}</p>
              </div>
            ))}
          </div>
        </Sub>
        <Sub label="Type: Roboto Slab · Source Sans 3 · IBM Plex Mono">
          <div className="space-y-1">
            <p className="font-display text-display font-bold text-charcoal">Display 40</p>
            <p className="font-display text-screen font-bold text-charcoal">Screen title 28</p>
            <p className="font-display text-section font-bold text-charcoal">Section 22</p>
            <p className="font-body text-body-lg text-charcoal">Body-lg 17 — the humanist body face.</p>
            <p className="font-body text-body text-steel">Body 15 secondary.</p>
            <p className="font-mono text-body-lg text-charcoal" data-mono>{money(5400)} · 150 LF · #1027</p>
          </div>
        </Sub>
      </Section>

      {/* -------- Buttons -------- */}
      <Section title="Buttons">
        <Sub label="Variants (rest)">
          <div className="space-y-2">
            <Button variant="primary">Send</Button>
            <Button variant="secondary">Re-record</Button>
            <Button variant="ghost">Not now</Button>
            <Button variant="destructive">Delete document</Button>
          </div>
        </Sub>
        <Sub label="Disabled">
          <div className="space-y-2">
            <Button variant="primary" disabled>Send</Button>
            <Button variant="secondary" disabled>Re-record</Button>
          </div>
        </Sub>
        <p className="text-caption text-steel">Pressed state is shown on tap/hold (`:active`).</p>
      </Section>

      {/* -------- Inputs -------- */}
      <Section title="AppInput family">
        <TextInput label="Company name" defaultValue="Miller Fence & Outdoor" />
        <TextInput label="Email address" type="email" inputMode="email" placeholder="you@company.com" />
        <PhoneInput label="Phone" defaultValue="(512) 555-0142" />
        <CurrencyInput label="Hourly labor rate" defaultValue="95.00" />
        <TextArea label="Warranty" defaultValue="1 year on all labor and workmanship." />
        <TextInput label="Customer email" error="Enter a valid email address" defaultValue="miller@@" />
      </Section>

      {/* -------- JobCard -------- */}
      <Section title="JobCard grid (Home)">
        <div className="grid grid-cols-2 gap-3">
          {MODULES.map((m) => (
            <JobCard key={m.label} icon={m.icon} label={m.label} sublabel={m.sub} />
          ))}
        </div>
        <Sub label="Disabled">
          <div className="grid grid-cols-2 gap-3">
            <JobCard icon={<FileText size={28} strokeWidth={1.75} />} label="Proposal" sublabel="Win the job" disabled />
          </div>
        </Sub>
      </Section>

      {/* -------- StatusPill -------- */}
      <Section title="StatusPill">
        <div className="flex flex-wrap gap-2">
          {ALL_STATUSES.map((s) => (
            <StatusPill key={s} status={s} />
          ))}
        </div>
      </Section>

      {/* -------- Toast -------- */}
      <Section title="Toast">
        <Toast message="Couldn't build that one. Try again." />
        <Toast variant="success" message="Estimate sent to Miller Residence." />
        <Toast variant="success" message="Document deleted." actionLabel="Undo" />
      </Section>

      {/* -------- SegmentedTabs -------- */}
      <Section title="SegmentedTabs">
        <SegmentedTabs tabs={['Estimate', 'Scope', 'Email']} value={seg} onChange={setSeg} />
        <p className="text-caption text-steel">Active: {seg}</p>
      </Section>

      {/* -------- VoiceHintChips -------- */}
      <Section title="VoiceHintChips">
        <Sub label="Light">
          <VoiceHintChips hints={ESTIMATE_HINTS} />
        </Sub>
        <Sub label="Dark (capture screen)">
          <div className="rounded-lg bg-pine p-3">
            <VoiceHintChips hints={ESTIMATE_HINTS} dark />
          </div>
        </Sub>
      </Section>

      {/* -------- BottomSheet -------- */}
      <Section title="BottomSheet (Radix)">
        <div className="space-y-2">
          <Button variant="secondary" onClick={() => setSheet('edit')}>Open: Edit line item (08)</Button>
          <Button variant="secondary" onClick={() => setSheet('send')}>Open: Send sheet (09)</Button>
        </div>
      </Section>

      {/* -------- MicButton + Waveform (dark) -------- */}
      <Section title="MicButton + Waveform (pine)">
        <div className="rounded-lg bg-pine px-4 py-8">
          <Waveform active={recording} className="mb-2" />
          <p className="mb-6 text-center font-mono text-body text-on-dark" data-mono>
            {recording ? '0:42' : '0:00'}
          </p>
          <MicButton recording={recording} onClick={() => setRecording((r) => !r)} className="mx-auto" />
          <p className="mt-5 text-center text-body text-on-dark-soft">
            {recording ? 'Tap to stop' : 'Tap and talk'}
          </p>
        </div>
      </Section>

      {/* -------- DocShell + LineItemRow -------- */}
      <Section title="DocShell + LineItemRow">
        <SegmentedTabs tabs={['Estimate', 'Scope', 'Email']} value="Estimate" />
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
            <LineItemRow key={li.id} item={li} onClick={() => setSheet('edit')} />
          ))}
          <AddItemRow onClick={() => setSheet('edit')} />
        </DocShell>
      </Section>

      {/* -------- UpgradeGate -------- */}
      <Section title="UpgradeGate (13)">
        <div className="h-[640px] overflow-hidden rounded-lg border border-line">
          <UpgradeGate used={3} quota={3} />
        </div>
      </Section>

      {/* -------- TabBar (sticky demo) -------- */}
      <Section title="TabBar">
        <p className="text-caption text-steel">Active: {tab}</p>
      </Section>
      <div className="sticky bottom-0">
        <TabBar active={tab} onChange={setTab} />
      </div>

      {/* -------- Sheets -------- */}
      <BottomSheet open={sheet === 'edit'} onOpenChange={(o) => setSheet(o ? 'edit' : null)} title="Edit line item">
        <div className="space-y-4">
          <TextInput label="Description" defaultValue={e.lineItems[0].description} />
          <div className="grid grid-cols-3 gap-2">
            <TextInput label="Qty" defaultValue="150" showMic={false} inputMode="decimal" />
            <TextInput label="Unit" defaultValue="LF" showMic={false} />
            <CurrencyInput label="Unit price" defaultValue="23.00" />
          </div>
          <div className="flex items-center justify-between rounded-input bg-bone px-3.5 py-3">
            <span className="label-caps text-caption text-steel">Line total</span>
            <span className="font-mono text-body-lg font-medium text-charcoal" data-mono>{money(3450)}</span>
          </div>
          <div>
            <p className="label-caps mb-1.5 text-caption font-semibold text-steel">Type</p>
            <SegmentedTabs tabs={['Labor', 'Material', 'Other']} value={itemType} onChange={setItemType} />
          </div>
          <Button variant="primary" onClick={() => setSheet(null)}>Save item</Button>
          <button type="button" onClick={() => setSheet(null)} className="mx-auto block text-body font-semibold text-flag">
            Delete item
          </button>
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
          <SendRow icon={<Link2 size={20} strokeWidth={1.75} />} label="Copy link" sub="Read-only web page" />
        </div>
      </BottomSheet>
    </div>
  )
}

function SendRow({ icon, label, sub }: { icon: ReactNode; label: string; sub: string }) {
  return (
    <button
      type="button"
      className="flex w-full items-center gap-3 rounded-card border border-line bg-paper p-3 text-left active:bg-bone"
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-bone text-brass">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-body-lg font-semibold text-charcoal">{label}</span>
        <span className="block text-caption text-steel">{sub}</span>
      </span>
      <ChevronRight size={20} strokeWidth={1.75} className="shrink-0 text-steel" />
    </button>
  )
}
