import { z } from 'npm:zod@3.23.8'
import { computeEstimateTotals, computeLineTotal } from '../../../shared/estimate-math.ts'

export const estimateLineItemSchema = z.object({
  description: z.string(),
  qty: z.number(),
  unit: z.string(),
  unit_price: z.number(),
  total: z.number(),
  type: z.enum(['labor', 'material', 'other']),
  estimated: z.boolean(),
})

export const estimateAiOutputSchema = z.object({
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

export type EstimateAiOutput = z.infer<typeof estimateAiOutputSchema>

export function normalizeEstimateOutput(
  raw: EstimateAiOutput,
  estimateNumber: string,
) {
  const line_items = raw.line_items.map((li, i) => ({
    ...li,
    id: `li-${i}`,
    total: computeLineTotal(li.qty, li.unit_price),
    estimated: li.estimated === true,
  }))
  const { subtotal, tax, total } = computeEstimateTotals(line_items, raw.tax_rate)
  return {
    schema_v: 1 as const,
    estimate_number: estimateNumber,
    title: raw.title,
    customer: raw.customer,
    job_summary: raw.job_summary,
    line_items,
    subtotal,
    tax_rate: raw.tax_rate,
    tax,
    total,
    valid_days: raw.valid_days,
    notes: raw.notes,
    terms: raw.terms,
    scope_of_work: raw.scope_of_work,
    customer_email: raw.customer_email,
  }
}

export function parseJsonFromModel(text: string): unknown {
  const trimmed = text.trim()
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/)
  const body = fence ? fence[1].trim() : trimmed
  return JSON.parse(body)
}
