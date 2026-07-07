import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { isSupabaseConfigured } from '../lib/supabase'

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bone">
      <p className="text-body text-steel">Loading…</p>
    </div>
  )
}

/** Requires a Supabase session. Redirects to /onboarding when profile row is missing. */
export function AuthGuard() {
  const { session, profile, loading, profileLoading } = useAuth()
  const { pathname } = useLocation()

  if (!isSupabaseConfigured) {
    return <Outlet />
  }

  if (loading || (session && profileLoading)) return <LoadingScreen />
  if (!session) return <Navigate to="/login" replace state={{ from: pathname }} />

  if (!profile && pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />
  }

  if (profile && pathname === '/onboarding') {
    return <Navigate to="/home" replace />
  }

  return <Outlet />
}

/** Keeps signed-in users off /login. */
export function GuestGuard() {
  const { session, profile, loading, profileLoading } = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from

  if (!isSupabaseConfigured) return <Outlet />
  if (loading || (session && profileLoading)) return <LoadingScreen />
  if (!session) return <Outlet />

  if (!profile) return <Navigate to="/onboarding" replace />
  return <Navigate to={from ?? '/home'} replace />
}
