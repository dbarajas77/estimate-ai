import { useEffect, useState } from 'react'
import { PhoneInput, TextInput } from '../../components/AppInput'
import { Button } from '../../components/Button'
import { SettingsChild } from './SettingsChild'
import { useProfile, useUpdateProfile } from '../../hooks/useProfile'

export default function CompanyProfile() {
  const { data: profile, isLoading } = useProfile()
  const update = useUpdateProfile()
  const [companyName, setCompanyName] = useState('')
  const [trade, setTrade] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [serviceArea, setServiceArea] = useState('')
  const [licenseNumber, setLicenseNumber] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!profile) return
    setCompanyName(profile.company_name)
    setTrade(profile.trade ?? '')
    setPhone(profile.phone ?? '')
    setEmail(profile.email ?? '')
    setServiceArea(profile.service_area ?? '')
    setLicenseNumber(profile.license_number ?? '')
  }, [profile])

  const save = async () => {
    setSaved(false)
    await update.mutateAsync({
      company_name: companyName.trim() || profile?.company_name,
      trade: trade || null,
      phone: phone || null,
      email: email || null,
      service_area: serviceArea || null,
      license_number: licenseNumber || null,
    })
    setSaved(true)
  }

  if (isLoading) {
    return (
      <SettingsChild title="Company profile">
        <p className="text-body text-steel">Loading…</p>
      </SettingsChild>
    )
  }

  return (
    <SettingsChild title="Company profile">
      <div className="space-y-4">
        <TextInput label="Company name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
        <TextInput label="Trade" value={trade} onChange={(e) => setTrade(e.target.value)} showMic={false} />
        <PhoneInput label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <TextInput label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextInput label="Service area" value={serviceArea} onChange={(e) => setServiceArea(e.target.value)} />
        <TextInput label="License number" value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} showMic={false} />
        {update.error && <p className="text-caption text-flag">{update.error.message}</p>}
        {saved && <p className="text-caption text-approve">Saved.</p>}
        <Button variant="primary" onClick={save} disabled={update.isPending}>
          {update.isPending ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </SettingsChild>
  )
}
