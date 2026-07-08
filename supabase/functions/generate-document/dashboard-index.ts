/**
 * SINGLE-FILE deploy bundle for Supabase Dashboard → Edge Functions editor.
 * Paste this entire file as generate-document/index.ts (no other files needed).
 * Secret required: ANTHROPIC_API_KEY
 */
import { createClient } from 'npm:@supabase/supabase-js@2.49.1'
import { z } from 'npm:zod@3.23.8'

// ── estimate-math ──────────────────────────────────────────────────────────
function roundMoney(n: number): number {
  return Math.round(n * 100) / 100
}

function computeLineTotal(qty: number, unitPrice: number): number {
  return roundMoney(qty * unitPrice)
}

function computeEstimateTotals(
  lineItems: { qty: number; unit_price: number; total: number }[],
  taxRatePct: number,
): { subtotal: number; tax: number; total: number } {
  const subtotal = roundMoney(lineItems.reduce((sum, li) => sum + li.total, 0))
  const tax = roundMoney(subtotal * (taxRatePct / 100))
  const total = roundMoney(subtotal + tax)
  return { subtotal, tax, total }
}

// ── estimate-schema ────────────────────────────────────────────────────────
const estimateLineItemSchema = z.object({
  description: z.string(),
  qty: z.number(),
  unit: z.string(),
  unit_price: z.number(),
  total: z.number(),
  type: z.enum(['labor', 'material', 'other']),
  estimated: z.boolean(),
})

