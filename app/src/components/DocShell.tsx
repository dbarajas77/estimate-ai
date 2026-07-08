import type { ReactNode } from 'react'
import { TreePine } from 'lucide-react'
import { cn, money } from '../lib/cn'

interface Company {
  name: string
  license: string
  contact: string
}

interface Totals {
  subtotal: number
  taxRate: number
  tax: number
  total: number
  /** Invoice-only deposit / balance (Master Spec §5.5). */
  depositReceived?: number
  balanceDue?: number
}

interface DocShellProps {
  company: Company
  /** Real logos come from company_profiles.logo_url (Phase 3); TreePine is fallback (D11). */
  logoSrc?: string
  docType: string
  number: string
  date: string
  customerName?: string
  totals?: Totals
  notes?: string
  terms?: string
  children: ReactNode
  className?: string
}

// Master Spec §3.7 — white "paper" page that IS the same HTML the PDF renders
// (WYSIWYG). Serif company header, license/contact microtext, mono doc number +
// date, body, totals block, footer terms. Business paper, not app chrome.
export function DocShell({
  company,
  logoSrc,
  docType,
  number,
  date,
  customerName,
  totals,
  notes,
  terms,
  children,
  className,
}: DocShellProps) {
  return (
    <article
      className={cn('rounded-card border border-line bg-paper p-5 shadow-card', className)}
    >
      {/* Company header */}
      <header className="flex items-start justify-between gap-3 border-b border-line pb-4">
        <div className="flex items-start gap-2.5">
          {logoSrc ? (
            <img
              src={logoSrc}
              alt={`${company.name} logo`}
              className="mt-0.5 h-9 w-9 rounded-input object-cover"
            />
          ) : (
            <span className="mt-0.5 grid h-9 w-9 place-items-center rounded-input bg-forest-tint text-forest">
              <TreePine size={20} strokeWidth={1.75} />
            </span>
          )}
          <div>
            <h3 className="font-display text-body-lg font-bold tracking-wide text-charcoal">
              {company.name}
            </h3>
            <p className="text-[11px] leading-tight text-steel">{company.license}</p>
            <p className="text-[11px] leading-tight text-steel">{company.contact}</p>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-display text-body-lg font-bold text-charcoal">{docType}</p>
          <p className="font-mono text-caption text-steel" data-mono>
            {number}
          </p>
          <p className="font-mono text-caption text-steel" data-mono>
            {date}
          </p>
        </div>
      </header>

      {/* Bill-to */}
      {customerName && (
        <div className="pt-3">
          <p className="label-caps text-[11px] text-steel">Prepared for</p>
          <p className="text-body text-charcoal">{customerName}</p>
        </div>
      )}

      {/* Body (line items or module content) */}
      <div className="pt-2">{children}</div>

      {/* Totals block */}
      {totals && (
        <div className="mt-2 border-t border-line pt-3">
          <Row label="Subtotal" value={money(totals.subtotal)} />
          <Row label={`Tax (${totals.taxRate}%)`} value={money(totals.tax)} />
          <div className="mt-1 flex items-center justify-between border-t border-line pt-2">
            <span className="font-display text-body-lg font-bold text-charcoal">TOTAL</span>
            <span className="font-mono text-section font-medium text-charcoal" data-mono>
              {money(totals.total)}
            </span>
          </div>
          {totals.depositReceived != null && totals.depositReceived > 0 && (
            <Row label="Deposit received" value={money(totals.depositReceived)} />
          )}
          {totals.balanceDue != null && (
            <div className="mt-1 flex items-center justify-between border-t border-line pt-2">
              <span className="font-display text-body-lg font-bold text-charcoal">BALANCE DUE</span>
              <span className="font-mono text-section font-medium text-charcoal" data-mono>
                {money(totals.balanceDue)}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      {(notes || terms) && (
        <footer className="mt-4 space-y-1 border-t border-line pt-3">
          {notes && <p className="text-caption text-steel">{notes}</p>}
          {terms && <p className="text-caption text-steel">{terms}</p>}
        </footer>
      )}
    </article>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-0.5">
      <span className="text-body text-steel">{label}</span>
      <span className="font-mono text-body text-charcoal" data-mono>
        {value}
      </span>
    </div>
  )
}
