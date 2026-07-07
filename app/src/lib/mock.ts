/**
 * Realistic Phase 1 mock content — the canonical fence-job example.
 * Blueprint Phase 2 uses the same: $5,400 estimate, Miller Residence.
 */
import type { LineItem } from '../components/LineItemRow'

export const MILLER_LINE_ITEMS: LineItem[] = [
  {
    id: 'li-1',
    description: "6' cedar privacy fence — approx. 150 LF",
    qty: 150,
    unit: 'LF',
    unitPrice: 23,
    total: 3450,
    type: 'material',
    estimated: false,
  },
  {
    id: 'li-2',
    description: "(1) 4' walk gate",
    qty: 1,
    unit: 'ea',
    unitPrice: 350,
    total: 350,
    type: 'material',
    estimated: false,
  },
  {
    id: 'li-3',
    description: 'Remove & haul off old fence',
    qty: 1,
    unit: 'job',
    unitPrice: 450,
    total: 450,
    type: 'labor',
    estimated: true,
  },
  {
    id: 'li-4',
    description: 'Labor — install',
    qty: 1,
    unit: 'job',
    unitPrice: 1150,
    total: 1150,
    type: 'labor',
    estimated: false,
  },
]

export const MILLER_ESTIMATE = {
  company: {
    name: 'MILLER FENCE & OUTDOOR',
    license: 'License #FC-104827',
    contact: '(512) 555-0142 · dan@millerfence.com',
  },
  docType: 'ESTIMATE',
  number: '#1027',
  date: 'May 30, 2026',
  customer: 'Miller Residence',
  lineItems: MILLER_LINE_ITEMS,
  subtotal: 5400,
  taxRate: 0,
  tax: 0,
  total: 5400,
  notes: 'Thank you for the opportunity. We look forward to working with you.',
  terms: '50% deposit to begin, balance on completion. Estimate valid 30 days.',
}

export const ESTIMATE_HINTS = [
  'Replace 50 ft of privacy fence with pressure-treated pine',
  'Water heater swap, 50 gallon gas, second floor closet',
  'Paint 3 bedroom interior, walls and trim, ~1,400 sq ft',
]

/* -------- Company profile (mock; live from company_profiles in Phase 3) -------- */
export const COMPANY_PROFILE = {
  name: 'Miller Fence & Outdoor',
  trade: 'Fencing',
  license: 'License #FC-104827',
  phone: '(512) 555-0142',
  email: 'dan@millerfence.com',
  serviceArea: 'Austin, TX',
  hourlyRate: 95,
  markupPct: 20,
  taxRate: 0,
  paymentTerms: '50% deposit, balance on completion',
  warranty: '1 year on all labor and workmanship.',
  estimateValidDays: 30,
  signoff: 'Dan Miller',
  nextInvoiceNumber: 1028,
  plan: 'pro' as 'free' | 'pro',
  renews: 'Aug 3, 2026',
  docsUsed: 3,
  quota: 3,
}

/* -------- The estimate bundle: Scope + Email tabs (Master Spec §5.1) -------- */
export const MILLER_SCOPE = {
  overview:
    'Remove existing chain-link fence and install approximately 150 linear feet of 6-foot cedar privacy fence with one 4-foot walk gate along the rear property line.',
  included: [
    "6' cedar privacy fence, ~150 LF",
    '(1) 4-foot cedar walk gate with hardware',
    'Removal and haul-off of existing fence',
    'Post holes set in concrete',
  ],
  excluded: [
    'Staining or sealing (available as add-on)',
    'Survey or property-line marking',
    'Permit fees, if required by the city',
  ],
  timeline: '2–3 working days, weather permitting.',
}

export const MILLER_EMAIL = {
  subject: 'Your fence estimate — Miller Residence',
  body: `Hi,\n\nThanks for having us out. Attached is your estimate to replace the rear fence with 6' cedar privacy fencing and a new walk gate, including haul-off of the old fence.\n\nThe total comes to $5,400.00. We can usually start within a week of approval. Just reply to this email or call and we'll get you on the schedule.\n\nThanks,\nDan Miller\nMiller Fence & Outdoor`,
}

/* -------- History rows (varied types / statuses / amounts) -------- */
export interface HistoryRow {
  id: string
  docType: 'estimate' | 'invoice' | 'proposal' | 'contract' | 'inspection' | 'email' | 'scope'
  title: string
  customer: string
  amount?: number
  status: 'draft' | 'sent' | 'accepted' | 'paid' | 'overdue' | 'void'
  date: string
  month: string
}

export const HISTORY_ROWS: HistoryRow[] = [
  { id: 'miller-1', docType: 'estimate', title: 'Fence estimate', customer: 'Miller Residence', amount: 5400, status: 'sent', date: 'May 30', month: 'JUNE 2026' },
  { id: 'alvarez-1', docType: 'invoice', title: 'Deck staining', customer: 'Alvarez', amount: 1850, status: 'paid', date: 'Jun 12', month: 'JUNE 2026' },
  { id: 'okafor-1', docType: 'proposal', title: 'Backyard remodel', customer: 'Okafor', amount: 18400, status: 'draft', date: 'Jun 18', month: 'JUNE 2026' },
  { id: 'nguyen-1', docType: 'invoice', title: 'Gate repair', customer: 'Nguyen', amount: 480, status: 'overdue', date: 'May 22', month: 'MAY 2026' },
  { id: 'bennett-1', docType: 'contract', title: 'Fence + gate contract', customer: 'Bennett', amount: 7200, status: 'accepted', date: 'May 15', month: 'MAY 2026' },
  { id: 'reeves-1', docType: 'inspection', title: 'Pre-purchase inspection', customer: 'Reeves', status: 'sent', date: 'May 9', month: 'MAY 2026' },
]

/* -------- Ask AI mock conversation (render 12) -------- */
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  range?: string
  action?: string
}

export const CHAT_MESSAGES: ChatMessage[] = [
  { id: 'c1', role: 'user', content: 'What should I charge to pressure wash a 2000 sq ft driveway?' },
  {
    id: 'c2',
    role: 'assistant',
    content:
      'For a 2,000 sq ft concrete driveway, most solo operators in your area land around this range, factoring setup, water, and about 1.5–2 hours of labor.',
    range: '$350–$500',
    action: 'Turn this into an estimate',
  },
  { id: 'c3', role: 'user', content: 'make it the higher end' },
]
