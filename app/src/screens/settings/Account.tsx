import { useNavigate } from 'react-router-dom'
import { TextInput } from '../../components/AppInput'
import { Button } from '../../components/Button'
import { SettingsChild } from './SettingsChild'
import { COMPANY_PROFILE } from '../../lib/mock'

export default function Account() {
  const nav = useNavigate()
  return (
    <SettingsChild title="Email & sign-in">
      <div className="space-y-4">
        <TextInput label="Email" type="email" defaultValue={COMPANY_PROFILE.email} showMic={false} />
        <Button variant="secondary" onClick={() => nav('/login')}>Sign out</Button>
        <Button variant="destructive">Delete account</Button>
        <p className="text-caption text-steel">Deleting your account removes all documents and cancels your subscription. This can't be undone.</p>
      </div>
    </SettingsChild>
  )
}
