'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  CheckCircle2,
  Clock3,
  Database,
  Eye,
  GraduationCap,
  Layers,
  Pencil,
  Plus,
  Search,
  SignalHigh,
  X,
} from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { PaginationBar } from '@/components/shared/pagination-bar'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { Card } from '@/components/ui/card'
import { Input, Textarea } from '@/components/ui/input'
import { adminService } from '@/lib/api/services'
import type { MasterKind, MasterRecord } from '@/lib/api/types'
import { cn } from '@/lib/utils'

const MASTER_TABS: Array<{
  kind: MasterKind
  label: string
  singular: string
  subtitleLabel: string
  subtitlePlaceholder: string
  icon: typeof Layers
}> = [
  {
    kind: 'category',
    label: 'Categories',
    singular: 'Category',
    subtitleLabel: 'Category Summary',
    subtitlePlaceholder: 'UI/UX, product strategy & research',
    icon: Layers,
  },
  {
    kind: 'level',
    label: 'Levels',
    singular: 'Level',
    subtitleLabel: 'Audience Guidance',
    subtitlePlaceholder: 'No prior experience required',
    icon: SignalHigh,
  },
  {
    kind: 'duration',
    label: 'Durations',
    singular: 'Duration',
    subtitleLabel: 'Schedule Note',
    subtitlePlaceholder: 'Standard project course pace',
    icon: Clock3,
  },
  {
    kind: 'instructor',
    label: 'Instructors',
    singular: 'Instructor',
    subtitleLabel: 'Designation / Role Title',
    subtitlePlaceholder: 'Principal Product Designer',
    icon: GraduationCap,
  },
]

