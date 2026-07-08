import { z } from 'npm:zod@3.23.8'
import { computeEstimateTotals, computeLineTotal, roundMoney } from '../../../shared/estimate-math.ts'

export const invoiceLineItemSchema = z.object({
  description: z.string(),
  qty: z.number(),
  unit: z.string(),
  unit_price: z.number(),
  total: z.number(),
  type: z.enum(['labor', 'material', 'other']),
  estimated: z.boolean(),
})

/** AI output — invoice_number is "AUTO"; server replaces with real number. */
export const invoiceAiOutputSchema = z.object({
  title: z.string(),
  invoice_number: z.union([z.literal('AUTO'), z.string()]),
  customer: z.object({
    name: z.string(),
    email: z.string(),
    phone: z.string(),
    address: z.string(),
  }),
  job_summary: z.string().optional().default(''),
  line_items: z.array(invoiceLineItemSchema).min(1),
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

export type InvoiceAiOutput = z.infer<typeof invoiceAiOutputSchema>

export function normalizeInvoiceOutput(raw: InvoiceAiOutput, invoiceNumber: number) {
  const line_items = raw.line_items.map((li, i) => ({
    ...li,
    id: `li-${i}`,
    total: computeLineTotal(li.qty, li.unit_price),
    estimated: li.estimated === true,
  }))
  const { subtotal, tax, total } = computeEstimateTotals(line_items, raw.tax_rate)
  const deposit_received = roundMoney(Math.max(0, raw.deposit_received ?? 0))
  const balance_due = roundMoney(Math.max(0, total - deposit_received))
  return {
    schema_v: 1 as const,
    doc_kind: 'invoice' as const,
    invoice_number: invoiceNumber,
    title: raw.title,
    customer: raw.customer,
    job_summary: raw.job_summary ?? '',
    line_items,
    subtotal,
    tax_rate: raw.tax_rate,
    tax,
    total,
    deposit_received,
    balance_due,
    due_terms: raw.due_terms,
    payment_methods: raw.payment_methods ?? [],
    late_fee_note: raw.late_fee_note ?? '',
    job_reference: raw.job_reference ?? '',
    notes: raw.notes ?? '',
  }
}
