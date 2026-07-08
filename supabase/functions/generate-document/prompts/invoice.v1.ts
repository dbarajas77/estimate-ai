import type { CompanyProfileRow, CustomerInput } from './estimate.v1.ts'

export function buildInvoiceSystemPrompt(profile: CompanyProfileRow): string {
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
- Sign-off name: ${profile.signoff_name ?? ''}

Invoice rules:
- Set invoice_number to the string "AUTO" (server assigns the real number).
- If the speaker gives a price, use it and set estimated: false on that line.
- Otherwise derive from hourly rate × realistic hours + materials × markup. Set estimated: true on every AI-derived number.
- deposit_received: use an amount spoken in the transcript (deposit already paid); otherwise 0.
- balance_due must equal total − deposit_received (server will recompute; still include it).
- due_terms should reflect payment terms: ${profile.payment_terms}
- payment_methods should list the company methods: ${(profile.payment_methods ?? []).join(', ') || 'Cash, Check'}
- late_fee_note: short optional note if transcript mentions late fees; else empty string.
- job_reference: prior estimate/job name if spoken; else empty string.
- Never fabricate customer info; use empty strings for unknown customer fields.
- Tone: plain professional trade language. US units.
- tax_rate in output must match company tax rate (${profile.tax_rate}).

Return JSON matching this exact shape:
{
  "title": "",
  "invoice_number": "AUTO",
  "customer": {"name":"","email":"","phone":"","address":""},
  "job_summary": "",
  "line_items": [{"description":"","qty":0,"unit":"","unit_price":0,"total":0,"type":"labor|material|other","estimated":true}],
  "subtotal":0,"tax_rate":0,"tax":0,"total":0,
  "deposit_received":0,"balance_due":0,
  "due_terms":"","payment_methods":[""],"late_fee_note":"","job_reference":"","notes":""
}`
}

export function buildInvoiceUserMessage(
  transcript: string,
  customer?: CustomerInput,
): string {
  const customerBlock = customer
    ? `\nOptional customer details from the form:\n${JSON.stringify(customer, null, 2)}`
    : ''
  return `Generate an INVOICE from this spoken job description:\n\n"""${transcript}"""${customerBlock}`
}
