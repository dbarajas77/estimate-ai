import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { CompanyProfile, CompanyProfileUpdate } from '../lib/database.types'
import { supabase } from '../lib/supabase'

export const profileQueryKey = ['profile'] as const

export async function fetchProfile(): Promise<CompanyProfile | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('company_profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  if (error) throw error
  return data
}

export function useProfile() {
  return useQuery({
    queryKey: profileQueryKey,
    queryFn: fetchProfile,
    staleTime: 5 * 60_000,
  })
}

export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (patch: CompanyProfileUpdate) => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not signed in')

      const { data, error } = await supabase
        .from('company_profiles')
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq('id', user.id)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      qc.setQueryData(profileQueryKey, data)
    },
  })
}

export async function uploadLogo(userId: string, file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'png'
  const path = `${userId}/logo.${ext}`

  const { error } = await supabase.storage.from('logos').upload(path, file, {
    upsert: true,
    contentType: file.type,
  })
  if (error) throw error

  const { data } = supabase.storage.from('logos').getPublicUrl(path)
  return data.publicUrl
}

export type OnboardingPayload = {
  company_name: string
  trade?: string
  logo_url?: string | null
  phone?: string
  email?: string
  service_area?: string
  license_number?: string
  insured?: boolean
  hourly_rate?: number
  markup_pct?: number
  tax_rate?: number
  payment_terms?: string
  payment_methods?: string[]
  warranty_text?: string
  estimate_valid_days?: number
  signoff_name?: string
}

export function useCreateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (payload: OnboardingPayload) => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not signed in')

      const { data, error } = await supabase
        .from('company_profiles')
        .upsert({
          id: user.id,
          ...payload,
          updated_at: new Date().toISOString(),
        })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      qc.setQueryData(profileQueryKey, data)
    },
  })
}
