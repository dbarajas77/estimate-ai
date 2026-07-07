import { DocShell } from '../components/DocShell'
import { LineItemRow } from '../components/LineItemRow'
import { MILLER_ESTIMATE } from '../lib/mock'

// /share/:token — PUBLIC read-only (no auth, no chrome). Blueprint §3.
// In production this is served by the share-doc Edge Function (Phase 5).
export default function SharedDoc() {
  const e = MILLER_ESTIMATE
  return (
    <div className="min-h-screen bg-bone p-4">
      <p className="mb-3 text-center text-caption text-steel">Shared document · read-only</p>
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
          <LineItemRow key={li.id} item={li} />
        ))}
      </DocShell>
    </div>
  )
}
