'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormPageHeader } from '@/components/shared/form-page-header'
import { Card } from '@/components/ui/card'
import { Input, Select, Textarea } from '@/components/ui/input'
import { InstitutionMappingsEditor } from '@/features/admin/components/institution-mappings-editor'
import { adminService } from '@/lib/api/services'
import type { AdminUserRow, Course, Institution } from '@/lib/api/types'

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
  const selectedCourseIdSet = useMemo(() => new Set(formState.courseIds), [formState.courseIds])
  const selectedUserIdSet = useMemo(() => new Set(formState.userIds), [formState.userIds])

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
      <FormPageHeader
        backHref={backHref}
        backLabel={institution ? 'Back to Institution Details' : 'Back to Institutions'}
        eyebrow={institution ? 'Update Partner' : 'Onboard Partner'}
        title={institution ? `Edit ${institution.name}` : 'Add Partner Institution'}
        description="Configure campus details, subscription plan, and map courses, instructors, and students in one place."
      />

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

        <InstitutionMappingsEditor
          courses={courses}
          users={users}
          currentInstitutionId={institution?.id}
          selectedCourseIds={formState.courseIds}
          selectedUserIds={formState.userIds}
          selectedCourseIdSet={selectedCourseIdSet}
          selectedUserIdSet={selectedUserIdSet}
          onToggleCourseId={toggleCourseId}
          onToggleUserId={toggleUserId}
        />

        {formError ? (
          <p className="rounded-xl border border-destructive-border bg-destructive-soft px-4 py-3 text-xs font-medium text-destructive-text">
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
