'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  BookOpen,
  Check,
  GraduationCap,
  Users,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input, Select, Textarea } from '@/components/ui/input'
import { adminService } from '@/lib/api/services'
import type { AdminUserRow, Course, Institution } from '@/lib/api/types'
import { cn } from '@/lib/utils'

type InstitutionFormState = {
  name: string
  domain: string
  contactEmail: string
  contactPhone: string
  location: string
  plan: Institution['plan']
  notes: string
  courseIds: string[]
  userIds: string[]
}

export function AdminInstitutionForm({
  institution,
  courses,
  users,
}: {
  institution?: Institution
  courses: Course[]
  users: AdminUserRow[]
}) {
  const router = useRouter()
  const [formState, setFormState] = useState<InstitutionFormState>(() => ({
    name: institution?.name ?? '',
    domain: institution?.domain ?? '',
    contactEmail: institution?.contactEmail ?? '',
    contactPhone: institution?.contactPhone ?? '',
    location: institution?.location ?? '',
    plan: institution?.plan ?? 'Institutional',
    notes: institution?.notes ?? '',
    courseIds: institution
      ? courses.filter((c) => c.institutionId === institution.id).map((c) => c.id)
      : [],
    userIds: institution
      ? users.filter((u) => u.institutionId === institution.id).map((u) => u.id)
      : [],
  }))
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const backHref = institution
    ? `/admin/institutions/${institution.id}`
    : '/admin/institutions'

  function toggleCourseId(courseId: string) {
    setFormState((prev) => ({
      ...prev,
      courseIds: prev.courseIds.includes(courseId)
        ? prev.courseIds.filter((id) => id !== courseId)
        : [...prev.courseIds, courseId],
    }))
  }

  function toggleUserId(userId: string) {
    setFormState((prev) => ({
      ...prev,
      userIds: prev.userIds.includes(userId)
        ? prev.userIds.filter((id) => id !== userId)
        : [...prev.userIds, userId],
    }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    setSaving(true)

    try {
      if (institution) {
        const res = await adminService.updateInstitution({
          institutionId: institution.id,
          ...formState,
        })
        router.push(`/admin/institutions/${res.data.id}`)
        router.refresh()
      } else {
        const res = await adminService.createInstitution(formState)
        router.push(`/admin/institutions/${res.data.id}`)
        router.refresh()
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save institution.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-3.5" />
          {institution ? 'Back to Institution Details' : 'Back to Institutions'}
        </Link>
        <p className="mt-3 text-xs font-bold uppercase tracking-wider text-primary">
          {institution ? 'Update Partner' : 'Onboard Partner'}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {institution ? `Edit ${institution.name}` : 'Add Partner Institution'}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure campus details, subscription plan, and map courses, instructors, and
          students in one place.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Institution Details */}
        <Card className="space-y-4 p-6">
          <h2 className="text-base font-bold text-foreground">Institution Details</h2>

          <div className="grid gap-4 md:grid-cols-2">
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

          <div className="grid gap-4 md:grid-cols-2">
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

          <div className="grid gap-4 md:grid-cols-2">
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
              Partnership Notes
            </label>
            <Textarea
              id="org-notes"
              value={formState.notes}
              onChange={(e) => setFormState((s) => ({ ...s, notes: e.target.value }))}
              placeholder="Optional cohort details or onboarding notes…"
              className="min-h-24"
            />
          </div>
        </Card>

        {/* Map Courses */}
        <Card className="space-y-4 p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
                <BookOpen className="size-4 text-primary" /> Mapped Courses (
                {formState.courseIds.length})
              </h2>
              <p className="text-xs text-muted-foreground">
                Assign courses offered under this institution.
              </p>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => {
              const selected = formState.courseIds.includes(course.id)
              const otherOrg =
                course.institutionId &&
                course.institutionId !== institution?.id &&
                course.institutionName
              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => toggleCourseId(course.id)}
                  className={cn(
                    'flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition-colors',
                    selected
                      ? 'border-primary bg-primary/8 text-foreground'
                      : 'border-border bg-card text-foreground hover:bg-muted/60',
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold">{course.title}</p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {course.instructor}
                      {otherOrg ? ` · Currently ${course.institutionName}` : ''}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'mt-0.5 grid size-4 shrink-0 place-items-center rounded border',
                      selected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card',
                    )}
                  >
                    {selected ? <Check className="size-3" /> : null}
                  </span>
                </button>
              )
            })}
          </div>
        </Card>

        {/* Map Instructors & Students */}
        <Card className="space-y-5 p-6">
          <div>
            <h2 className="text-base font-bold text-foreground">
              Mapped Instructors &amp; Students ({formState.userIds.length})
            </h2>
            <p className="text-xs text-muted-foreground">
              Select faculty and learners belonging to this partner campus.
            </p>
          </div>

          {(['instructor', 'student'] as const).map((groupRole) => {
            const group = users.filter((u) => u.role === groupRole)
            return (
              <div key={groupRole} className="space-y-2.5">
                <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                  {groupRole === 'instructor' ? (
                    <GraduationCap className="size-4 text-primary" />
                  ) : (
                    <Users className="size-4 text-primary" />
                  )}
                  {groupRole === 'instructor' ? 'Instructors' : 'Students'} (
                  {group.filter((u) => formState.userIds.includes(u.id)).length} selected)
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {group.map((user) => {
                    const selected = formState.userIds.includes(user.id)
                    return (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => toggleUserId(user.id)}
                        className={cn(
                          'flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition-colors',
                          selected
                            ? 'border-primary bg-primary/8 text-foreground'
                            : 'border-border bg-card text-foreground hover:bg-muted/60',
                        )}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold">{user.name}</p>
                          <p className="truncate text-[11px] text-muted-foreground">
                            {user.status} · {user.courseIds.length} courses
                          </p>
                        </div>
                        <span
                          className={cn(
                            'mt-0.5 grid size-4 shrink-0 place-items-center rounded border',
                            selected
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-card',
                          )}
                        >
                          {selected ? <Check className="size-3" /> : null}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </Card>

        {formError ? (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {formError}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
          <Link
            href={backHref}
            className="inline-flex h-10 items-center rounded-full border border-border bg-card px-6 text-xs font-semibold text-foreground hover:bg-muted"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center rounded-full bg-primary px-7 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 disabled:opacity-60"
          >
            {saving ? 'Saving…' : institution ? 'Save Changes' : 'Add Institution'}
          </button>
        </div>
      </form>
    </div>
  )
}
