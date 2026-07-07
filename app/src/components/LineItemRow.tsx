import { Plus } from 'lucide-react'
import { cn, money } from '../lib/cn'

export interface LineItem {
  id: string
  description: string
  qty: number
  unit: string
  unitPrice: number
  total: number
  type: 'labor' | 'material' | 'other'
  estimated?: boolean
}

// Master Spec §3.8 — description + qty/unit/unit-price meta + mono line total.
// Estimated figures get a dotted brass underline + "AI estimate — verify" tag
// (§5 universal rule). Tap opens the editor sheet (wired in Phase 2); swipe-delete
// is a Phase 2 gesture.
export function LineItemRow({ item, onClick }: { item: LineItem; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-start justify-between gap-4 border-b border-line py-3 text-left last:border-b-0"
    >
      <span className="min-w-0">
        <span className="block text-body text-charcoal">{item.description}</span>
        <span className="mt-0.5 block font-mono text-caption text-steel" data-mono>
          {item.qty} {item.unit} × {money(item.unitPrice)}
        </span>
      </span>
      <span className="shrink-0 text-right">
        <span
          className={cn(
            'block font-mono text-body text-charcoal',
            item.estimated && 'underline decoration-brass decoration-dotted decoration-2 underline-offset-4',
          )}
          data-mono
          title={item.estimated ? 'AI estimate — verify' : undefined}
        >
          {money(item.total)}
        </span>
        {item.estimated && (
          <span className="mt-0.5 block text-[11px] font-medium text-brass">AI estimate — verify</span>
        )}
      </span>
    </button>
  )
}

export function AddItemRow({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2 py-3 text-body font-semibold text-steel active:text-charcoal"
    >
      <Plus size={18} strokeWidth={2} />
      Add item
    </button>
  )
}
