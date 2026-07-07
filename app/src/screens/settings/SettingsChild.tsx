import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { TabScaffold } from '../../layout/TabScaffold'
import { ScreenHeader } from '../../components/ScreenHeader'

// Tab bar stays visible on /settings/* (Blueprint §3). Shared shell for sub-screens.
export function SettingsChild({ title, children }: { title: string; children: ReactNode }) {
  const nav = useNavigate()
  return (
    <TabScaffold active="settings">
      <ScreenHeader title={title} onBack={() => nav('/settings')} />
      <div className="px-4 pb-4">{children}</div>
    </TabScaffold>
  )
}