const estimateAiOutputSchema = z.object({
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

type EstimateAiOutput = z.infer<typeof estimateAiOutputSchema>

function normalizeEstimateOutput(raw: EstimateAiOutput, estimateNumber: string) {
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

function parseJsonFromModel(text: string): unknown {
  const trimmed = text.trim()
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/)
  const body = fence ? fence[1].trim() : trimmed
  return JSON.parse(body)
}

// ── estimate.v1 prompt ───────────────────────────────────────────────────
interface CompanyProfileRow {
  company_name: string
  trade: string | null
  phone: string | null
  email: string | null
  service_area: string | null
  license_number: string | null
  insured: boolean
  hourly_rate: number
  markup_pct: number
  tax_rate: number
  payment_terms: string
  payment_methods: string[]
  warranty_text: string | null
  estimate_valid_days: number
  signoff_name: string | null
  footer_tagline: string | null
}

interface CustomerInput {
  name?: string
  phone?: string
  email?: string
  address?: string
}

function buildEstimateSystemPrompt(profile: CompanyProfileRow): string {
  return `You are a document generator for US trade contractors. Output ONLY valid JSON — no markdown, no prose, no code fences.

Company profile (use verbatim; never invent credentials):
- Name: ${profile.company_name}
- Trade: ${profile.trade ?? 'General'}
- Phone: ${profile.phone ?? ''}
- Email: ${profile.email ?? ''}
- Service area: ${profile.service_area ?? ''}
- License: ${profile.license_number ?? ''}
- Insured: ${profile.insured ? 'yes' : 'no'}
- Hourly labor rate: $${profile.hourly_rate}
- Material markup: ${profile.markup_pct}%
- Tax rate: ${profile.tax_rate}%
- Payment terms: ${profile.payment_terms}
- Payment methods: ${(profile.payment_methods ?? []).join(', ')}
- Warranty: ${profile.warranty_text ?? ''}
- Estimate valid days: ${profile.estimate_valid_days}
- Sign-off name: ${profile.signoff_name ?? ''}

Pricing rules:
- If the speaker gives a price, use it and set estimated: false on that line.
- Otherwise derive from hourly rate × realistic hours + materials × markup. Set estimated: true on every AI-derived number.
- Never fabricate customer info; use empty strings for unknown customer fields.
- Tone: plain professional trade language. US units.
- tax_rate in output must match company tax rate (${profile.tax_rate}).
- valid_days must match company default (${profile.estimate_valid_days}) unless transcript specifies otherwise.
- terms should reflect payment terms: ${profile.payment_terms}

Return JSON matching this exact shape:
{
  "title": "",
  "customer": {"name":"","email":"","phone":"","address":""},
  "job_summary": "",
  "line_items": [{"description":"","qty":0,"unit":"","unit_price":0,"total":0,"type":"labor|material|other","estimated":true}],
  "subtotal":0,"tax_rate":0,"tax":0,"total":0,
  "valid_days":30,"notes":"","terms":"",
  "scope_of_work":{"overview":"","included":[""],"excluded":[""],"materials":[""],"timeline":""},
  "customer_email":{"subject":"","body":""}
}`
}

function buildEstimateUserMessage(transcript: string, customer?: CustomerInput): string {
  const customerBlock = customer
    ? `\nOptional customer details from the form:\n${JSON.stringify(customer, null, 2)}`
    : ''
  return `Generate an ESTIMATE bundle from this spoken job description:\n\n"""${transcript}"""${customerBlock}`
}

// ── handler ────────────────────────────────────────────────────────────────
const FREE_QUOTA = 3
const MODEL = 'claude-sonnet-4-6'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface GenerateBody {
  module?: string
  transcript?: string
  customer?: CustomerInput
}

async function callAnthropic(
  apiKey: string,
  system: string,
  user: string,
  retryError?: string,
): Promise<{ text: string; tokensIn: number; tokensOut: number }> {
  const messages = retryError
    ? [
        { role: 'user' as const, content: user },
        { role: 'assistant' as const, content: '{}' },
        {
          role: 'user' as const,
          content: `Your previous JSON failed validation:\n${retryError}\n\nReturn corrected JSON only.`,
        },
      ]
    : [{ role: 'user' as const, content: user }]

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 4000,
      temperature: 0.3,
      system,
      messages,
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Anthropic API error ${res.status}: ${err}`)
  }

  const data = await res.json()
  const text = (data.content ?? []).find((c: { type: string }) => c.type === 'text')?.text ?? ''
  return {
    text,
    tokensIn: data.usage?.input_tokens ?? 0,
    tokensOut: data.usage?.output_tokens ?? 0,
  }
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  try {
    const anthropicKey = Deno.env.get('ANTHROPIC_API_KEY')
    if (!anthropicKey) return json({ error: 'ANTHROPIC_API_KEY not configured' }, 500)

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return json({ error: 'Unauthorized' }, 401)

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    })
    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser()
    if (userError || !user) return json({ error: 'Unauthorized' }, 401)

    const body = (await req.json()) as GenerateBody
    const module = body.module ?? 'estimate'
    const transcript = body.transcript?.trim() ?? ''

    if (module !== 'estimate') return json({ error: `Module "${module}" not supported yet` }, 400)
    if (!transcript) return json({ error: 'transcript is required' }, 400)

    const admin = createClient(supabaseUrl, serviceKey)

    const { data: profile, error: profileError } = await admin
      .from('company_profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) return json({ error: 'Company profile not found' }, 400)

    const plan = profile.plan ?? 'free'
    const used = profile.docs_used_this_period ?? 0
    if (plan !== 'pro' && used >= FREE_QUOTA) {
      return json({ error: 'Quota exceeded', code: 'quota_exceeded' }, 402)
    }

    const system = buildEstimateSystemPrompt(profile as CompanyProfileRow)
    const userMessage = buildEstimateUserMessage(transcript, body.customer)

    let tokensIn = 0
    let tokensOut = 0
    let parsed: ReturnType<typeof normalizeEstimateOutput>

    const first = await callAnthropic(anthropicKey, system, userMessage)
    tokensIn += first.tokensIn
    tokensOut += first.tokensOut

    try {
      const raw = estimateAiOutputSchema.parse(parseJsonFromModel(first.text))
      const estimateNumber = `ESTIMATE #${profile.next_invoice_number ?? 1001}`
      parsed = normalizeEstimateOutput(raw, estimateNumber)
    } catch (e1) {
      const msg = e1 instanceof Error ? e1.message : String(e1)
      const second = await callAnthropic(anthropicKey, system, userMessage, msg)
      tokensIn += second.tokensIn
      tokensOut += second.tokensOut
      try {
        const raw = estimateAiOutputSchema.parse(parseJsonFromModel(second.text))
        const estimateNumber = `ESTIMATE #${profile.next_invoice_number ?? 1001}`
        parsed = normalizeEstimateOutput(raw, estimateNumber)
      } catch (e2) {
        const detail = e2 instanceof Error ? e2.message : String(e2)
        return json({ error: 'Invalid document structure from the AI', detail }, 422)
      }
    }

    const content = parsed
    const title = parsed.title || 'Estimate'
    const customerName = parsed.customer.name || null

    const { data: document, error: insertError } = await admin
      .from('documents')
      .insert({
        user_id: user.id,
        doc_type: 'estimate',
        title,
        customer_name: customerName,
        customer_email: parsed.customer.email || null,
        customer_phone: parsed.customer.phone || null,
        job_address: parsed.customer.address || null,
        content,
        transcript,
        amount: parsed.total,
        status: 'draft',
      })
      .select()
      .single()

    if (insertError) return json({ error: insertError.message }, 500)

    await admin.from('usage_events').insert({
      user_id: user.id,
      event: 'doc_generated',
      doc_type: 'estimate',
      tokens_in: tokensIn,
      tokens_out: tokensOut,
    })

    await admin
      .from('company_profiles')
      .update({
        docs_used_this_period: used + 1,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)

    return json({ document })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Internal error'
    return json({ error: message }, 500)
  }
})
