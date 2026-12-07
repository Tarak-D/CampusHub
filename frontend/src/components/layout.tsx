import { useState } from 'react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Bell, BookOpen, CalendarCheck, ChevronDown, ClipboardList, LayoutDashboard, LogOut, Menu, Search, X } from 'lucide-react'

const navigation = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/assignments', label: 'Assignments', icon: ClipboardList },
  { to: '/planner', label: 'Study Planner', icon: CalendarCheck },
  { to: '/resources', label: 'Study Resources', icon: BookOpen },
]

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/assignments': 'Assignments',
  '/planner': 'Study Planner',
  '/resources': 'Study Resources',
}

export interface WorkspaceSearch {
  search: string
  setSearch: (value: string) => void
}

export function AppShell({ onLogout }: { onLogout: () => void }) {
  const location = useLocation()
  return <AppShellContent key={location.pathname} onLogout={onLogout} />
}

function AppShellContent({ onLogout }: { onLogout: () => void }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')
  const location = useLocation()
  const pageTitle = pageTitles[location.pathname] ?? 'Dashboard'

  return (
    <div className="flex h-screen min-h-[480px] flex-col overflow-hidden bg-light-surface text-light-on-surface lg:pl-64">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-light-on-surface/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        aria-label="Primary Navigation"
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-64 flex-col justify-between overflow-hidden border-r border-light-outline-variant bg-sidebar-bg transition-transform duration-surface-enter ease-surface-enter ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex min-h-0 flex-1 flex-col gap-gutter-lg overflow-y-auto p-6">
          <div className="flex items-center justify-between gap-gutter-sm">
            <NavLink to="/dashboard" className="flex items-center gap-3 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-brand-blue text-light-on-primary shadow-sm">
                <GraduationMark />
              </span>
              <span className="font-headline text-title-lg tracking-tight text-light-on-surface">CampusHub</span>
            </NavLink>
            <button
              type="button"
              aria-label="Close navigation"
              className="inline-flex h-8 w-8 items-center justify-center rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="flex flex-col gap-1.5" aria-label="Main Menu">
            {navigation.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                aria-current={location.pathname === to ? 'page' : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded px-3.5 py-2.5 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue ${
                    isActive
                      ? 'bg-light-primary-container text-light-on-primary-container'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface'
                  }`
                }
              >
                <Icon className={`h-5 w-5 shrink-0 ${location.pathname === to ? 'text-brand-blue' : ''}`} strokeWidth={1.75} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="flex shrink-0 flex-col gap-gutter-sm border-t border-light-outline-variant bg-sidebar-bg p-4">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <ProfileAvatar size="large" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-title text-title-sm text-light-on-surface">Alex Morgan</p>
              <p className="truncate font-body text-body-sm text-light-on-surface-variant">Student</p>
            </div>
          </div>
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded px-3 py-2 text-light-on-surface-variant transition-colors duration-state-change ease-state-change hover:bg-light-surface-container hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
            onClick={onLogout}
          >
            <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="font-label text-label-lg">Logout</span>
          </button>
        </div>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="z-20 shrink-0 border-b border-light-outline-variant bg-light-surface px-6 py-3.5 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open navigation"
                className="inline-flex h-10 w-10 items-center justify-center rounded border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:bg-light-surface-subtle hover:text-light-on-surface lg:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-5 w-5" strokeWidth={1.75} />
              </button>
              <div>
                <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-light-on-surface-variant">
                  <span className="font-label text-label-md">Home</span>
                  <span className="font-label text-label-md" aria-hidden="true">/</span>
                  <span className="font-label text-label-md text-light-on-surface">{pageTitle}</span>
                </nav>
                <h1 className="font-headline text-headline-md text-light-on-surface">{pageTitle}</h1>
              </div>
            </div>
            <div className="flex max-w-xl flex-1 items-center justify-end gap-3">
              <form className="relative hidden w-full max-w-xs sm:block" role="search" onSubmit={(event) => event.preventDefault()}>
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-light-on-surface-variant" strokeWidth={1.75} />
                <input
                  type="search"
                  aria-label="Search anything"
                  placeholder="Search anything..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-subtle py-2 pl-10 pr-4 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant transition-colors duration-state-change focus:border-brand-blue focus:bg-light-surface focus:outline-none focus:ring-2 focus:ring-light-primary-container"
                />
              </form>
              <button
                type="button"
                aria-label="Notifications"
                className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded border border-light-outline-variant bg-light-surface text-light-on-surface-variant transition-colors duration-state-change hover:bg-light-surface-subtle hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
              >
                <Bell className="h-5 w-5" strokeWidth={1.75} />
                <span role="status" aria-label="Unread notifications" className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-brand-blue" />
              </button>
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button
                    type="button"
                    aria-label="Open profile menu"
                    className="flex shrink-0 items-center gap-2.5 rounded border border-light-outline-variant bg-light-surface py-1.5 pl-1.5 pr-2.5 transition-colors duration-state-change hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
                  >
                    <ProfileAvatar size="small" />
                    <span className="hidden font-label text-label-lg text-light-on-surface md:inline">Alex Morgan</span>
                    <ChevronDown className="h-4 w-4 shrink-0 text-light-on-surface-variant" strokeWidth={1.75} />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content align="end" sideOffset={8} className="z-50 w-48 rounded-md border border-light-outline-variant bg-light-surface py-1.5 shadow-md">
                    <div className="border-b border-light-outline-variant px-3.5 py-2">
                      <p className="font-title text-title-sm text-light-on-surface">Alex Morgan</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">Student</p>
                    </div>
                    <DropdownMenu.Item
                      onSelect={onLogout}
                      className="cursor-pointer px-3.5 py-2 font-body text-body-md text-light-on-surface outline-none hover:bg-light-surface-subtle focus:bg-light-surface-subtle"
                    >
                      Logout
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </div>
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto px-6 py-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-5">
            <Outlet context={{ search, setSearch } satisfies WorkspaceSearch} />
          </div>
        </main>
      </div>
    </div>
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

function ProfileAvatar({ size }: { size: 'small' | 'large' }) {
  const sizeClassName = size === 'large' ? 'h-9 w-9 text-xs' : 'h-7 w-7 text-[9px]'

  return (
    <span
      role="img"
      aria-label="Alex Morgan"
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-light-outline-variant bg-light-primary-container font-label font-semibold text-light-on-primary-container ${sizeClassName}`}
    >
      AM
    </span>
  )
}
