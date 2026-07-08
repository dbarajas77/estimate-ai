import type { LineItem } from '../components/LineItemRow'
import type { EstimateContent, EstimateLineItem } from './schemas/estimate'

export function lineItemToUi(li: EstimateLineItem, index: number): LineItem {
  return {
    id: li.id ?? `li-${index}`,
    description: li.description,
    qty: li.qty,
    unit: li.unit,
    unitPrice: li.unit_price,
    total: li.total,
    type: li.type,
    estimated: li.estimated,
  }
}

export function lineItemFromUi(li: LineItem): EstimateLineItem {
  return {
    id: li.id,
    description: li.description,
    qty: li.qty,
    unit: li.unit,
    unit_price: li.unitPrice,
    total: li.total,
    type: li.type,
    estimated: li.estimated ?? false,
  }
}

export function companyFromProfile(profile: {
  company_name: string
  license_number: string | null
  phone: string | null
  email: string | null
  logo_url: string | null
}) {
  const contact = [profile.phone, profile.email].filter(Boolean).join(' · ')
  return {
    name: profile.company_name.toUpperCase(),
    license: profile.license_number ? `License #${profile.license_number}` : '',
    contact,
    logoSrc: profile.logo_url ?? undefined,
  }
}

export function getEstimateContent(doc: { content: unknown }): EstimateContent | null {
  const c = doc.content as EstimateContent
  if (!c || c.schema_v !== 1 || !c.line_items) return null
  return c
}