export function AdminMastersClient({ initialMasters }: { initialMasters: MasterRecord[] }) {
  const [kind, setKind] = useState<MasterKind>('category')
  const [limit, setLimit] = useState(5)
  const [page, setPage] = useState(1)
  const initialFiltered = initialMasters.filter((m) => m.kind === 'category')
  const [items, setItems] = useState<MasterRecord[]>(initialFiltered.slice(0, 5))
  const [total, setTotal] = useState(initialFiltered.length)
  const [totalPages, setTotalPages] = useState(
    Math.max(1, Math.ceil(initialFiltered.length / 5)),
  )
  const [stats, setStats] = useState({
    total: initialFiltered.length,
    active: initialFiltered.filter((m) => m.status === 'Active').length,
    inactive: initialFiltered.filter((m) => m.status === 'Inactive').length,
  })

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Inactive'>('all')
  const [notice, setNotice] = useState('')
  const [togglingId, setTogglingId] = useState('')

  const [viewingItem, setViewingItem] = useState<MasterRecord | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<MasterRecord | null>(null)
  const [name, setName] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [bio, setBio] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const currentMeta = MASTER_TABS.find((t) => t.kind === kind) ?? MASTER_TABS[0]

  const loadMasters = useCallback(
    async (targetKind: MasterKind, targetPage: number, targetLimit: number) => {
      try {
        const res = await adminService.getMasters({
          kind: targetKind,
          page: targetPage,
          limit: targetLimit,
          q: query || undefined,
          status: statusFilter,
        })
        setItems(res.data.items)
        setTotal(res.data.total)
        setPage(res.data.page)
        setTotalPages(res.data.totalPages)
        setStats(res.data.stats)
      } catch {
        // Ignore transient error
      }
    },
    [query, statusFilter],
  )

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadMasters(kind, page, limit)
    }, 100)
    return () => window.clearTimeout(timer)
  }, [loadMasters, kind, page, limit])

  function showNotice(msg: string) {
    setNotice(msg)
    window.setTimeout(() => setNotice(''), 3200)
  }

  function openCreate() {
    setEditingItem(null)
    setName('')
    setSubtitle('')
    setBio('')
    setFormError('')
    setFormOpen(true)
  }

  function openEdit(item: MasterRecord) {
    setViewingItem(null)
    setEditingItem(item)
    setName(item.name)
    setSubtitle(item.subtitle ?? '')
    setBio(item.bio ?? '')
    setFormError('')
    setFormOpen(true)
  }

  async function toggleStatus(item: MasterRecord) {
    const nextStatus = item.status === 'Active' ? 'Inactive' : 'Active'
    setTogglingId(item.id)
    try {
      const res = await adminService.updateMaster({
        masterId: item.id,
        status: nextStatus,
      })
      if (viewingItem?.id === item.id) {
        setViewingItem(res.data)
      }
      showNotice(`${res.data.name} set to ${nextStatus}.`)
      await loadMasters(kind, page, limit)
    } finally {
      setTogglingId('')
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    setSaving(true)

    try {
      if (editingItem) {
        const res = await adminService.updateMaster({
          masterId: editingItem.id,
          name,
          subtitle,
          bio: kind === 'instructor' ? bio : undefined,
        })
        showNotice(`Updated ${currentMeta.singular.toLowerCase()} "${res.data.name}".`)
        await loadMasters(kind, page, limit)
      } else {
        const res = await adminService.createMaster({
          kind,
          name,
          subtitle,
          bio: kind === 'instructor' ? bio : undefined,
        })
        showNotice(`Added ${currentMeta.singular.toLowerCase()} "${res.data.name}".`)
        setPage(1)
        await loadMasters(kind, 1, limit)
      }
      setFormOpen(false)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save master record.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Dropdown Masters
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Course Masters &amp; Taxonomy
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage Categories, Levels, Durations, and Instructors used in Course dropdowns.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90"
        >
          <Plus className="size-4" /> Add {currentMeta.singular}
        </button>
      </div>

      {/* Master Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {MASTER_TABS.map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.kind}
              type="button"
              onClick={() => {
                setKind(tab.kind)
                setPage(1)
                setQuery('')
                setStatusFilter('all')
              }}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors',
                kind === tab.kind
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-foreground hover:bg-muted',
              )}
            >
              <Icon className="size-3.5" /> {tab.label}
            </button>
          )
        })}
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={`Total ${currentMeta.label}`}
          value={stats.total}
          hint="Configured master values"
          icon={<Database className="size-4" />}
        />
        <StatCard
          label="Active Values"
          value={stats.active}
          hint="Available in course dropdowns"
          icon={<CheckCircle2 className="size-4" />}
        />
        <StatCard
          label="Inactive Values"
          value={stats.inactive}
          hint="Hidden from new courses"
          icon={<Layers className="size-4" />}
        />
      </div>

      {notice ? (
        <div
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"
          role="status"
        >
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{notice}</span>
        </div>
      ) : null}

      {/* Search & Status Filter */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-8">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(1)
              }}
              placeholder={`Search ${currentMeta.label.toLowerCase()}…`}
              aria-label={`Search ${currentMeta.label}`}
              className="pl-10"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-xl bg-muted p-1 md:col-span-4">
            {(['all', 'Active', 'Inactive'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setStatusFilter(tab)
                  setPage(1)
                }}
                className={cn(
                  'flex-1 rounded-lg py-2 text-xs font-semibold capitalize transition-colors',
                  statusFilter === tab
                    ? 'bg-card text-primary shadow-xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Table + Pagination */}
      {items.length > 0 ? (
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/60 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">{currentMeta.singular} Name</th>
                    <th className="px-5 py-3.5 font-semibold">{currentMeta.subtitleLabel}</th>
                    <th className="px-5 py-3.5 font-semibold">Created</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                    <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((item) => {
                    const isActive = item.status === 'Active'
                    const busy = togglingId === item.id
                    return (
                      <tr key={item.id} className="hover:bg-muted/30">
                        <td className="px-5 py-4 font-semibold text-foreground">{item.name}</td>
                        <td className="px-5 py-4 text-xs text-muted-foreground">
                          {item.subtitle || '—'}
                        </td>
                        <td className="px-5 py-4 text-xs text-muted-foreground">
                          {item.createdAt}
                        </td>
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => toggleStatus(item)}
                            className={cn(
                              'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition-colors disabled:opacity-50',
                              isActive
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                : 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100',
                            )}
                          >
                            <span
                              className={cn(
                                'size-2 rounded-full',
                                isActive ? 'bg-emerald-600' : 'bg-red-600',
                              )}
                            />
                            {busy ? 'Updating…' : item.status}
                          </button>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setViewingItem(item)}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                            >
                              <Eye className="size-3.5 text-primary" /> View
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                            >
                              <Pencil className="size-3.5 text-muted-foreground" /> Edit
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <PaginationBar
            page={page}
            limit={limit}
            total={total}
            totalPages={totalPages}
            limitOptions={[5, 10, 25]}
            itemLabel={currentMeta.label.toLowerCase()}
            onPageChange={setPage}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit)
              setPage(1)
            }}
          />
        </div>
      ) : (
        <EmptyState
          icon={<Database className="size-6" />}
          title={`No matching ${currentMeta.label.toLowerCase()}`}
          description="Try clearing filters or add a new master value."
        />
      )}

      {/* View Master Modal */}
      {viewingItem ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <Card className="w-full max-w-md overflow-hidden shadow-xl">
            <div className="flex items-start justify-between border-b border-border bg-muted/40 p-6">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-foreground">{viewingItem.name}</h2>
                  <StatusBadge status={viewingItem.status} />
                </div>
                <p className="mt-1 text-xs capitalize text-muted-foreground">
                  {viewingItem.kind} master · Created {viewingItem.createdAt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingItem(null)}
                className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="space-y-4 p-6">
              <div className="rounded-xl border border-border bg-background/60 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {currentMeta.subtitleLabel}
                </p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  {viewingItem.subtitle || 'Not specified'}
                </p>
              </div>
              {viewingItem.bio ? (
                <div className="rounded-xl bg-muted/50 p-4">
                  <p className="text-xs font-semibold text-foreground">Instructor Bio</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {viewingItem.bio}
                  </p>
                </div>
              ) : null}
              <div className="flex items-center justify-between border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => toggleStatus(viewingItem)}
                  className={cn(
                    'inline-flex h-9 items-center rounded-full border px-4 text-xs font-semibold',
                    viewingItem.status === 'Active'
                      ? 'border-red-200 bg-red-50 text-red-700'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-700',
                  )}
                >
                  {viewingItem.status === 'Active' ? 'Set Inactive' : 'Set Active'}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(viewingItem)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground"
                >
                  <Pencil className="size-3.5" /> Edit {currentMeta.singular}
                </button>
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      {/* Add / Edit Master Modal */}
      {formOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <Card className="w-full max-w-lg overflow-hidden shadow-xl">
            <div className="flex items-center justify-between border-b border-border bg-muted/40 px-6 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  {editingItem ? 'Update Master' : 'Create Master'}
                </p>
                <h2 className="text-lg font-bold text-foreground">
                  {editingItem
                    ? `Edit ${currentMeta.singular}`
                    : `Add ${currentMeta.singular}`}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              <div>
                <label htmlFor="m-name" className="mb-1.5 block text-xs font-semibold">
                  {currentMeta.singular} Name *
                </label>
                <Input
                  id="m-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={`Enter ${currentMeta.singular.toLowerCase()} name`}
                  required
                />
              </div>

              <div>
                <label htmlFor="m-sub" className="mb-1.5 block text-xs font-semibold">
                  {currentMeta.subtitleLabel}
                </label>
                <Input
                  id="m-sub"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder={currentMeta.subtitlePlaceholder}
                />
              </div>

              {kind === 'instructor' ? (
                <div>
                  <label htmlFor="m-bio" className="mb-1.5 block text-xs font-semibold">
                    Instructor Bio
                  </label>
                  <Textarea
                    id="m-bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Short faculty biography displayed on Course Details…"
                    className="min-h-20"
                  />
                </div>
              ) : null}

              {formError ? (
                <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {formError}
                </p>
              ) : null}

              <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="inline-flex h-10 items-center rounded-full border border-border bg-card px-5 text-xs font-semibold text-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-10 items-center rounded-full bg-primary px-6 text-xs font-semibold text-primary-foreground disabled:opacity-60"
                >
                  {saving
                    ? 'Saving…'
                    : editingItem
                      ? 'Save Changes'
                      : `Create ${currentMeta.singular}`}
                </button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </div>
  )
}
