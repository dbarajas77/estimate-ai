/** Pure estimate math — shared by app and generate-document Edge Function. */

export type LineItemType = 'labor' | 'material' | 'other'

export interface EstimateLineItemInput {
  qty: number
  unit_price: number
  total: number
}

export function roundMoney(n: number): number {
  return Math.round(n * 100) / 100
}

export function computeLineTotal(qty: number, unitPrice: number): number {
  return roundMoney(qty * unitPrice)
}

export function computeEstimateTotals(
  lineItems: EstimateLineItemInput[],
  taxRatePct: number,
): { subtotal: number; tax: number; total: number } {
  const subtotal = roundMoney(lineItems.reduce((sum, li) => sum + li.total, 0))
  const tax = roundMoney(subtotal * (taxRatePct / 100))
  const total = roundMoney(subtotal + tax)
  return { subtotal, tax, total }
}
