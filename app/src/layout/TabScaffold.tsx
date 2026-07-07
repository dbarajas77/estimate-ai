import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { TabBar } from '../components/TabBar'
import type { TabKey } from '../components/TabBar'

const ROUTE: Record<TabKey, string> = {
  home: '/home',
  history: '/history',
  settings: '/settings',
}

// Wraps tab-level screens (Home / History / Settings/*) with the sticky TabBar.
// Tab bar visibility is enforced by only using this scaffold on those routes
// (Blueprint §3: hidden on capture/generating/doc/ask/upgrade/onboarding/login).
export function TabScaffold({ active, children }: { active: TabKey; children: ReactNode }) {
  const nav = useNavigate()
  const loc = useLocation()
  return (
    <div className="flex min-h-screen flex-col bg-bone">
      <div className="flex-1 pb-2">{children}</div>
      <div className="sticky bottom-0 z-10">
        <TabBar
          active={active}
          onChange={(k) => {
            if (loc.pathname !== ROUTE[k]) nav(ROUTE[k])
          }}
        />
      </div>
    </div>
  )
}
