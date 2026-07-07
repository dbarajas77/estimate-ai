import { Navigate, Route, Routes } from 'react-router-dom'
import ComponentsPlayground from './dev/ComponentsPlayground'

// Phase 1 scope: the ONLY route is /dev/components. No screens, no app routes yet.
export default function App() {
  return (
    <Routes>
      <Route path="/dev/components" element={<ComponentsPlayground />} />
      <Route path="*" element={<Navigate to="/dev/components" replace />} />
    </Routes>
  )
}
