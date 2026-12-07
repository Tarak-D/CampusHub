import { useEffect, useState } from 'react'
import { BookOpen, CalendarDays, CheckCircle2, ClipboardList, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, Card, ErrorNotice, LoadingState } from '../components/ui'
import { dashboardApi, getErrorMessage } from '../lib/api'
import { formatDate } from '../lib/format'
import type { DashboardStats } from '../lib/types'

const circumference = 2 * Math.PI * 64

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    dashboardApi.get()
      .then(setStats)
      .catch((reason: unknown) => setError(getErrorMessage(reason)))
  }, [])

  const todayLabel = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }).format(new Date())

  if (!stats && !error) return <LoadingState label="Loading your dashboard…" />

  const metrics = stats
    ? [
        { label: 'Pending Assignments', value: stats.pending_assignments, note: 'Requires attention', icon: ClipboardList, tone: 'bg-light-primary-container text-brand-blue' },
        { label: 'Completed', value: stats.completed_assignments, note: 'Successfully completed', icon: CheckCircle2, tone: 'bg-light-success-container text-light-on-success-container' },
        { label: 'Due This Week', value: stats.due_this_week, note: 'Upcoming deadlines', icon: CalendarDays, tone: 'bg-light-warning-container text-light-on-warning-container' },
        { label: 'Study Resources', value: stats.total_resources, note: 'Available materials', icon: BookOpen, tone: 'bg-light-primary-container text-brand-blue' },
      ]
    : []

  return (
    <>
      {error && <ErrorNotice message={error} />}
      {!stats ? null : (
        <div className="flex flex-col gap-5">
          <section aria-labelledby="welcome-heading" className="flex flex-col gap-gutter-md md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-1">
              <h2 id="welcome-heading" className="font-headline text-headline-lg text-light-on-surface">Good morning, Alex!</h2>
              <p className="font-body text-body-lg text-light-on-surface-variant">Here&apos;s what&apos;s happening with your studies today.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface-subtle px-3.5 py-2 text-light-on-surface-variant">
                <CalendarDays className="h-4 w-4 shrink-0 text-brand-blue" strokeWidth={1.75} />
                <span className="tabular-nums font-label text-label-md text-light-on-surface">{todayLabel}</span>
              </div>
              <Link to="/resources?create=1" className="inline-flex items-center justify-center gap-gutter-sm rounded border border-light-outline-variant bg-light-surface px-4 py-2.5 font-label text-label-lg text-light-on-surface shadow-sm transition-colors duration-state-change hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2">
                <BookOpen className="h-4 w-4 shrink-0 text-brand-blue" strokeWidth={1.75} /> Add Study Resource
              </Link>
              <Link to="/assignments?create=1" className="inline-flex items-center justify-center gap-gutter-sm rounded bg-light-primary px-4 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm transition-colors duration-state-change hover:bg-light-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2">
                <Plus className="h-4 w-4 shrink-0" strokeWidth={2} /> Add Assignment
              </Link>
            </div>
          </section>

          <section aria-label="Study Overview Statistics" className="grid grid-cols-1 items-stretch gap-gutter-lg sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map(({ label, value, note, icon: Icon, tone }) => (
              <article key={label} className="flex h-full flex-col justify-between gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface p-5 shadow-sm">
                <header className="flex items-start justify-between gap-gutter-sm">
                  <div>
                    <p className="font-label text-label-md text-light-on-surface-variant">{label}</p>
                    <h3 className="mt-1 font-headline text-headline-lg tabular-nums text-light-on-surface">{value}</h3>
                  </div>
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded ${tone}`}>
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                </header>
                <p className="font-body text-body-sm text-light-on-surface-variant">{note}</p>
              </article>
            ))}
          </section>

          <Card aria-labelledby="assignment-progress-heading" className="rounded-lg">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 id="assignment-progress-heading" className="font-headline text-title-lg text-light-on-surface">Assignment Progress</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Status distribution across your {stats.total_assignments} tracked assignments
                </p>
              </div>
              <Link to="/assignments" className="shrink-0 font-label text-label-lg text-light-primary transition-colors duration-state-change hover:text-light-on-primary-container">View Assignments</Link>
            </div>
            <div className="flex flex-col items-center gap-6 md:flex-row">
              <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
                <svg className="h-40 w-40 -rotate-90" viewBox="0 0 160 160" role="img" aria-label={`Assignment progress chart: ${stats.completed_assignments} Completed, ${stats.in_progress_assignments} In Progress, ${stats.pending_assignments} Pending`}>
                  <circle cx="80" cy="80" r="64" fill="none" stroke="#F1F5F9" strokeWidth="15" />
                  {[
                    { count: stats.completed_assignments, color: '#16A34A' },
                    { count: stats.in_progress_assignments, color: '#3B82F6' },
                    { count: stats.pending_assignments, color: '#D97706' },
                  ].map((segment, index, segments) => {
                    const offset = segments.slice(0, index).reduce((sum, item) => sum + item.count, 0)
                    const length = stats.total_assignments > 0 ? (segment.count / stats.total_assignments) * circumference : 0
                    return (
                      <circle
                        key={segment.color}
                        cx="80"
                        cy="80"
                        r="64"
                        fill="none"
                        stroke={segment.color}
                        strokeWidth="15"
                        strokeDasharray={`${length} ${circumference}`}
                        strokeDashoffset={-(offset / Math.max(stats.total_assignments, 1)) * circumference}
                      />
                    )
                  })}
                </svg>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
                  <span className="font-headline text-headline-md leading-none tabular-nums text-light-on-surface">{stats.total_assignments}</span>
                  <span className="mt-1 max-w-[84px] font-label text-label-sm leading-tight text-light-on-surface-variant">Total Assignments</span>
                </div>
              </div>
              <div className="grid w-full flex-1 grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  { label: 'Completed', count: stats.completed_assignments, color: 'bg-light-success', text: 'text-light-on-success-container', fill: 'bg-light-success-container' },
                  { label: 'In Progress', count: stats.in_progress_assignments, color: 'bg-brand-blue', text: 'text-light-on-primary-container', fill: 'bg-light-primary-container' },
                  { label: 'Pending', count: stats.pending_assignments, color: 'bg-light-warning', text: 'text-light-on-warning-container', fill: 'bg-light-warning-container' },
                ].map(({ label, count, color, text, fill }) => (
                  <div key={label} className="flex flex-col gap-1.5 rounded-md border border-light-outline-variant bg-light-surface-subtle p-4">
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${color}`} aria-hidden="true" />
                      <span className="font-label text-label-md text-light-on-surface-variant">{label}</span>
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-headline text-headline-sm tabular-nums text-light-on-surface">{count}</span>
                      <span className={`rounded-full px-2 py-0.5 font-label text-label-md tabular-nums ${text} ${fill}`}>
                        {stats.total_assignments ? Math.round((count / stats.total_assignments) * 100) : 0}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
            <Card aria-labelledby="deadlines-heading" className="flex h-full w-full flex-col gap-4 rounded-lg">
              <header className="flex items-center justify-between gap-gutter-md">
                <h3 id="deadlines-heading" className="font-headline text-title-lg text-light-on-surface">Upcoming Deadlines</h3>
                <Link to="/assignments" className="font-label text-label-lg text-light-primary transition-colors duration-state-change hover:text-light-on-primary-container">View All</Link>
              </header>
              {stats.upcoming_deadlines.length === 0 ? (
                <p className="py-4 font-body text-body-sm text-light-on-surface-variant">No upcoming deadlines.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {stats.upcoming_deadlines.slice(0, 4).map((assignment) => (
                    <Link key={assignment.id} to="/assignments" className="group flex flex-col gap-2 rounded-md border border-light-outline-variant bg-light-surface p-4 transition-colors duration-state-change hover:border-light-outline hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue">
                      <h4 className="font-title text-title-sm text-light-on-surface transition-colors duration-state-change group-hover:text-light-primary">{assignment.title}</h4>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-light-on-surface-variant">
                          <span className="font-body text-body-sm">{assignment.subject}</span>
                          <span aria-hidden="true" className="font-body text-body-sm">•</span>
                          <span className="font-label text-label-md tabular-nums">Due {formatDate(assignment.due_date)}</span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <Badge variant={assignment.priority === 'high' ? 'error' : assignment.priority === 'medium' ? 'warning' : 'neutral'}>
                            {assignment.priority[0].toUpperCase() + assignment.priority.slice(1)}
                          </Badge>
                          <Badge variant={assignment.status === 'completed' ? 'success' : assignment.status === 'in_progress' ? 'info' : 'neutral'}>
                            {assignment.status === 'in_progress' ? 'In Progress' : assignment.status[0].toUpperCase() + assignment.status.slice(1)}
                          </Badge>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </Card>

            <Card aria-labelledby="resources-heading" className="flex h-full w-full flex-col gap-4 rounded-lg">
              <header className="flex items-center justify-between gap-gutter-md">
                <h3 id="resources-heading" className="font-headline text-title-lg text-light-on-surface">Recent Resources</h3>
                <Link to="/resources" className="font-label text-label-lg text-light-primary transition-colors duration-state-change hover:text-light-on-primary-container">View All</Link>
              </header>
              {stats.recent_resources.length === 0 ? (
                <p className="py-4 font-body text-body-sm text-light-on-surface-variant">No saved study resources yet.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {stats.recent_resources.map((resource) => (
                    <a key={resource.id} href={resource.url} target="_blank" rel="noreferrer" className="group flex items-center justify-between gap-3 rounded-md border border-light-outline-variant bg-light-surface p-4 transition-colors duration-state-change hover:border-light-outline hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-light-primary-container text-brand-blue">
                          <BookOpen className="h-5 w-5" strokeWidth={1.75} />
                        </div>
                        <div className="min-w-0">
                          <h4 className="truncate font-title text-title-md text-light-on-surface transition-colors duration-state-change group-hover:text-light-primary">{resource.title}</h4>
                          <p className="font-body text-body-sm text-light-on-surface-variant">{resource.subject}</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <Badge>{resource.resource_type}</Badge>
                        <span className="font-label text-label-md tabular-nums text-light-on-surface-variant">{formatDate(resource.created_at)}</span>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}
    </>
  )
}
