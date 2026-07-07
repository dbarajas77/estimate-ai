import { PhoneInput, TextInput } from '../../components/AppInput'
import { Button } from '../../components/Button'
import { SettingsChild } from './SettingsChild'
import { COMPANY_PROFILE } from '../../lib/mock'

export default function CompanyProfile() {
  const p = COMPANY_PROFILE
  return (
    <SettingsChild title="Company profile">
      <div className="space-y-4">
        <TextInput label="Company name" defaultValue={p.name} />
        <TextInput label="Trade" defaultValue={p.trade} showMic={false} />
        <PhoneInput label="Phone" defaultValue={p.phone} />
        <TextInput label="Email" type="email" defaultValue={p.email} />
        <TextInput label="Service area" defaultValue={p.serviceArea} />
        <TextInput label="License number" defaultValue="FC-104827" showMic={false} />
        <Button variant="primary">Save changes</Button>
      </div>
    </SettingsChild>
  )
}
