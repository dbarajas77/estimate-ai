import { useNavigate } from 'react-router-dom'
import { TextInput } from '../../components/AppInput'
import { Button } from '../../components/Button'
import { SettingsChild } from './SettingsChild'
import { useAuth } from '../../lib/auth'

export default function Account() {
  const nav = useNavigate()
  const { user, signOut } = useAuth()

  const handleSignOut = async () => {
    await signOut()
    nav('/login', { replace: true })
  }

  return (
    <SettingsChild title="Email & sign-in">
      <div className="space-y-4">
        <TextInput label="Email" type="email" value={user?.email ?? ''} showMic={false} readOnly />
        <Button variant="secondary" onClick={handleSignOut}>Sign out</Button>
        <Button variant="destructive">Delete account</Button>
        <p className="text-caption text-steel">Deleting your account removes all documents and cancels your subscription. This can&apos;t be undone.</p>
      </div>
    </SettingsChild>
  )
}
