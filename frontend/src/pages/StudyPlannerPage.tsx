import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertCircle, CalendarDays, CheckCircle2, Clock3, Pause, Play, Square } from 'lucide-react'
import { Link, useOutletContext } from 'react-router-dom'
import { Badge, Button, Card, ErrorNotice, LoadingState } from '../components/ui'
import type { WorkspaceSearch } from '../components/layout'
import { assignmentsApi, getErrorMessage } from '../lib/api'
import { daysUntil, formatDate, localDateString } from '../lib/format'
import type { Assignment, AssignmentStatus } from '../lib/types'

const priorityWeight = { high: 0, medium: 1, low: 2 }
const FOCUS_SESSION_KEY = 'campushub-focus-session'
const FOCUS_DURATION_SECONDS = 25 * 60

interface FocusSession {
  assignmentId: number
  assignmentTitle: string
  status: 'running' | 'paused'
  remainingSeconds: number
  endsAt: number | null
}

function isFocusSession(value: unknown): value is FocusSession {
  if (value === null || typeof value !== 'object') return false
  if (!('assignmentId' in value) || typeof value.assignmentId !== 'number') return false
  if (!('assignmentTitle' in value) || typeof value.assignmentTitle !== 'string') return false
  if (!('status' in value) || (value.status !== 'running' && value.status !== 'paused')) return false
  if (!('remainingSeconds' in value) || typeof value.remainingSeconds !== 'number'
    || value.remainingSeconds <= 0 || value.remainingSeconds > FOCUS_DURATION_SECONDS) return false
  if (!('endsAt' in value)) return false
  return value.status === 'running'
    ? typeof value.endsAt === 'number'
    : value.endsAt === null
}

function parseFocusSession(value: string | null): FocusSession | null {
  if (!value) return null
  try {
    const parsed: unknown = JSON.parse(value)
    return isFocusSession(parsed) ? parsed : null
  } catch {
    return null
  }
}

function loadFocusSession(): FocusSession | null {
  return parseFocusSession(window.localStorage.getItem(FOCUS_SESSION_KEY))
}

function formatFocusTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, '0')
  const remainder = (seconds % 60).toString().padStart(2, '0')
  return `${minutes}:${remainder}`
}

function currentTime(): number {
  return Date.now()
}

function priorityBadge(priority: Assignment['priority']) {
  return priority === 'high' ? 'error' : priority === 'medium' ? 'warning' : 'neutral'
}

function statusName(status: AssignmentStatus) {
  return status === 'in_progress' ? 'In Progress' : status[0].toUpperCase() + status.slice(1)
}

