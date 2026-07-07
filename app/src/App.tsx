import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { AuthGuard, GuestGuard } from './components/AuthGuard'
import ComponentsPlayground from './dev/ComponentsPlayground'
import Login from './screens/Login'
import Onboarding from './screens/Onboarding'
import Home from './screens/Home'
import Capture from './screens/Capture'
import Generating from './screens/Generating'
import Document from './screens/Document'
import History from './screens/History'
import AskAI from './screens/AskAI'
import Upgrade from './screens/Upgrade'
import SharedDoc from './screens/SharedDoc'
import Settings from './screens/settings/Settings'
import CompanyProfile from './screens/settings/CompanyProfile'
import Pricing from './screens/settings/Pricing'
import DocumentSettings from './screens/settings/DocumentSettings'
import Subscription from './screens/settings/Subscription'
import Account from './screens/settings/Account'
import Help from './screens/settings/Help'

function AppFrame() {
  return (
    <div className="relative mx-auto min-h-screen w-full max-w-[430px] overflow-x-hidden bg-bone">
      <Outlet />
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppFrame />}>
        <Route path="/share/:token" element={<SharedDoc />} />

        <Route element={<GuestGuard />}>
          <Route path="/login" element={<Login />} />
        </Route>

        <Route element={<AuthGuard />}>
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/home" element={<Home />} />
          <Route path="/capture/:module" element={<Capture />} />
          <Route path="/generating" element={<Generating />} />
          <Route path="/doc/:id" element={<Document />} />
          <Route path="/history" element={<History />} />
          <Route path="/ask" element={<AskAI />} />
          <Route path="/upgrade" element={<Upgrade />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/settings/company" element={<CompanyProfile />} />
          <Route path="/settings/pricing" element={<Pricing />} />
          <Route path="/settings/documents" element={<DocumentSettings />} />
          <Route path="/settings/subscription" element={<Subscription />} />
          <Route path="/settings/account" element={<Account />} />
          <Route path="/settings/help" element={<Help />} />
          <Route path="/dev/components" element={<ComponentsPlayground />} />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Route>
    </Routes>
  )
}
