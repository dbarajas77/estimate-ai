import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FunctionsHttpError } from '@supabase/supabase-js'
import type { EstimateContent } from '../lib/schemas/estimate'
import type { InvoiceContent } from '../lib/schemas/invoice'
import { supabase } from '../lib/supabase'

export type DocumentContent = EstimateContent | InvoiceContent

export interface DocumentRow {
  id: string
  user_id: string
  doc_type: string
  title: string | null
  customer_name: string | null
  customer_email: string | null
  customer_phone: string | null
  job_address: string | null
  content: DocumentContent
  transcript: string | null
  amount: number | null
  status: string
  invoice_number: number | null
  created_at: string
  updated_at: string
}

export interface DocumentListItem {
  id: string
  doc_type: string
  title: string | null
  customer_name: string | null
  amount: number | null
  status: string
  created_at: string
}

export const documentsQueryKey = ['documents'] as const
export const documentQueryKey = (id: string) => ['document', id] as const

export function useDocuments() {
  return useQuery({
    queryKey: documentsQueryKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('documents')
        .select('id, doc_type, title, customer_name, amount, status, created_at')
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data ?? []) as DocumentListItem[]
    },
  })
}

export function useDocument(id: string | undefined) {
  return useQuery({
    queryKey: documentQueryKey(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const { data, error } = await supabase.from('documents').select('*').eq('id', id!).single()
      if (error) throw error
      return data as DocumentRow
    },
  })
}

export function useUpdateDocument(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (patch: {
      title?: string
      content?: DocumentContent
      amount?: number
      customer_name?: string | null
    }) => {
      const { data, error } = await supabase
        .from('documents')
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as DocumentRow
    },
    onSuccess: (data) => {
      qc.setQueryData(documentQueryKey(id), data)
      qc.invalidateQueries({ queryKey: documentsQueryKey })
    },
  })
}

export interface GenerateCustomer {
  name?: string
  phone?: string
  email?: string
  address?: string
}

export interface GenerateDocumentResult {
  document: DocumentRow
}

export async function generateDocument(
  module: string,
  transcript: string,
  customer?: GenerateCustomer,
): Promise<GenerateDocumentResult> {
  const { data, error } = await supabase.functions.invoke<GenerateDocumentResult>('generate-document', {
    body: { module, transcript, customer },
  })

  if (error) {
    if (error instanceof FunctionsHttpError) {
      const body = await error.context.json().catch(() => ({})) as { error?: string; code?: string; detail?: string }
      if (error.context.status === 402 || body.code === 'quota_exceeded') {
        const err = new Error(body.error ?? 'Quota exceeded') as Error & { code?: string }
        err.code = 'quota_exceeded'
        throw err
      }
      throw new Error(body.detail ?? body.error ?? `Generation failed (${error.context.status})`)
    }
    throw error
  }
  if (!data?.document) throw new Error('No document returned')
  return data
}
