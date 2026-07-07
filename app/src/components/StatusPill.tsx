import { cn } from '../lib/cn'

export type DocStatus = 'draft' | 'sent' | 'accepted' | 'paid' | 'overdue' | 'void'

// Master Spec §3.9 — 24px pill. Draft=steel, Sent=brass, Accepted/Paid=approve, Overdue=flag.
const styles: Record<DocStatus, { label: string; cls: string }> = {
  draft: { label: 'Draft', cls: 'bg-steel-tint text-steel' },
  sent: { label: 'Sent', cls: 'bg-brass-tint text-brass-press' },
  accepted: { label: 'Accepted', cls: 'bg-approve-tint text-approve' },
  paid: { label: 'Paid', cls: 'bg-approve-tint text-approve' },
  overdue: { label: 'Overdue', cls: 'bg-flag-tint text-flag' },
  void: { label: 'Void', cls: 'bg-steel-tint text-steel line-through' },
}

export function StatusPill({ status, className }: { status: DocStatus; className?: string }) {
  const s = styles[status]
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-full px-2.5 text-caption font-semibold',
        s.cls,
        className,
      )}
    >
      {s.label}
    </span>
  )
}
