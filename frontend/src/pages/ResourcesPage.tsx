import { useEffect, useMemo, useState } from 'react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { Edit2, ExternalLink, FileText, MoreHorizontal, Plus, Presentation, Trash2 } from 'lucide-react'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import type { WorkspaceSearch } from '../components/layout'
import { Badge, Button, EmptyState, ErrorNotice, Input, LoadingState, Modal, NativeSelect, Textarea } from '../components/ui'
import { getErrorMessage, resourcesApi } from '../lib/api'
import { formatResourceDate } from '../lib/format'
import type { ResourceInput, ResourceType, StudyResource } from '../lib/types'

type TypeFilter = 'All' | ResourceType

const emptyResource = (): ResourceInput => ({
  title: '',
  subject: '',
  description: '',
  url: '',
  resource_type: 'PDF',
})

const resourceIcon = (type: ResourceType) => type === 'Slides' ? Presentation : FileText
const typeBadge = (type: ResourceType) => type === 'PDF' ? 'info' : type === 'Slides' ? 'warning' : 'neutral'

export function ResourcesPage() {
  const { search } = useOutletContext<WorkspaceSearch>()
  const [searchParams] = useSearchParams()
  const [resources, setResources] = useState<StudyResource[]>([])
  const [activeType, setActiveType] = useState<TypeFilter>('All')
  const [subject, setSubject] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(() => searchParams.get('create') === '1')
  const [editing, setEditing] = useState<StudyResource | null>(null)
  const [form, setForm] = useState<ResourceInput>(emptyResource)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    resourcesApi.list(search ? { search } : undefined)
      .then((items) => {
        if (active) {
          setError('')
          setResources(items)
        }
      })
      .catch((reason: unknown) => { if (active) setError(getErrorMessage(reason)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [search, refreshKey])

  const subjects = useMemo(() => [...new Set(resources.map((item) => item.subject))].sort(), [resources])
  const subjectItems = resources.filter((item) => subject === 'All' || item.subject === subject)
  const typeCounts: Record<TypeFilter, number> = {
    All: subjectItems.length,
    PDF: subjectItems.filter((item) => item.resource_type === 'PDF').length,
    Document: subjectItems.filter((item) => item.resource_type === 'Document').length,
    Slides: subjectItems.filter((item) => item.resource_type === 'Slides').length,
  }
  const visibleResources = subjectItems.filter((item) => activeType === 'All' || item.resource_type === activeType)

  const openCreate = () => {
    setEditing(null)
    setForm(emptyResource())
    setDialogOpen(true)
  }
  const openEdit = (resource: StudyResource) => {
    setEditing(resource)
    setForm({
      title: resource.title,
      subject: resource.subject,
      description: resource.description,
      url: resource.url,
      resource_type: resource.resource_type,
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
      if (editing) await resourcesApi.update(editing.id, form)
      else await resourcesApi.create(form)
      closeDialog(false)
      setRefreshKey((key) => key + 1)
    } catch (reason) {
      setError(getErrorMessage(reason))
    } finally {
      setSaving(false)
    }
  }
  const remove = async (resource: StudyResource) => {
    if (!window.confirm(`Delete “${resource.title}”? This cannot be undone.`)) return
    setError('')
    try {
      await resourcesApi.delete(resource.id)
      setRefreshKey((key) => key + 1)
    } catch (reason) {
      setError(getErrorMessage(reason))
    }
  }
  const clearFilters = () => {
    setActiveType('All')
    setSubject('All')
  }

  return (
    <>
      {error && <ErrorNotice message={error} />}
      <div className="flex flex-col gap-5">
        <section aria-labelledby="resources-page-heading" className="flex flex-col gap-gutter-md sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <h2 id="resources-page-heading" className="font-headline text-headline-lg text-light-on-surface">Study Resources Library</h2>
            <p className="font-body text-body-lg text-light-on-surface-variant">Access lecture notes, study guides, and reference sheets by subject.</p>
          </div>
          <Button onClick={openCreate} className="shrink-0"><Plus className="h-4 w-4 shrink-0" strokeWidth={2} /> Add Study Resource</Button>
        </section>

        <section aria-label="Resource Filters" className="flex flex-col gap-gutter-md rounded-lg border border-light-outline-variant bg-light-surface p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Filter by file type" className="flex flex-wrap items-center gap-1.5">
            {(['All', 'PDF', 'Document', 'Slides'] as const).map((value) => (
              <button
                type="button"
                role="tab"
                key={value}
                aria-selected={activeType === value}
                onClick={() => setActiveType(value)}
                className={`inline-flex items-center gap-2 rounded px-3.5 py-2 font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue ${
                  activeType === value
                    ? 'bg-light-primary-container text-light-on-primary-container'
                    : 'text-light-on-surface-variant hover:bg-light-surface-subtle hover:text-light-on-surface'
                }`}
              >
                <span>{value}</span>
                <span className={`rounded-full px-1.5 py-0.5 font-label text-label-md tabular-nums ${
                  activeType === value ? 'bg-light-surface text-light-on-primary-container' : 'bg-light-surface-container text-light-on-secondary-container'
                }`}>{typeCounts[value]}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="resource-subject-filter" className="font-label text-label-md text-light-on-surface-variant">Subject</label>
            <NativeSelect id="resource-subject-filter" value={subject} onChange={(event) => setSubject(event.target.value)}>
              <option value="All">All Subjects</option>
              {subjects.map((value) => <option key={value} value={value}>{value}</option>)}
            </NativeSelect>
          </div>
        </section>

        {loading ? <LoadingState label="Loading study resources…" /> : visibleResources.length ? (
          <section aria-label="Study Resources Grid" className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 xl:grid-cols-3">
            {visibleResources.map((resource) => {
              const Icon = resourceIcon(resource.resource_type)
              return (
                <article key={resource.id} className="flex h-full flex-col justify-between gap-4 rounded-md border border-light-outline-variant bg-light-surface p-5 shadow-sm transition-colors duration-state-change hover:border-light-outline">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-light-primary-container text-brand-blue">
                        <Icon className="h-5 w-5" strokeWidth={1.75} />
                      </div>
                      <div className="flex items-center gap-1">
                        <Badge variant={typeBadge(resource.resource_type)}>{resource.resource_type}</Badge>
                        <DropdownMenu.Root>
                          <DropdownMenu.Trigger asChild>
                            <button type="button" aria-label={`Actions for ${resource.title}`} className="flex h-8 w-8 items-center justify-center rounded text-light-on-surface-variant hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue">
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </DropdownMenu.Trigger>
                          <DropdownMenu.Portal>
                            <DropdownMenu.Content align="end" sideOffset={4} className="z-50 w-36 rounded-md border border-light-outline-variant bg-light-surface p-1 shadow-md">
                              <DropdownMenu.Item onSelect={() => openEdit(resource)} className="flex cursor-pointer items-center gap-2 rounded px-2.5 py-2 font-body text-body-sm text-light-on-surface outline-none hover:bg-light-surface-subtle focus:bg-light-surface-subtle">
                                <Edit2 className="h-3.5 w-3.5" /> Edit
                              </DropdownMenu.Item>
                              <DropdownMenu.Item onSelect={() => void remove(resource)} className="flex cursor-pointer items-center gap-2 rounded px-2.5 py-2 font-body text-body-sm text-light-on-error-container outline-none hover:bg-light-error-container focus:bg-light-error-container">
                                <Trash2 className="h-3.5 w-3.5" /> Delete
                              </DropdownMenu.Item>
                            </DropdownMenu.Content>
                          </DropdownMenu.Portal>
                        </DropdownMenu.Root>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-title text-title-sm text-light-on-surface">{resource.title}</h3>
                      <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">{resource.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-light-outline-variant pt-3">
                    <div className="flex flex-wrap items-center gap-2 text-light-on-surface-variant">
                      <span className="font-label text-label-md text-light-on-surface">{resource.subject}</span>
                      <span aria-hidden="true" className="font-body text-body-sm">•</span>
                      <span className="font-label text-label-md tabular-nums">{formatResourceDate(resource.created_at)}</span>
                    </div>
                    <a href={resource.url} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1.5 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-label text-label-md text-light-primary transition-colors duration-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue">
                      <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={1.75} /> Open
                    </a>
                  </div>
                </article>
              )
            })}
          </section>
        ) : (
          <section className="rounded-lg border border-light-outline-variant bg-light-surface shadow-sm">
            <EmptyState title="No matching study resources" description="Try adjusting your file type or subject filter.">
              <Button variant="secondary" onClick={clearFilters}>Clear filters</Button>
            </EmptyState>
          </section>
        )}
      </div>

      <Modal open={dialogOpen} onOpenChange={closeDialog} title={editing ? 'Edit Study Resource' : 'Add Study Resource'}>
        <form className="flex flex-col gap-4" onSubmit={save}>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="resource-title" className="font-label text-label-md text-light-on-surface">Resource Title</label>
            <Input id="resource-title" required maxLength={160} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g., Transformers Architecture Notes" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="resource-subject" className="font-label text-label-md text-light-on-surface">Subject</label>
              <Input id="resource-subject" list="resource-subject-options" required maxLength={80} value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} placeholder="e.g., AI" />
              <datalist id="resource-subject-options">{subjects.map((value) => <option key={value} value={value} />)}</datalist>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="resource-type" className="font-label text-label-md text-light-on-surface">Type</label>
              <NativeSelect id="resource-type" className="w-full py-2 font-body text-body-md" value={form.resource_type} onChange={(event) => setForm({ ...form, resource_type: event.target.value as ResourceType })}>
                <option value="PDF">PDF</option><option value="Document">Document</option><option value="Slides">Slides</option>
              </NativeSelect>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="resource-url" className="font-label text-label-md text-light-on-surface">Resource URL</label>
            <Input id="resource-url" type="url" required maxLength={2048} pattern="https?://.+" value={form.url} onChange={(event) => setForm({ ...form, url: event.target.value })} placeholder="https://example.com/resource" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="resource-description" className="font-label text-label-md text-light-on-surface">Description</label>
            <Textarea id="resource-description" rows={3} maxLength={4000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Add a short description" />
          </div>
          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => closeDialog(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save Changes' : 'Save Resource'}</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
