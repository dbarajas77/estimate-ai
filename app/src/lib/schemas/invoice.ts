import { z } from 'zod'
import { computeEstimateTotals, computeLineTotal, roundMoney } from '../../../../shared/estimate-math'
import { estimateLineItemSchema } from './estimate'

export const invoiceContentSchema = z.object({
  schema_v: z.literal(1),
  doc_kind: z.literal('invoice'),
  invoice_number: z.number(),
  title: z.string(),
  customer: z.object({
    name: z.string(),
    email: z.string(),
    phone: z.string(),
    address: z.string(),
  }),
  job_summary: z.string().optional().default(''),
  line_items: z.array(estimateLineItemSchema).min(1),
  subtotal: z.number(),
  tax_rate: z.number(),
  tax: z.number(),
  total: z.number(),
  deposit_received: z.number(),
  balance_due: z.number(),
  due_terms: z.string(),
  payment_methods: z.array(z.string()),
  late_fee_note: z.string(),
  job_reference: z.string(),
  notes: z.string().optional().default(''),
})

export type InvoiceContent = z.infer<typeof invoiceContentSchema>

export function recalculateInvoiceContent(content: InvoiceContent): InvoiceContent {
  const line_items = content.line_items.map((li) => ({
    ...li,
    total: computeLineTotal(li.qty, li.unit_price),
  }))
  const totals = computeEstimateTotals(line_items, content.tax_rate)
  const deposit_received = roundMoney(Math.max(0, content.deposit_received ?? 0))
  const balance_due = roundMoney(Math.max(0, totals.total - deposit_received))
  return { ...content, line_items, ...totals, deposit_received, balance_due }
}

export function formatInvoiceNumber(n: number): string {
  return `INVOICE #${n}`
}
