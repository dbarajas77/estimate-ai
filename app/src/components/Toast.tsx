import { Check } from 'lucide-react'
import { cn } from '../lib/cn'

interface ToastProps {
  message: string
  variant?: 'default' | 'success'
  actionLabel?: string
  onAction?: () => void
  className?: string
}

// Master Spec §3.6 — bottom-anchored, charcoal bg, white text, single line +
// optional action. Success prepends an approve-colored check.
export function Toast({ message, variant = 'default', actionLabel, onAction, className }: ToastProps) {
  return (
    <div
      role="status"
      className={cn(
        'flex items-center gap-3 rounded-input bg-charcoal px-4 py-3 text-paper shadow-sheet',
        className,
      )}
    >
      {variant === 'success' && (
        <Check size={18} strokeWidth={2.25} className="shrink-0 text-approve" />
      )}
      <span className="flex-1 text-body">{message}</span>
      {actionLabel && (
        <button
          type="button"
          onClick={onAction}
          className="shrink-0 text-body font-semibold text-brass"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
