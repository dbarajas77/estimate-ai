const STORAGE_KEY = 'ai-office-capture-draft'

export interface CaptureDraft {
  module: string
  transcript: string
  customer: {
    name: string
    phone: string
    email: string
    address: string
  }
  savedAt: number
}

export function loadCaptureDraft(module: string): CaptureDraft | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const draft = JSON.parse(raw) as CaptureDraft
    if (draft.module !== module) return null
    return draft
  } catch {
    return null
  }
}

export function saveCaptureDraft(draft: Omit<CaptureDraft, 'savedAt'>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...draft, savedAt: Date.now() }))
}

export function clearCaptureDraft() {
  localStorage.removeItem(STORAGE_KEY)
}
