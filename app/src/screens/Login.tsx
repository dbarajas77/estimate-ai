import { useState } from 'react'
import { Hammer } from 'lucide-react'
import { Button } from '../components/Button'
import { TextInput } from '../components/AppInput'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

const redirectTo = () => `${window.location.origin}/home`

// Screen 01 / W8 — Master Spec §4.1. Magic link + Google (no password v1).
export default function Login() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const sendMagicLink = async () => {
    if (!email.trim()) {
      setError('Enter your email address.')
      return
    }
    setBusy(true)
    setError(null)
    const { error: authError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: redirectTo() },
    })
    setBusy(false)
    if (authError) {
      setError(authError.message)
      return
    }
    setSent(true)
  }

  const signInWithGoogle = async () => {
    setBusy(true)
    setError(null)
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: redirectTo() },
    })
    setBusy(false)
    if (authError) setError(authError.message)
  }

  return (
    <div className="flex min-h-screen flex-col bg-bone px-6">
      <div className="flex flex-1 flex-col justify-center">
        <div className="mb-10 text-center">
          <span className="mx-auto mb-2 grid h-11 w-11 place-items-center rounded-input bg-forest-tint text-brass">
            <Hammer size={24} strokeWidth={1.75} />
          </span>
          <h1 className="font-display text-section font-bold tracking-wide text-forest">AI OFFICE</h1>
          <p className="label-caps text-caption text-steel">Documents done right</p>
        </div>

        <h2 className="font-display text-screen font-bold leading-tight text-charcoal">
          Paperwork in two minutes.
        </h2>
        <p className="mt-2 text-body text-steel">
          Say the job out loud. Get back finished, professional documents.
        </p>

        {!isSupabaseConfigured ? (
          <p className="mt-6 rounded-lg border border-flag bg-flag-tint p-4 text-body text-flag">
            Supabase is not configured. Add <code className="font-mono text-caption">VITE_SUPABASE_URL</code> and{' '}
            <code className="font-mono text-caption">VITE_SUPABASE_ANON_KEY</code> to <code className="font-mono text-caption">app/.env</code>.
          </p>
        ) : sent ? (
          <div className="mt-6 space-y-2 rounded-lg border border-line bg-paper p-4">
            <p className="font-display text-body-lg font-bold text-charcoal">Check your email</p>
            <p className="text-body text-steel">
              We sent a sign-in link to <span className="text-charcoal">{email}</span>. Tap it on this device to continue.
            </p>
            <button type="button" onClick={() => setSent(false)} className="text-body text-brass-press">
              Use a different email
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            <TextInput
              label="Email"
              type="email"
              inputMode="email"
              placeholder="you@yourcompany.com"
              showMic={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
            {error && <p className="text-caption text-flag">{error}</p>}
            <Button variant="primary" onClick={sendMagicLink} disabled={busy}>
              {busy ? 'Sending…' : 'Send sign-in link'}
            </Button>
            <Button variant="secondary" onClick={signInWithGoogle} disabled={busy}>
              Continue with Google
            </Button>
          </div>
        )}
      </div>

      <p className="pb-8 pt-4 text-center text-caption text-steel">
        By continuing you agree to our Terms and Privacy Policy.
      </p>
    </div>
  )
}
