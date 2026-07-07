import type { ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { cn } from '../lib/cn'

interface BottomSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  subtitle?: ReactNode
  children: ReactNode
  /** Render trigger inline (optional; sheet can also be fully controlled). */
  trigger?: ReactNode
}

// Master Spec §3.5 — slides from bottom, 20px top radius, drag handle, pine scrim,
// max height 88vh. Radix Dialog underneath for focus-trap/ESC/a11y ONLY (D3);
// every visual is custom-styled from tokens, zero shadcn.
export function BottomSheet({ open, onOpenChange, title, subtitle, children, trigger }: BottomSheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
      <Dialog.Portal>
        <Dialog.Overlay
          className="fixed inset-0 z-40 animate-scrim-in"
          style={{ background: 'var(--scrim)' }}
        />
        <Dialog.Content
          className={cn(
            'fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88vh] w-full max-w-[440px] flex-col',
            'rounded-t-sheet bg-paper shadow-sheet outline-none animate-sheet-up',
          )}
        >
          <div className="flex flex-col items-center pt-3">
            <span aria-hidden className="h-1.5 w-10 rounded-full bg-line" />
          </div>
          <div className="px-5 pb-2 pt-3">
            <Dialog.Title className="font-display text-section font-bold text-charcoal">
              {title}
            </Dialog.Title>
            {subtitle && <div className="mt-1 text-body text-steel">{subtitle}</div>}
          </div>
          <div className="overflow-y-auto px-5 pb-6 pt-1">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
