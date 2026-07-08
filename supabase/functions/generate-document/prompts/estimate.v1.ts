export interface CompanyProfileRow {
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

export interface CustomerInput {
  name?: string
  phone?: string
  email?: string
  address?: string
}

export function buildEstimateSystemPrompt(profile: CompanyProfileRow): string {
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

export function buildEstimateUserMessage(
  transcript: string,
  customer?: CustomerInput,
): string {
  const customerBlock = customer
    ? `\nOptional customer details from the form:\n${JSON.stringify(customer, null, 2)}`
    : ''
  return `Generate an ESTIMATE bundle from this spoken job description:\n\n"""${transcript}"""${customerBlock}`
}