export function StudyPlannerPage() {
  const { search } = useOutletContext<WorkspaceSearch>()
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [completionNotice, setCompletionNotice] = useState('')
  const [focusSession, setFocusSession] = useState<FocusSession | null>(loadFocusSession)
  const [clock, setClock] = useState(() => Date.now())
  const [isStartingSession, setIsStartingSession] = useState(false)
  const startingSession = useRef(false)

  const remainingSeconds = focusSession
    ? focusSession.status === 'paused'
      ? focusSession.remainingSeconds
      : Math.max(0, Math.ceil(((focusSession.endsAt ?? clock) - clock) / 1000))
    : null

  useEffect(() => {
    let active = true
    assignmentsApi.list(search ? { search } : undefined)
      .then((items) => {
        if (active) {
          setError('')
          setAssignments(items)
        }
      })
      .catch((reason: unknown) => { if (active) setError(getErrorMessage(reason)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [search, refreshKey])

  useEffect(() => {
    if (!completionNotice) return
    const timer = window.setTimeout(() => setCompletionNotice(''), 4000)
    return () => window.clearTimeout(timer)
  }, [completionNotice])

  useEffect(() => {
    if (!focusSession) {
      window.localStorage.removeItem(FOCUS_SESSION_KEY)
      return
    }
    window.localStorage.setItem(FOCUS_SESSION_KEY, JSON.stringify(focusSession))
  }, [focusSession])

  useEffect(() => {
    const syncFocusSession = (event: StorageEvent) => {
      if (event.key === FOCUS_SESSION_KEY || event.key === null) {
        setFocusSession(parseFocusSession(event.key === null ? null : event.newValue))
      }
    }
    window.addEventListener('storage', syncFocusSession)
    return () => window.removeEventListener('storage', syncFocusSession)
  }, [])

  useEffect(() => {
    if (!focusSession || focusSession.status !== 'running') return
    const timer = window.setInterval(() => {
      const current = currentTime()
      if (focusSession.endsAt !== null && current >= focusSession.endsAt) {
        setCompletionNotice(`Focus session completed: ${focusSession.assignmentTitle}`)
        setFocusSession(null)
      } else {
        setClock(current)
      }
    }, 1000)
    return () => window.clearInterval(timer)
  }, [focusSession])

  const today = localDateString()
  const activeAssignments = useMemo(
    () => assignments
      .filter((assignment) => assignment.status !== 'completed')
      .sort((a, b) => daysUntil(a.due_date, today) - daysUntil(b.due_date, today)
        || priorityWeight[a.priority] - priorityWeight[b.priority]),
    [assignments, today],
  )
  const overdue = activeAssignments.filter((assignment) => daysUntil(assignment.due_date, today) < 0)
  const dueSoon = activeAssignments.filter((assignment) => {
    const days = daysUntil(assignment.due_date, today)
    return days >= 0 && days <= 2
  })
  const dueDateCounts = activeAssignments.reduce<Record<string, number>>((counts, assignment) => {
    counts[assignment.due_date] = (counts[assignment.due_date] ?? 0) + 1
    return counts
  }, {})
  const deadlineCluster = Object.entries(dueDateCounts)
    .filter(([, count]) => count > 1)
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))[0]

  const now = new Date()
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday)
    day.setDate(monday.getDate() + index)
    const isoDate = localDateString(day)
    return {
      label: new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(day),
      date: isoDate,
      count: activeAssignments.filter((assignment) => assignment.due_date === isoDate).length,
    }
  })
  const peakWorkload = Math.max(...weekDays.map((day) => day.count), 1)
  const weekRange = `${formatDate(weekDays[0].date, { month: 'short', day: '2-digit' })} – ${formatDate(weekDays[6].date, { month: 'short', day: '2-digit' })}`

  const startWorking = async (assignment: Assignment) => {
    if (focusSession || startingSession.current) return
    startingSession.current = true
    setIsStartingSession(true)
    setError('')
    try {
      if (assignment.status === 'pending') {
        const { id, ...payload } = assignment
        await assignmentsApi.update(id, { ...payload, status: 'in_progress' })
        setRefreshKey((key) => key + 1)
      }
      const startedAt = currentTime()
      setClock(startedAt)
      setFocusSession({
        assignmentId: assignment.id,
        assignmentTitle: assignment.title,
        status: 'running',
        remainingSeconds: FOCUS_DURATION_SECONDS,
        endsAt: startedAt + FOCUS_DURATION_SECONDS * 1000,
      })
    } catch (reason) {
      setError(getErrorMessage(reason))
    } finally {
      startingSession.current = false
      setIsStartingSession(false)
    }
  }

  const pauseFocusSession = () => {
    if (!focusSession || remainingSeconds === null) return
    setFocusSession({
      ...focusSession,
      status: 'paused',
      remainingSeconds,
      endsAt: null,
    })
  }

  const resumeFocusSession = () => {
    if (!focusSession || focusSession.status !== 'paused') return
    const resumedAt = currentTime()
    setClock(resumedAt)
    setFocusSession({
      ...focusSession,
      status: 'running',
      endsAt: resumedAt + focusSession.remainingSeconds * 1000,
    })
  }

  const endFocusSession = () => {
    setFocusSession(null)
  }

  if (loading) return <LoadingState label="Loading your study plan…" />

  return (
    <>
      {error && <ErrorNotice message={error} />}
      <div className="flex flex-col gap-5">
        <section aria-labelledby="planner-page-heading" className="flex flex-col gap-gutter-md sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <h2 id="planner-page-heading" className="font-headline text-headline-lg text-light-on-surface">Smart Study Planner</h2>
            <p className="font-body text-body-lg text-light-on-surface-variant">Decide what to tackle first based on deadline urgency, priority, and weekly workload.</p>
          </div>
          <div className="inline-flex shrink-0 items-center gap-2 rounded border border-light-outline-variant bg-light-surface-subtle px-3.5 py-2 text-light-on-surface-variant">
            <CalendarDays className="h-4 w-4 shrink-0 text-brand-blue" strokeWidth={1.75} />
            <span className="font-label text-label-md tabular-nums text-light-on-surface">{formatDate(today, { weekday: 'short', month: 'short', day: '2-digit', year: 'numeric' })}</span>
          </div>
        </section>

        {focusSession && remainingSeconds !== null && (
          <Card aria-labelledby="active-focus-session-heading" className="flex flex-col gap-4 border-light-primary-container bg-light-surface sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-light-primary-container text-brand-blue">
                <Clock3 className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <h3 id="active-focus-session-heading" className="font-headline text-title-lg text-light-on-surface">Focus Session</h3>
                <p className="truncate font-body text-body-md text-light-on-surface-variant">{focusSession.assignmentTitle}</p>
                <p className="font-label text-label-md text-light-on-surface-variant">
                  {focusSession.status === 'paused' ? 'Paused' : 'Stay focused — you’ve got this.'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span role="timer" aria-label={`${Math.floor(remainingSeconds / 60)} minutes ${remainingSeconds % 60} seconds remaining`} className="min-w-24 font-headline text-headline-lg tabular-nums text-light-on-surface">
                {formatFocusTime(remainingSeconds)}
              </span>
              {focusSession.status === 'running' ? (
                <Button variant="secondary" onClick={pauseFocusSession}>
                  <Pause className="h-4 w-4" strokeWidth={2} /> Pause
                </Button>
              ) : (
                <Button onClick={resumeFocusSession}>
                  <Play className="h-4 w-4" strokeWidth={2} /> Resume
                </Button>
              )}
              <Button variant="ghost" onClick={endFocusSession}>
                <Square className="h-4 w-4" strokeWidth={2} /> End Session
              </Button>
            </div>
          </Card>
        )}

        {completionNotice && (
          <div role="status" aria-live="polite" className="flex items-center gap-3 rounded-md border border-light-success-container bg-light-success-container px-4 py-3 text-light-on-success-container">
            <CheckCircle2 className="h-5 w-5 shrink-0" strokeWidth={1.75} />
            <span className="font-label text-label-lg">{completionNotice}</span>
          </div>
        )}

        <section aria-labelledby="todays-focus-heading" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <h3 id="todays-focus-heading" className="font-headline text-title-lg text-light-on-surface">Today&apos;s Focus</h3>
            <Badge variant="info">Top 3 Recommended</Badge>
          </div>
          {activeAssignments.length === 0 ? (
            <Card className="font-body text-body-sm text-light-on-surface-variant">No open assignments. You&apos;re all caught up.</Card>
          ) : (
            <div className="grid grid-cols-1 items-stretch gap-gutter-lg lg:grid-cols-3">
              {activeAssignments.slice(0, 3).map((assignment, index) => {
                const remaining = daysUntil(assignment.due_date, today)
                const dueText = remaining < 0
                  ? `${Math.abs(remaining)} ${Math.abs(remaining) === 1 ? 'day' : 'days'} overdue`
                  : remaining === 0
                    ? 'Due today'
                    : `${remaining} ${remaining === 1 ? 'day' : 'days'} left`
                const reason = remaining < 0
                  ? 'This assignment is overdue and needs your attention.'
                  : remaining <= 2 && assignment.priority === 'high'
                    ? 'High priority and due within the next 48 hours.'
                    : remaining <= 2
                      ? 'The deadline is coming up soon. Make a little time today.'
                      : assignment.priority === 'high'
                        ? 'High priority work. Starting early gives you more room.'
                        : 'A steady start now will make the deadline easier.'
                return (
                  <Card key={assignment.id} className="flex h-full flex-col justify-between gap-4 rounded-lg">
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-label text-label-md tabular-nums text-light-on-surface-variant">{formatDate(assignment.due_date, { month: 'short', day: '2-digit', year: 'numeric' })} • {dueText}</span>
                        <Badge variant={priorityBadge(assignment.priority)}>{assignment.priority[0].toUpperCase() + assignment.priority.slice(1)}</Badge>
                      </div>
                      <div>
                        <h4 className="font-title text-title-sm text-light-on-surface">{assignment.title}</h4>
                        <p className="mt-0.5 font-body text-body-sm text-light-on-surface-variant">{assignment.subject}</p>
                      </div>
                      <p className="rounded border border-light-outline-variant bg-light-surface-subtle p-3 font-body text-body-sm text-light-on-surface-variant">{reason}</p>
                    </div>
                    <Button
                      variant={index === 0 ? 'primary' : 'secondary'}
                      className="w-full"
                      disabled={Boolean(focusSession) || isStartingSession}
                      onClick={() => void startWorking(assignment)}
                    >
                      <Play className="h-4 w-4 shrink-0" strokeWidth={2} />
                      {focusSession?.assignmentId === assignment.id ? 'Session Active' : 'Start Working'}
                    </Button>
                  </Card>
                )
              })}
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
          <Card aria-labelledby="smart-priority-heading" className="flex h-full flex-col gap-4 rounded-lg">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 id="smart-priority-heading" className="font-headline text-title-lg text-light-on-surface">Smart Priority</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">Ranked by due date proximity, priority, and completion status</p>
              </div>
              <Link to="/assignments" className="shrink-0 font-label text-label-lg text-light-primary transition-colors duration-state-change hover:text-light-on-primary-container">View All</Link>
            </div>
            <div className="flex flex-1 flex-col gap-2.5">
              {activeAssignments.slice(0, 5).map((assignment, index) => {
                const days = daysUntil(assignment.due_date, today)
                const urgency = days < 0 || (days <= 2 && assignment.priority === 'high')
                  ? { label: 'Urgent', variant: 'error' as const }
                  : days <= 5
                    ? { label: 'Upcoming', variant: 'warning' as const }
                    : { label: 'On Track', variant: 'success' as const }
                return (
                  <div key={assignment.id} className={`flex items-center justify-between gap-3 rounded-md border border-light-outline-variant p-3 ${index === 0 ? 'bg-light-surface-subtle' : 'bg-light-surface'}`}>
                    <div className="flex min-w-0 items-center gap-3">
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-label text-label-md tabular-nums ${index === 0 ? 'bg-light-primary-container text-light-on-primary-container' : 'bg-light-surface-container text-light-on-surface'}`}>{index + 1}</span>
                      <div className="min-w-0">
                        <h4 className="truncate font-title text-title-sm text-light-on-surface">{assignment.title}</h4>
                        <p className="truncate font-body text-body-sm tabular-nums text-light-on-surface-variant">{assignment.subject} • Due {formatDate(assignment.due_date, { month: 'short', day: '2-digit' })} • {statusName(assignment.status)}</p>
                      </div>
                    </div>
                    <Badge variant={urgency.variant} className="shrink-0">{urgency.label}</Badge>
                  </div>
                )
              })}
              {activeAssignments.length === 0 && <p className="py-4 font-body text-body-sm text-light-on-surface-variant">No assignments to prioritize.</p>}
            </div>
          </Card>

          <Card aria-labelledby="risk-alerts-heading" className="flex h-full flex-col gap-4 rounded-lg">
            <div>
              <h3 id="risk-alerts-heading" className="font-headline text-title-lg text-light-on-surface">Deadline Risk Alerts</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">Immediate schedule risks requiring attention</p>
            </div>
            <div className="flex flex-col gap-3">
              {overdue.length > 0 && (
                <div className="flex items-start gap-3 rounded-md border border-light-outline-variant bg-light-error-container p-4">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-light-on-error-container" strokeWidth={1.75} />
                  <div className="min-w-0">
                    <h4 className="font-title text-title-sm text-light-on-error-container">{overdue.length} Overdue {overdue.length === 1 ? 'Assignment' : 'Assignments'}</h4>
                    <p className="mt-0.5 font-body text-body-sm text-light-on-error-container">{overdue.slice(0, 2).map((item) => item.title).join(', ')}{overdue.length > 2 ? ` and ${overdue.length - 2} more` : ''}.</p>
                  </div>
                </div>
              )}
              {dueSoon.length > 0 && (
                <div className="flex items-start gap-3 rounded-md border border-light-outline-variant bg-light-warning-container p-4">
                  <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-light-on-warning-container" strokeWidth={1.75} />
                  <div className="min-w-0">
                    <h4 className="font-title text-title-sm text-light-on-warning-container">Due Within 48 Hours</h4>
                    <p className="mt-0.5 font-body text-body-sm text-light-on-warning-container">{dueSoon.map((item) => item.title).join(', ')}{dueSoon.length === 1 ? ' is' : ' are'} due soon.</p>
                  </div>
                </div>
              )}
              {deadlineCluster && (
                <div className="flex items-start gap-3 rounded-md border border-light-outline-variant bg-light-primary-container p-4">
                  <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-light-on-primary-container" strokeWidth={1.75} />
                  <div className="min-w-0">
                    <h4 className="font-title text-title-sm text-light-on-primary-container">Same-Day Deadline Cluster</h4>
                    <p className="mt-0.5 font-body text-body-sm text-light-on-primary-container">{deadlineCluster[1]} assignments share the {formatDate(deadlineCluster[0])} deadline.</p>
                  </div>
                </div>
              )}
              {overdue.length === 0 && dueSoon.length === 0 && !deadlineCluster && (
                <p className="py-4 font-body text-body-sm text-light-on-surface-variant">No immediate deadline risks. Keep up the good work.</p>
              )}
            </div>
          </Card>
        </div>

        <Card aria-labelledby="weekly-workload-heading" className="flex flex-col gap-4 rounded-lg">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 id="weekly-workload-heading" className="font-headline text-title-lg text-light-on-surface">Weekly Workload</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {weekDays.some((day) => day.count >= 3)
                  ? `${weekDays.find((day) => day.count >= 3)?.label} has the heaviest workload — start early to balance your week.`
                  : 'Your upcoming deadlines are spread across the week.'}
              </p>
            </div>
            <span className="shrink-0 font-label text-label-md tabular-nums text-light-on-surface-variant">{weekRange}</span>
          </div>
          <div className="grid grid-cols-7 items-end gap-3 pt-1">
            {weekDays.map((day) => {
              const overloaded = day.count >= 3
              const height = day.count ? Math.max(20, (day.count / peakWorkload) * 56) : 0
              return (
                <div key={day.date} className="flex flex-col items-center gap-1.5">
                  <span className={`font-label text-label-md tabular-nums ${overloaded ? 'text-light-on-error-container' : 'text-light-on-surface-variant'}`}>{day.count}</span>
                  <div className={`flex h-16 w-full items-end rounded-sm p-1 ${overloaded ? 'bg-light-error-container' : 'bg-light-surface-subtle'}`}>
                    {day.count > 0 && <div className={`w-full rounded-sm ${overloaded ? 'bg-light-error' : 'bg-brand-blue'}`} style={{ height: `${height}px` }} />}
                  </div>
                  <span className={`font-label text-label-md ${overloaded ? 'text-light-on-error-container' : 'text-light-on-surface-variant'}`}>{day.label}</span>
                </div>
              )
            })}
          </div>
        </Card>
      </div>
    </>
  )
}
