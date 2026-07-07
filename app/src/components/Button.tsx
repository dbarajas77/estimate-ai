import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../lib/cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'destructive'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  fullWidth?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

// Master Spec §3.3 — 56px height, 17px/600 labels, full-width by default.
const base =
  'inline-flex items-center justify-center gap-2 rounded-input font-body text-body-lg font-semibold ' +
  'min-h-touch px-5 transition-colors duration-[var(--dur-tap)] ease-out select-none ' +
  'disabled:opacity-40 disabled:pointer-events-none active:scale-[0.99]'

const variants: Record<Variant, string> = {
  primary: 'bg-forest text-paper active:bg-forest-press',
  secondary: 'bg-paper text-charcoal border border-line active:bg-bone',
  ghost: 'bg-transparent text-steel active:text-charcoal',
  destructive: 'bg-flag text-paper active:brightness-95',
}

export function Button({
  variant = 'primary',
  fullWidth = true,
  leftIcon,
  rightIcon,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(base, variants[variant], fullWidth && 'w-full', className)}
      {...props}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  )
}
