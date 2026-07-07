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
