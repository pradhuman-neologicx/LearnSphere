'use client'

import { useCallback, useEffect, useState } from 'react'
import { Clock3, Layers, Plus, SignalHigh, SlidersHorizontal } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { PaginationBar } from '@/components/shared/pagination-bar'
import { AdminMasterModals } from '@/features/admin/components/admin-master-modals'
import { AdminMastersTable } from '@/features/admin/components/admin-masters-table'
import {
  AdminMastersHeaderSection,
  type MasterTabMeta,
} from '@/features/admin/components/admin-masters-toolbar'
import { adminService } from '@/lib/api/services'
import type { MasterKind, MasterRecord } from '@/lib/api/types'

const CONFIG_TABS: MasterTabMeta[] = [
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
]

export function AdminMastersClient({
  initialMasters,
  instructorSummary,
}: {
  initialMasters: MasterRecord[]
  instructorSummary?: { total: number; active: number }
}) {
  const [kind, setKind] = useState<Exclude<MasterKind, 'instructor'>>('category')
  const [limit, setLimit] = useState(5)
  const [page, setPage] = useState(1)
  const initialFiltered = initialMasters.filter((m) => m.kind === 'category')
  const [items, setItems] = useState<MasterRecord[]>(() => initialFiltered.slice(0, 5))
  const [total, setTotal] = useState(initialFiltered.length)
  const [totalPages, setTotalPages] = useState(() =>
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
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const currentMeta = CONFIG_TABS.find((t) => t.kind === kind) ?? CONFIG_TABS[0]

  const loadConfigItems = useCallback(
    async (
      targetKind: Exclude<MasterKind, 'instructor'>,
      targetPage: number,
      targetLimit: number,
    ) => {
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
      void loadConfigItems(kind, page, limit)
    }, 100)
    return () => window.clearTimeout(timer)
  }, [loadConfigItems, kind, page, limit])

  function showNotice(msg: string) {
    setNotice(msg)
    window.setTimeout(() => setNotice(''), 3200)
  }

  function openCreate() {
    setEditingItem(null)
    setName('')
    setSubtitle('')
    setFormError('')
    setFormOpen(true)
  }

  function openEdit(item: MasterRecord) {
    setViewingItem(null)
    setEditingItem(item)
    setName(item.name)
    setSubtitle(item.subtitle ?? '')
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
      await loadConfigItems(kind, page, limit)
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
        })
        showNotice(`Updated ${currentMeta.singular.toLowerCase()} "${res.data.name}".`)
        await loadConfigItems(kind, page, limit)
      } else {
        const res = await adminService.createMaster({
          kind,
          name,
          subtitle,
        })
        showNotice(`Added ${currentMeta.singular.toLowerCase()} "${res.data.name}".`)
        setPage(1)
        await loadConfigItems(kind, 1, limit)
      }
      setFormOpen(false)
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to save configuration option.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Configuration
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Course Configuration
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage Categories, Levels, and Durations used across the course catalog and forms.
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

      <AdminMastersHeaderSection
        tabs={CONFIG_TABS}
        activeKind={kind}
        currentMeta={currentMeta}
        stats={stats}
        query={query}
        statusFilter={statusFilter}
        notice={notice}
        instructorSummary={instructorSummary}
        onTabChange={(nextKind) => {
          setKind(nextKind)
          setPage(1)
          setQuery('')
          setStatusFilter('all')
        }}
        onQueryChange={(q) => {
          setQuery(q)
          setPage(1)
        }}
        onStatusFilterChange={(status) => {
          setStatusFilter(status)
          setPage(1)
        }}
      />

      {/* Table + Pagination */}
      {items.length > 0 ? (
        <div className="space-y-4">
          <AdminMastersTable
            items={items}
            singularLabel={currentMeta.singular}
            subtitleLabel={currentMeta.subtitleLabel}
            togglingId={togglingId}
            onToggleStatus={(item) => void toggleStatus(item)}
            onView={setViewingItem}
            onEdit={openEdit}
          />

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
          icon={<SlidersHorizontal className="size-6" />}
          title={`No matching ${currentMeta.label.toLowerCase()}`}
          description="Try clearing filters or add a new configuration option."
        />
      )}

      <AdminMasterModals
        viewingItem={viewingItem}
        formOpen={formOpen}
        editingItem={editingItem}
        singularLabel={currentMeta.singular}
        subtitleLabel={currentMeta.subtitleLabel}
        subtitlePlaceholder={currentMeta.subtitlePlaceholder}
        name={name}
        subtitle={subtitle}
        formError={formError}
        saving={saving}
        onCloseView={() => setViewingItem(null)}
        onCloseForm={() => setFormOpen(false)}
        onToggleStatus={(item) => void toggleStatus(item)}
        onOpenEdit={openEdit}
        onNameChange={setName}
        onSubtitleChange={setSubtitle}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
