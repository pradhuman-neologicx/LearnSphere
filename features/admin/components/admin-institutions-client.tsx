'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  Eye,
  Globe,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { PaginationBar } from '@/components/shared/pagination-bar'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input, Select, Textarea } from '@/components/ui/input'
import { adminService } from '@/lib/api/services'
import type { Institution, InstitutionStatus } from '@/lib/api/types'
import { cn } from '@/lib/utils'

type InstitutionFormState = {
  name: string
  domain: string
  contactEmail: string
  contactPhone: string
  location: string
  plan: Institution['plan']
  notes: string
}

const EMPTY_FORM: InstitutionFormState = {
  name: '',
  domain: '',
  contactEmail: '',
  contactPhone: '',
  location: '',
  plan: 'Institutional',
  notes: '',
}

export function AdminInstitutionsClient({
  initialInstitutions,
}: {
  initialInstitutions: Institution[]
}) {
  const [limit, setLimit] = useState(3)
  const [page, setPage] = useState(1)
  const [institutions, setInstitutions] = useState<Institution[]>(initialInstitutions.slice(0, 3))
  const [total, setTotal] = useState(initialInstitutions.length)
  const [totalPages, setTotalPages] = useState(
    Math.max(1, Math.ceil(initialInstitutions.length / 3)),
  )
  const [stats, setStats] = useState({
    total: initialInstitutions.length,
    active: initialInstitutions.filter((o) => o.status === 'Active').length,
    inactive: initialInstitutions.filter((o) => o.status === 'Inactive').length,
    totalSeats: initialInstitutions.reduce((sum, o) => sum + o.activeStudents, 0),
  })
  const [query, setQuery] = useState('')
  const [planFilter, setPlanFilter] = useState<'all' | Institution['plan']>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | InstitutionStatus>('all')

  const [notice, setNotice] = useState('')
  const [togglingId, setTogglingId] = useState('')

  const [viewingOrg, setViewingOrg] = useState<Institution | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editingOrg, setEditingOrg] = useState<Institution | null>(null)
  const [formState, setFormState] = useState<InstitutionFormState>(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const loadInstitutions = useCallback(
    async (targetPage: number, targetLimit: number) => {
      try {
        const res = await adminService.getInstitutions({
          page: targetPage,
          limit: targetLimit,
          q: query || undefined,
          plan: planFilter,
          status: statusFilter,
        })
        setInstitutions(res.data.items)
        setTotal(res.data.total)
        setPage(res.data.page)
        setTotalPages(res.data.totalPages)
        setStats(res.data.stats)
      } catch {
        // Ignore transient errors
      }
    },
    [query, planFilter, statusFilter],
  )

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadInstitutions(page, limit)
    }, 120)
    return () => window.clearTimeout(timer)
  }, [loadInstitutions, page, limit])

  function showNotice(message: string) {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 3200)
  }

  function openCreateModal() {
    setEditingOrg(null)
    setFormState(EMPTY_FORM)
    setFormError('')
    setFormOpen(true)
  }

  function openEditModal(org: Institution) {
    setViewingOrg(null)
    setEditingOrg(org)
    setFormState({
      name: org.name,
      domain: org.domain,
      contactEmail: org.contactEmail,
      contactPhone: org.contactPhone,
      location: org.location,
      plan: org.plan,
      notes: org.notes ?? '',
    })
    setFormError('')
    setFormOpen(true)
  }

  async function toggleStatus(org: Institution) {
    const nextStatus: InstitutionStatus = org.status === 'Active' ? 'Inactive' : 'Active'
    setTogglingId(org.id)
    try {
      const res = await adminService.updateInstitutionStatus({
        institutionId: org.id,
        status: nextStatus,
      })
      if (viewingOrg?.id === org.id) {
        setViewingOrg(res.data)
      }
      showNotice(`${res.data.name} is now ${nextStatus}.`)
      await loadInstitutions(page, limit)
    } finally {
      setTogglingId('')
    }
  }

  async function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    setSaving(true)

    try {
      if (editingOrg) {
        const res = await adminService.updateInstitution({
          institutionId: editingOrg.id,
          ...formState,
        })
        showNotice(`Updated ${res.data.name}.`)
        await loadInstitutions(page, limit)
      } else {
        const res = await adminService.createInstitution(formState)
        showNotice(`Added ${res.data.name}.`)
        setPage(1)
        await loadInstitutions(1, limit)
      }
      setFormOpen(false)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save institution.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">Tenants</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Partner Institutions
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Onboard partner campuses, manage plans, inspect seats, and toggle active access.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
        >
          <Plus className="size-4" /> Add Institution
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Institutions"
          value={stats.total}
          hint="Registered partners"
          icon={<Building2 className="size-4" />}
        />
        <StatCard
          label="Active Partners"
          value={stats.active}
          hint="Live campus workspaces"
          icon={<CheckCircle2 className="size-4" />}
        />
        <StatCard
          label="Inactive Partners"
          value={stats.inactive}
          hint="Paused or archived"
          icon={<Building2 className="size-4" />}
        />
        <StatCard
          label="Learner Seats"
          value={stats.totalSeats.toLocaleString()}
          hint="Across all institutions"
          icon={<Users className="size-4" />}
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

      {/* Search & Filter Toolbar */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(1)
              }}
              placeholder="Search by institution name, domain, or city…"
              aria-label="Search institutions"
              className="pl-10"
            />
          </div>

          <div className="md:col-span-3">
            <Select
              value={planFilter}
              onChange={(e) => {
                setPlanFilter(e.target.value as typeof planFilter)
                setPage(1)
              }}
              aria-label="Filter by plan"
              className="w-full"
            >
              <option value="all">All Plans</option>
              <option value="Starter">Starter</option>
              <option value="Institutional">Institutional</option>
              <option value="Enterprise">Enterprise</option>
            </Select>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl bg-muted p-1 md:col-span-3">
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

      {/* Institutions Grid */}
      {institutions.length > 0 ? (
        <div className="space-y-4">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {institutions.map((org) => {
            const isActive = org.status === 'Active'
            const busy = togglingId === org.id

            return (
              <Card key={org.id} className="flex flex-col p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="grid size-10 place-items-center rounded-xl bg-muted text-primary">
                    <Building2 className="size-5" />
                  </span>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => toggleStatus(org)}
                    title={`Click to mark ${isActive ? 'Inactive' : 'Active'}`}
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
                    {busy ? 'Updating…' : org.status}
                  </button>
                </div>

                <h2 className="mt-4 text-base font-bold text-foreground">{org.name}</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {org.domain}
                  {org.location ? ` · ${org.location}` : ''}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs">
                  <Badge variant="outline">{org.plan}</Badge>
                  <span className="font-semibold text-foreground">
                    {org.activeStudents} students · {org.activeCourses} courses
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-border pt-4">
                  <button
                    type="button"
                    onClick={() => setViewingOrg(org)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                  >
                    <Eye className="size-3.5 text-primary" /> View
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(org)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                  >
                    <Pencil className="size-3.5 text-muted-foreground" /> Edit
                  </button>
                </div>
              </Card>
            )
          })}
          </div>

          <PaginationBar
            page={page}
            limit={limit}
            total={total}
            totalPages={totalPages}
            limitOptions={[3, 6, 12, 24]}
            itemLabel="institutions"
            onPageChange={setPage}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit)
              setPage(1)
            }}
          />
        </div>
      ) : (
        <EmptyState
          icon={<Building2 className="size-6" />}
          title="No matching institutions"
          description="Try clearing your search or changing the plan and status filters."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setPlanFilter('all')
                setStatusFilter('all')
                setPage(1)
              }}
              className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground"
            >
              Reset Filters
            </button>
          }
        />
      )}

      {/* View Institution Modal */}
      {viewingOrg ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="view-org-title"
        >
          <Card className="w-full max-w-lg overflow-hidden shadow-xl">
            <div className="flex items-start justify-between border-b border-border bg-muted/40 p-6">
              <div className="flex items-center gap-3.5">
                <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground">
                  <Building2 className="size-6" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 id="view-org-title" className="text-lg font-bold text-foreground">
                      {viewingOrg.name}
                    </h2>
                    <StatusBadge status={viewingOrg.status} />
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {viewingOrg.plan} Plan · Partner since {viewingOrg.joinedAt}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close institution details"
                onClick={() => setViewingOrg(null)}
                className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-background/60 p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <Globe className="size-3.5 text-primary" /> Domain
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground">{viewingOrg.domain}</p>
                </div>
                <div className="rounded-xl border border-border bg-background/60 p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <MapPin className="size-3.5 text-primary" /> Location
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground">
                    {viewingOrg.location || 'Not specified'}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-background/60 p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <Mail className="size-3.5 text-primary" /> Contact Email
                  </p>
                  <p className="mt-1 truncate text-sm font-medium text-foreground">
                    {viewingOrg.contactEmail || 'Not provided'}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-background/60 p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <Phone className="size-3.5 text-primary" /> Phone
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground">
                    {viewingOrg.contactPhone || 'Not provided'}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-background/60 p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <Users className="size-3.5 text-primary" /> Active Students
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground">
                    {viewingOrg.activeStudents} learners
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-background/60 p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <BookOpen className="size-3.5 text-primary" /> Active Courses
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground">
                    {viewingOrg.activeCourses} programmes
                  </p>
                </div>
              </div>

              {viewingOrg.notes ? (
                <div className="rounded-xl bg-muted/50 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <CalendarDays className="size-3.5 text-primary" /> Partnership Notes
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {viewingOrg.notes}
                  </p>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => toggleStatus(viewingOrg)}
                  className={cn(
                    'inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition-colors',
                    viewingOrg.status === 'Active'
                      ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
                  )}
                >
                  {viewingOrg.status === 'Active' ? 'Set Inactive' : 'Set Active'}
                </button>

                <button
                  type="button"
                  onClick={() => openEditModal(viewingOrg)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  <Pencil className="size-3.5" /> Edit Institution
                </button>
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      {/* Add / Edit Institution Modal */}
      {formOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="org-form-title"
        >
          <Card className="w-full max-w-xl overflow-hidden shadow-xl">
            <div className="flex items-center justify-between border-b border-border bg-muted/40 px-6 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  {editingOrg ? 'Update Partner' : 'Onboard Partner'}
                </p>
                <h2 id="org-form-title" className="text-lg font-bold text-foreground">
                  {editingOrg ? `Edit ${editingOrg.name}` : 'Add Partner Institution'}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close institution form"
                onClick={() => setFormOpen(false)}
                className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="org-name" className="mb-1.5 block text-xs font-semibold">
                    Institution Name *
                  </label>
                  <Input
                    id="org-name"
                    value={formState.name}
                    onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                    placeholder="Summit Tech University"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="org-domain" className="mb-1.5 block text-xs font-semibold">
                    Domain *
                  </label>
                  <Input
                    id="org-domain"
                    value={formState.domain}
                    onChange={(e) => setFormState((s) => ({ ...s, domain: e.target.value }))}
                    placeholder="summit.edu"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="org-email" className="mb-1.5 block text-xs font-semibold">
                    Contact Email
                  </label>
                  <Input
                    id="org-email"
                    type="email"
                    value={formState.contactEmail}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, contactEmail: e.target.value }))
                    }
                    placeholder="admissions@summit.edu"
                  />
                </div>
                <div>
                  <label htmlFor="org-phone" className="mb-1.5 block text-xs font-semibold">
                    Phone Number
                  </label>
                  <Input
                    id="org-phone"
                    value={formState.contactPhone}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, contactPhone: e.target.value }))
                    }
                    placeholder="+1 (555) 390-1200"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="org-location" className="mb-1.5 block text-xs font-semibold">
                    Location / City
                  </label>
                  <Input
                    id="org-location"
                    value={formState.location}
                    onChange={(e) => setFormState((s) => ({ ...s, location: e.target.value }))}
                    placeholder="Boston, MA"
                  />
                </div>
                <div>
                  <label htmlFor="org-plan" className="mb-1.5 block text-xs font-semibold">
                    Subscription Plan
                  </label>
                  <Select
                    id="org-plan"
                    value={formState.plan}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        plan: e.target.value as Institution['plan'],
                      }))
                    }
                    className="w-full"
                  >
                    <option value="Starter">Starter</option>
                    <option value="Institutional">Institutional</option>
                    <option value="Enterprise">Enterprise</option>
                  </Select>
                </div>
              </div>

              <div>
                <label htmlFor="org-notes" className="mb-1.5 block text-xs font-semibold">
                  Notes
                </label>
                <Textarea
                  id="org-notes"
                  value={formState.notes}
                  onChange={(e) => setFormState((s) => ({ ...s, notes: e.target.value }))}
                  placeholder="Optional cohort details or onboarding notes…"
                  className="min-h-20"
                />
              </div>

              {formError ? (
                <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {formError}
                </p>
              ) : null}

              <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="inline-flex h-10 items-center rounded-full border border-border bg-card px-5 text-xs font-semibold text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-10 items-center rounded-full bg-primary px-6 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                >
                  {saving ? 'Saving…' : editingOrg ? 'Save Changes' : 'Add Institution'}
                </button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </div>
  )
}
