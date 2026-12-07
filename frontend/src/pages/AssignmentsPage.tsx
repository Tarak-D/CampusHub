import { useEffect, useMemo, useState } from 'react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { Edit2, MoreHorizontal, Plus, Trash2 } from 'lucide-react'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import { Badge, Button, EmptyState, ErrorNotice, Input, LoadingState, Modal, NativeSelect, Textarea } from '../components/ui'
import type { WorkspaceSearch } from '../components/layout'
import { assignmentsApi, getErrorMessage } from '../lib/api'
import { formatDate, localDateString } from '../lib/format'
import type { Assignment, AssignmentInput, AssignmentStatus, Priority } from '../lib/types'

type StatusFilter = 'all' | AssignmentStatus

const emptyAssignment = (): AssignmentInput => ({
  title: '',
  subject: '',
  description: '',
  due_date: localDateString(),
  priority: 'medium',
  status: 'pending',
})

const badgeForPriority = (priority: Priority) =>
  priority === 'high' ? 'error' : priority === 'medium' ? 'warning' : 'neutral'

export function AssignmentsPage() {
  const { search, setSearch } = useOutletContext<WorkspaceSearch>()
  const [searchParams] = useSearchParams()
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [activeStatus, setActiveStatus] = useState<StatusFilter>('all')
  const [subject, setSubject] = useState('All')
  const [priority, setPriority] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(() => searchParams.get('create') === '1')
  const [editing, setEditing] = useState<Assignment | null>(null)
  const [form, setForm] = useState<AssignmentInput>(emptyAssignment)
  const [saving, setSaving] = useState(false)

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

  const subjects = useMemo(() => [...new Set(assignments.map((item) => item.subject))].sort(), [assignments])
  const counts = useMemo(() => ({
    all: assignments.length,
    pending: assignments.filter((item) => item.status === 'pending').length,
    in_progress: assignments.filter((item) => item.status === 'in_progress').length,
    completed: assignments.filter((item) => item.status === 'completed').length,
  }), [assignments])
  const visibleAssignments = assignments.filter((assignment) =>
    (activeStatus === 'all' || assignment.status === activeStatus)
    && (subject === 'All' || assignment.subject === subject)
    && (priority === 'All' || assignment.priority === priority),
  )

  const openCreate = () => {
    setEditing(null)
    setForm(emptyAssignment())
    setDialogOpen(true)
  }
  const openEdit = (assignment: Assignment) => {
    setEditing(assignment)
    setForm({
      title: assignment.title,
      subject: assignment.subject,
      description: assignment.description,
      due_date: assignment.due_date,
      priority: assignment.priority,
      status: assignment.status,
    })
    setDialogOpen(true)
  }
  const closeDialog = (open: boolean) => {
    setDialogOpen(open)
    if (!open) setEditing(null)
  }
  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (editing) await assignmentsApi.update(editing.id, form)
      else await assignmentsApi.create(form)
      closeDialog(false)
      setRefreshKey((key) => key + 1)
    } catch (reason) {
      setError(getErrorMessage(reason))
    } finally {
      setSaving(false)
    }
  }
  const remove = async (assignment: Assignment) => {
    if (!window.confirm(`Delete “${assignment.title}”? This cannot be undone.`)) return
    setError('')
    try {
      await assignmentsApi.delete(assignment.id)
      setRefreshKey((key) => key + 1)
    } catch (reason) {
      setError(getErrorMessage(reason))
    }
  }
  const updateStatus = async (assignment: Assignment, nextStatus: AssignmentStatus) => {
    setError('')
    const { id, ...payload } = assignment
    try {
      await assignmentsApi.update(id, { ...payload, status: nextStatus })
      setRefreshKey((key) => key + 1)
    } catch (reason) {
      setError(getErrorMessage(reason))
    }
  }
  const clearFilters = () => {
    setActiveStatus('all')
    setSubject('All')
    setPriority('All')
    setSearch('')
  }

  return (
    <>
      {error && <ErrorNotice message={error} />}
      <div className="flex flex-col gap-5">
        <section aria-labelledby="assignments-heading" className="flex flex-col gap-gutter-md sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <h2 id="assignments-heading" className="font-headline text-headline-lg text-light-on-surface">Manage Assignments</h2>
            <p className="font-body text-body-lg text-light-on-surface-variant">Track coursework deadlines, filter by subject or priority, and update progress.</p>
          </div>
          <Button onClick={openCreate} className="shrink-0"><Plus className="h-4 w-4 shrink-0" strokeWidth={2} /> Add Assignment</Button>
        </section>

        <section aria-label="Assignment Filters" className="flex flex-col gap-gutter-md rounded-lg border border-light-outline-variant bg-light-surface p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Filter by status" className="flex flex-wrap items-center gap-1.5">
            {([
              ['all', 'All', counts.all],
              ['pending', 'Pending', counts.pending],
              ['in_progress', 'In Progress', counts.in_progress],
              ['completed', 'Completed', counts.completed],
            ] as const).map(([value, label, count]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={activeStatus === value}
                onClick={() => setActiveStatus(value)}
                className={`inline-flex items-center gap-2 rounded px-3.5 py-2 font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue ${
                  activeStatus === value
                    ? 'bg-light-primary-container text-light-on-primary-container'
                    : 'text-light-on-surface-variant hover:bg-light-surface-subtle hover:text-light-on-surface'
                }`}
              >
                <span>{label}</span>
                <span className={`rounded-full px-1.5 py-0.5 font-label text-label-md tabular-nums ${
                  activeStatus === value ? 'bg-light-surface text-light-on-primary-container' : 'bg-light-surface-container text-light-on-secondary-container'
                }`}>{count}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="subject-filter" className="font-label text-label-md text-light-on-surface-variant">Subject</label>
              <NativeSelect id="subject-filter" value={subject} onChange={(event) => setSubject(event.target.value)}>
                <option value="All">All Subjects</option>
                {subjects.map((value) => <option key={value} value={value}>{value}</option>)}
              </NativeSelect>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="priority-filter" className="font-label text-label-md text-light-on-surface-variant">Priority</label>
              <NativeSelect id="priority-filter" value={priority} onChange={(event) => setPriority(event.target.value)}>
                <option value="All">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </NativeSelect>
            </div>
          </div>
        </section>

        <section aria-label="Assignments List" className="overflow-hidden rounded-lg border border-light-outline-variant bg-light-surface shadow-sm">
          <div className="hidden items-center gap-gutter-md border-b border-light-outline-variant bg-light-surface-subtle px-6 py-3.5 font-label text-label-md text-light-on-surface-variant md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,1.1fr)_130px_110px_165px]">
            <span>Assignment</span><span>Subject</span><span>Due Date</span><span>Priority</span><span>Status</span>
          </div>
          {!loading && visibleAssignments.length > 0 && (
            <div className="divide-y divide-light-outline-variant">
              {visibleAssignments.map((assignment) => {
                const overdue = assignment.status !== 'completed' && assignment.due_date < localDateString()
                return (
                  <article key={assignment.id} className="grid grid-cols-1 items-start gap-3 px-6 py-4 transition-colors duration-state-change hover:bg-light-surface-subtle md:grid-cols-[minmax(0,2fr)_minmax(0,1.1fr)_130px_110px_165px] md:items-center md:gap-gutter-md">
                    <div className="flex min-w-0 items-start gap-3">
                      <input
                        type="checkbox"
                        checked={assignment.status === 'completed'}
                        aria-label={`Mark ${assignment.title} as completed`}
                        onChange={() => updateStatus(assignment, assignment.status === 'completed' ? 'pending' : 'completed')}
                        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded-sm border-light-outline text-light-primary focus:ring-brand-blue"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className={`font-title text-title-sm ${assignment.status === 'completed' ? 'text-light-on-surface-variant line-through' : 'text-light-on-surface'}`}>{assignment.title}</h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant">{assignment.description}</p>
                      </div>
                      <DropdownMenu.Root>
                        <DropdownMenu.Trigger asChild>
                          <button type="button" aria-label={`Actions for ${assignment.title}`} className="flex h-8 w-8 shrink-0 items-center justify-center rounded text-light-on-surface-variant hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue">
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        </DropdownMenu.Trigger>
                        <DropdownMenu.Portal>
                          <DropdownMenu.Content align="end" sideOffset={4} className="z-50 w-36 rounded-md border border-light-outline-variant bg-light-surface p-1 shadow-md">
                            <DropdownMenu.Item onSelect={() => openEdit(assignment)} className="flex cursor-pointer items-center gap-2 rounded px-2.5 py-2 font-body text-body-sm text-light-on-surface outline-none hover:bg-light-surface-subtle focus:bg-light-surface-subtle">
                              <Edit2 className="h-3.5 w-3.5" /> Edit
                            </DropdownMenu.Item>
                            <DropdownMenu.Item onSelect={() => void remove(assignment)} className="flex cursor-pointer items-center gap-2 rounded px-2.5 py-2 font-body text-body-sm text-light-on-error-container outline-none hover:bg-light-error-container focus:bg-light-error-container">
                              <Trash2 className="h-3.5 w-3.5" /> Delete
                            </DropdownMenu.Item>
                          </DropdownMenu.Content>
                        </DropdownMenu.Portal>
                      </DropdownMenu.Root>
                    </div>
                    <span className="font-body text-body-sm text-light-on-surface-variant">{assignment.subject}</span>
                    <span className={`font-label text-label-md tabular-nums ${overdue ? 'font-semibold text-light-on-error-container' : 'text-light-on-surface'}`}>
                      {formatDate(assignment.due_date)}
                      {overdue && <span className="ml-2 inline-flex"><Badge variant="error">Overdue</Badge></span>}
                    </span>
                    <div><Badge variant={badgeForPriority(assignment.priority)}>{assignment.priority[0].toUpperCase() + assignment.priority.slice(1)}</Badge></div>
                    <NativeSelect
                      aria-label={`Status for ${assignment.title}`}
                      value={assignment.status}
                      onChange={(event) => updateStatus(assignment, event.target.value as AssignmentStatus)}
                      className={`w-full rounded-full border-0 py-1.5 pl-3 pr-8 font-label text-label-md ${
                        assignment.status === 'completed'
                          ? 'bg-light-success-container text-light-on-success-container'
                          : assignment.status === 'in_progress'
                            ? 'bg-light-primary-container text-light-on-primary-container'
                            : 'bg-light-surface-container text-light-on-secondary-container'
                      }`}
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </NativeSelect>
                  </article>
                )
              })}
            </div>
          )}
          {loading && <LoadingState label="Loading assignments…" />}
          {!loading && visibleAssignments.length === 0 && (
            <EmptyState title="No matching assignments" description="Try adjusting your status, subject, or priority filters.">
              <Button variant="secondary" onClick={clearFilters}>Clear filters</Button>
            </EmptyState>
          )}
        </section>
      </div>

      <Modal open={dialogOpen} onOpenChange={closeDialog} title={editing ? 'Edit Assignment' : 'Add Assignment'}>
        <form className="flex flex-col gap-4" onSubmit={save}>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="assignment-title" className="font-label text-label-md text-light-on-surface">Assignment Title</label>
            <Input id="assignment-title" required maxLength={160} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g., Linear Regression Lab" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="assignment-subject" className="font-label text-label-md text-light-on-surface">Subject</label>
              <Input id="assignment-subject" list="assignment-subject-options" required maxLength={80} value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} placeholder="e.g., DBMS" />
              <datalist id="assignment-subject-options">{subjects.map((value) => <option key={value} value={value} />)}</datalist>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="assignment-priority" className="font-label text-label-md text-light-on-surface">Priority</label>
              <NativeSelect id="assignment-priority" className="w-full py-2 font-body text-body-md" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value as Priority })}>
                <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
              </NativeSelect>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="assignment-due-date" className="font-label text-label-md text-light-on-surface">Due Date</label>
              <Input id="assignment-due-date" type="date" required value={form.due_date} onChange={(event) => setForm({ ...form, due_date: event.target.value })} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="assignment-status" className="font-label text-label-md text-light-on-surface">Status</label>
              <NativeSelect id="assignment-status" className="w-full py-2 font-body text-body-md" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as AssignmentStatus })}>
                <option value="pending">Pending</option><option value="in_progress">In Progress</option><option value="completed">Completed</option>
              </NativeSelect>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="assignment-description" className="font-label text-label-md text-light-on-surface">Description</label>
            <Textarea id="assignment-description" rows={3} maxLength={4000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Add assignment details" />
          </div>
          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => closeDialog(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Assignment'}</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
