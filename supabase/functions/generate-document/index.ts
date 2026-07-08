import { createClient } from 'npm:@supabase/supabase-js@2.49.1'
import {
  estimateAiOutputSchema,
  normalizeEstimateOutput,
  parseJsonFromModel,
} from '../_shared/estimate-schema.ts'
import {
  invoiceAiOutputSchema,
  normalizeInvoiceOutput,
} from '../_shared/invoice-schema.ts'
import {
  buildEstimateSystemPrompt,
  buildEstimateUserMessage,
  type CompanyProfileRow,
  type CustomerInput,
} from './prompts/estimate.v1.ts'
import {
  buildInvoiceSystemPrompt,
  buildInvoiceUserMessage,
} from './prompts/invoice.v1.ts'

const FREE_QUOTA = 3
const MODEL = 'claude-sonnet-4-6'
const SUPPORTED_MODULES = new Set(['estimate', 'invoice'])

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

    if (!SUPPORTED_MODULES.has(module)) {
      return json({ error: `Module "${module}" not supported yet` }, 400)
    }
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

    const profileRow = profile as CompanyProfileRow
    const system =
      module === 'invoice'
        ? buildInvoiceSystemPrompt(profileRow)
        : buildEstimateSystemPrompt(profileRow)
    const userMessage =
      module === 'invoice'
        ? buildInvoiceUserMessage(transcript, body.customer)
        : buildEstimateUserMessage(transcript, body.customer)

    let tokensIn = 0
    let tokensOut = 0

    const first = await callAnthropic(anthropicKey, system, userMessage)
    tokensIn += first.tokensIn
    tokensOut += first.tokensOut

    let content: Record<string, unknown>
    let title: string
    let customerName: string | null
    let customerEmail: string | null
    let customerPhone: string | null
    let jobAddress: string | null
    let amount: number
    let invoiceNumber: number | null = null

    const parseEstimate = (text: string) => {
      const raw = estimateAiOutputSchema.parse(parseJsonFromModel(text))
      const estimateNumber = `ESTIMATE #${profile.next_invoice_number ?? 1001}`
      return normalizeEstimateOutput(raw, estimateNumber)
    }

    const parseInvoice = async (text: string) => {
      const raw = invoiceAiOutputSchema.parse(parseJsonFromModel(text))
      const { data: claimed, error: claimError } = await admin.rpc('claim_next_invoice_number', {
        p_user_id: user.id,
      })
      if (claimError || claimed == null) {
        throw new Error(claimError?.message ?? 'Failed to claim invoice number')
      }
      const n = Number(claimed)
      return normalizeInvoiceOutput(raw, n)
    }

    try {
      if (module === 'invoice') {
        const parsed = await parseInvoice(first.text)
        content = parsed as unknown as Record<string, unknown>
        title = parsed.title || 'Invoice'
        customerName = parsed.customer.name || null
        customerEmail = parsed.customer.email || null
        customerPhone = parsed.customer.phone || null
        jobAddress = parsed.customer.address || null
        amount = parsed.total
        invoiceNumber = parsed.invoice_number
      } else {
        const parsed = parseEstimate(first.text)
        content = parsed as unknown as Record<string, unknown>
        title = parsed.title || 'Estimate'
        customerName = parsed.customer.name || null
        customerEmail = parsed.customer.email || null
        customerPhone = parsed.customer.phone || null
        jobAddress = parsed.customer.address || null
        amount = parsed.total
      }
    } catch (e1) {
      const msg = e1 instanceof Error ? e1.message : String(e1)
      const second = await callAnthropic(anthropicKey, system, userMessage, msg)
      tokensIn += second.tokensIn
      tokensOut += second.tokensOut
      try {
        if (module === 'invoice') {
          const parsed = await parseInvoice(second.text)
          content = parsed as unknown as Record<string, unknown>
          title = parsed.title || 'Invoice'
          customerName = parsed.customer.name || null
          customerEmail = parsed.customer.email || null
          customerPhone = parsed.customer.phone || null
          jobAddress = parsed.customer.address || null
          amount = parsed.total
          invoiceNumber = parsed.invoice_number
        } else {
          const parsed = parseEstimate(second.text)
          content = parsed as unknown as Record<string, unknown>
          title = parsed.title || 'Estimate'
          customerName = parsed.customer.name || null
          customerEmail = parsed.customer.email || null
          customerPhone = parsed.customer.phone || null
          jobAddress = parsed.customer.address || null
          amount = parsed.total
        }
      } catch (e2) {
        const detail = e2 instanceof Error ? e2.message : String(e2)
        return json({ error: 'Invalid document structure from the AI', detail }, 422)
      }
    }

    const { data: document, error: insertError } = await admin
      .from('documents')
      .insert({
        user_id: user.id,
        doc_type: module,
        title,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        job_address: jobAddress,
        content,
        transcript,
        amount,
        status: 'draft',
        invoice_number: invoiceNumber,
      })
      .select()
      .single()

    if (insertError) return json({ error: insertError.message }, 500)

    await admin.from('usage_events').insert({
      user_id: user.id,
      event: 'doc_generated',
      doc_type: module,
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
