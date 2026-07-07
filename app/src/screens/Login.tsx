import { useNavigate } from 'react-router-dom'
import { Hammer } from 'lucide-react'
import { Button } from '../components/Button'
import { TextInput } from '../components/AppInput'

// Screen 01 / W8 — Master Spec §4.1. Magic link + Google (no password v1).
export default function Login() {
  const nav = useNavigate()
  return (
    <div className="flex min-h-screen flex-col bg-bone px-6">
      <div className="flex flex-1 flex-col justify-center">
        {/* Brand lockup */}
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

        <div className="mt-6 space-y-3">
          <TextInput label="Email" type="email" inputMode="email" placeholder="you@yourcompany.com" showMic={false} />
          <Button variant="primary" onClick={() => nav('/onboarding')}>
            Send sign-in link
          </Button>
          <Button variant="secondary" onClick={() => nav('/home')}>
            Continue with Google
          </Button>
        </div>
      </div>

      <p className="pb-8 pt-4 text-center text-caption text-steel">
        By continuing you agree to our Terms and Privacy Policy.
      </p>
    </div>
  )
}
