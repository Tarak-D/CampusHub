import { useState } from 'react'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AppShell } from './components/layout'
import { Button } from './components/ui'
import { AssignmentsPage } from './pages/AssignmentsPage'
import { DashboardPage } from './pages/DashboardPage'
import { ResourcesPage } from './pages/ResourcesPage'
import { StudyPlannerPage } from './pages/StudyPlannerPage'

const SESSION_KEY = 'campushub-demo-session'

function LoginPage({ onLogin }: { onLogin: () => void }) {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-sidebar-bg px-4 py-4 text-light-on-surface lg:h-screen lg:min-h-[640px] lg:overflow-hidden">
      <section aria-labelledby="login-heading" className="w-full max-w-md overflow-hidden rounded-lg border border-light-outline-variant bg-light-surface shadow-sm">
        <div className="h-32 w-full overflow-hidden border-b border-light-outline-variant bg-light-surface-subtle sm:h-36">
          <img
            src="/login-study-desk.png"
            alt="Academic study desk illustration with books and laptop"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-col gap-4 p-5 sm:p-6">
          <div className="flex items-center justify-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-brand-blue text-light-on-primary shadow-sm">
              <GraduationMark />
            </span>
            <span className="font-headline text-title-lg tracking-tight text-light-on-surface">CampusHub</span>
          </div>
          <div className="flex flex-col gap-1 text-center">
            <h1 id="login-heading" className="font-headline text-headline-md text-light-on-surface">
              Welcome to CampusHub
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">Your Smart Campus Companion.</p>
          </div>
          <div className="flex flex-col gap-2.5 pt-1">
            <Button className="w-full" onClick={onLogin}>
              <span>Continue as Demo Student</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2} />
            </Button>
            <div className="flex items-center justify-center gap-1.5 text-light-on-surface-variant">
              <ShieldCheck className="h-4 w-4 shrink-0 text-brand-blue" strokeWidth={1.75} />
              <p className="font-body text-body-sm">Demo access — no password required.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

function ProtectedRoute({ authenticated, onLogout }: { authenticated: boolean; onLogout: () => void }) {
  if (!authenticated) return <Navigate to="/login" replace />
  return <AppShell onLogout={onLogout} />
}

function App() {
  const [authenticated, setAuthenticated] = useState(() => localStorage.getItem(SESSION_KEY) === 'true')
  const navigate = useNavigate()
  const location = useLocation()

  const login = () => {
    localStorage.setItem(SESSION_KEY, 'true')
    setAuthenticated(true)
    const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname
    navigate(from || '/dashboard', { replace: true })
  }
  const logout = () => {
    localStorage.removeItem(SESSION_KEY)
    setAuthenticated(false)
    navigate('/login', { replace: true })
  }

  return (
    <Routes>
      <Route path="/login" element={authenticated ? <Navigate to="/dashboard" replace /> : <LoginPage onLogin={login} />} />
      <Route element={<ProtectedRoute authenticated={authenticated} onLogout={logout} />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/assignments" element={<AssignmentsPage />} />
        <Route path="/planner" element={<StudyPlannerPage />} />
        <Route path="/resources" element={<ResourcesPage />} />
      </Route>
      <Route path="*" element={<Navigate to={authenticated ? '/dashboard' : '/login'} replace />} />
    </Routes>
  )
}

function GraduationMark() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m22 10-10-5L2 10l10 5 10-5Z" />
      <path d="M6 12v5c3 2 9 2 12 0v-5" />
      <path d="M22 10v6" />
    </svg>
  )
}

export default App
