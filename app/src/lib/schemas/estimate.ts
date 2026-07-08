import { z } from 'zod'
import { computeEstimateTotals, computeLineTotal, roundMoney } from '../../../../shared/estimate-math'

export const estimateLineItemSchema = z.object({
  id: z.string().optional(),
  description: z.string(),
  qty: z.number(),
  unit: z.string(),
  unit_price: z.number(),
  total: z.number(),
  type: z.enum(['labor', 'material', 'other']),
  estimated: z.boolean(),
})

export const estimateContentSchema = z.object({
  schema_v: z.literal(1),
  estimate_number: z.string().optional(),
  title: z.string(),
  customer: z.object({
    name: z.string(),
    email: z.string(),
    phone: z.string(),
    address: z.string(),
  }),
  job_summary: z.string(),
  line_items: z.array(estimateLineItemSchema).min(1),
  subtotal: z.number(),
  tax_rate: z.number(),
  tax: z.number(),
  total: z.number(),
  valid_days: z.number(),
  notes: z.string(),
  terms: z.string(),
  scope_of_work: z.object({
    overview: z.string(),
    included: z.array(z.string()),
    excluded: z.array(z.string()),
    materials: z.array(z.string()).optional(),
    timeline: z.string(),
  }),
  customer_email: z.object({
    subject: z.string(),
    body: z.string(),
  }),
})

export type EstimateContent = z.infer<typeof estimateContentSchema>
export type EstimateLineItem = z.infer<typeof estimateLineItemSchema>

export { computeEstimateTotals, computeLineTotal, roundMoney }

export function recalculateEstimateContent(content: EstimateContent): EstimateContent {
  const line_items = content.line_items.map((li) => ({
    ...li,
    total: computeLineTotal(li.qty, li.unit_price),
  }))
  const totals = computeEstimateTotals(line_items, content.tax_rate)
  return { ...content, line_items, ...totals }
}

export function formatDocDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
