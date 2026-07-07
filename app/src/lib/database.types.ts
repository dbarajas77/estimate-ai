export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      company_profiles: {
        Row: {
          id: string
          company_name: string
          trade: string | null
          logo_url: string | null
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
          next_invoice_number: number
          pdf_accent: string
          footer_tagline: string | null
          contract_clauses: Json
          plan: string
          stripe_customer_id: string | null
          stripe_sub_id: string | null
          docs_used_this_period: number
          period_start: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          company_name: string
          trade?: string | null
          logo_url?: string | null
          phone?: string | null
          email?: string | null
          service_area?: string | null
          license_number?: string | null
          insured?: boolean
          hourly_rate?: number
          markup_pct?: number
          tax_rate?: number
          payment_terms?: string
          payment_methods?: string[]
          warranty_text?: string | null
          estimate_valid_days?: number
          signoff_name?: string | null
          next_invoice_number?: number
          pdf_accent?: string
          footer_tagline?: string | null
          contract_clauses?: Json
          plan?: string
          stripe_customer_id?: string | null
          stripe_sub_id?: string | null
          docs_used_this_period?: number
          period_start?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['company_profiles']['Insert']>
      }
    }
  }
}

export type CompanyProfile = Database['public']['Tables']['company_profiles']['Row']

export type CompanyProfileUpdate = Database['public']['Tables']['company_profiles']['Update']

export type ContractClauses = Record<string, boolean>

export function firstName(profile: CompanyProfile | null | undefined): string {
  if (!profile) return 'there'
  const fromSignoff = profile.signoff_name?.trim().split(/\s+/)[0]
  if (fromSignoff) return fromSignoff
  const fromEmail = profile.email?.trim().split('@')[0]
  if (fromEmail) return fromEmail
  return 'there'
}

export function planLabel(profile: CompanyProfile): string {
  if (profile.plan === 'pro') return 'Pro'
  const left = Math.max(0, 3 - profile.docs_used_this_period)
  return `Free · ${left} left`
}
