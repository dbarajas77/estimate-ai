import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react'
import { useId } from 'react'
import { Mic } from 'lucide-react'
import { cn } from '../lib/cn'

// Master Spec §3.4 — 56px min height, paper bg, 1px line, 2px brass focus ring,
// all-caps steel label above, brass mic-dictate icon on every text input.
// (Mic is presentation-only in Phase 1; Web Speech wiring lands in Phase 4.)

interface FieldShellProps {
  label?: string
  error?: string
  htmlFor?: string
  children: ReactNode
}

function FieldShell({ label, error, htmlFor, children }: FieldShellProps) {
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={htmlFor}
          className="label-caps mb-1.5 block text-caption font-semibold text-steel"
        >
          {label}
        </label>
      )}
      {children}
      {error && <p className="mt-1.5 text-caption text-flag">{error}</p>}
    </div>
  )
}

function MicSlot({ className }: { className?: string }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label="Dictate into this field"
      className={cn('grid h-8 w-8 place-items-center rounded-full text-brass', className)}
    >
      <Mic size={18} strokeWidth={1.75} />
    </button>
  )
}

function fieldBox(error?: string) {
  return cn(
    'flex w-full items-center gap-2 rounded-input border bg-paper px-3.5',
    'min-h-touch focus-within:ring-2 focus-within:ring-brass focus-within:border-brass',
    error ? 'border-flag bg-flag-tint' : 'border-line',
  )
}

/* ---------------- Text ---------------- */
interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  showMic?: boolean
}
export function TextInput({ label, error, showMic = true, id, className, ...props }: TextInputProps) {
  const gen = useId()
  const inputId = id ?? gen
  return (
    <FieldShell label={label} error={error} htmlFor={inputId}>
      <div className={fieldBox(error)}>
        <input
          id={inputId}
          className={cn(
            'peer h-full w-full bg-transparent py-3 text-body-lg text-charcoal outline-none',
            'placeholder:text-steel',
            className,
          )}
          {...props}
        />
        {showMic && <MicSlot />}
      </div>
    </FieldShell>
  )
}

/* ---------------- Textarea ---------------- */
interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  showMic?: boolean
}
export function TextArea({ label, error, showMic = true, id, className, ...props }: TextAreaProps) {
  const gen = useId()
  const inputId = id ?? gen
  return (
    <FieldShell label={label} error={error} htmlFor={inputId}>
      <div
        className={cn(
          'relative rounded-input border bg-paper px-3.5 py-3',
          'focus-within:ring-2 focus-within:ring-brass focus-within:border-brass',
          error ? 'border-flag bg-flag-tint' : 'border-line',
        )}
      >
        <textarea
          id={inputId}
          rows={4}
          className={cn(
            'w-full resize-none bg-transparent pr-8 text-body-lg text-charcoal outline-none placeholder:text-steel',
            className,
          )}
          {...props}
        />
        {showMic && <MicSlot className="absolute right-2 top-2" />}
      </div>
    </FieldShell>
  )
}

/* ---------------- Currency (mono, right-aligned) ---------------- */
interface CurrencyInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  error?: string
}
export function CurrencyInput({ label, error, id, className, ...props }: CurrencyInputProps) {
  const gen = useId()
  const inputId = id ?? gen
  return (
    <FieldShell label={label} error={error} htmlFor={inputId}>
      <div className={fieldBox(error)}>
        <span className="font-mono text-body-lg text-steel">$</span>
        <input
          id={inputId}
          inputMode="decimal"
          data-mono
          className={cn(
            'h-full w-full bg-transparent py-3 text-right font-mono text-body-lg text-charcoal outline-none placeholder:text-steel',
            className,
          )}
          {...props}
        />
      </div>
    </FieldShell>
  )
}

/* ---------------- Phone ---------------- */
interface PhoneInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  error?: string
  showMic?: boolean
}
export function PhoneInput({ label, error, showMic = true, id, className, ...props }: PhoneInputProps) {
  const gen = useId()
  const inputId = id ?? gen
  return (
    <FieldShell label={label} error={error} htmlFor={inputId}>
      <div className={fieldBox(error)}>
        <input
          id={inputId}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          className={cn(
            'h-full w-full bg-transparent py-3 text-body-lg text-charcoal outline-none placeholder:text-steel',
            className,
          )}
          {...props}
        />
        {showMic && <MicSlot />}
      </div>
    </FieldShell>
  )
}
