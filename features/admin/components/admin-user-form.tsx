'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { FormActionsBar } from '@/components/shared/form-actions-bar'
import { FormPageHeader } from '@/components/shared/form-page-header'
import { Card } from '@/components/ui/card'
import { Input, Select, Textarea } from '@/components/ui/input'
import { LockedInstitutionField } from '@/features/admin/components/locked-institution-field'
import { UserCoursePickerCard } from '@/features/admin/components/user-course-picker-card'
import { adminService } from '@/lib/api/services'
import type { AdminUserRow, Course, Institution } from '@/lib/api/types'

type UserFormState = {
  name: string
  email: string
  phone: string
  role: 'student' | 'instructor' | 'admin'
  institutionId: string
  courseIds: string[]
  bio: string
}

export function AdminUserForm({
  user,
  courses,
  institutions,
  defaultRole = 'student',
  defaultInstitutionId = '',
  isSuperAdmin = true,
  lockedInstitutionId,
  lockedInstitutionName,
}: {
  user?: AdminUserRow
  courses: Course[]
  institutions: Institution[]
  defaultRole?: 'student' | 'instructor' | 'admin'
  defaultInstitutionId?: string
  isSuperAdmin?: boolean
  lockedInstitutionId?: string
  lockedInstitutionName?: string
}) {
  const router = useRouter()
  const resolvedDefaultRole =
    !isSuperAdmin && defaultRole === 'admin' ? 'student' : defaultRole
  const [formState, setFormState] = useState<UserFormState>(() => ({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
    role: user?.role ?? resolvedDefaultRole,
    institutionId: lockedInstitutionId ?? user?.institutionId ?? defaultInstitutionId ?? '',
    courseIds: user?.courseIds ?? [],
    bio: user?.bio ?? '',
  }))
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const selectedCourseIdSet = useMemo(() => new Set(formState.courseIds), [formState.courseIds])

  const backHref = user ? `/admin/users/${user.id}` : '/admin/users'
  const effectiveRole = formState.role

  function toggleCourseSelection(courseId: string) {
    setFormState((prev) => {
      const exists = prev.courseIds.includes(courseId)
      return {
        ...prev,
        courseIds: exists
          ? prev.courseIds.filter((id) => id !== courseId)
          : [...prev.courseIds, courseId],
      }
    })
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')

    if (formState.role === 'admin' && !formState.institutionId) {
      setFormError('Please select a partner institution for this Institution Admin.')
      return
    }

    setSaving(true)

    try {
      const payload = {
        ...formState,
        institutionId: lockedInstitutionId ?? formState.institutionId,
        courseIds: formState.role === 'admin' ? [] : formState.courseIds,
      }
      const res = user
        ? await adminService.updateUser({ userId: user.id, ...payload })
        : await adminService.createUser(payload)
      router.push(`/admin/users/${res.data.id}`)
      router.refresh()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save user.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <FormPageHeader
        backHref={backHref}
        backLabel={user ? 'Back to User Profile' : 'Back to Users & Roles'}
        eyebrow={user ? 'Update Account' : 'Create Account'}
        title={user ? `Edit ${user.name}` : 'Add New User'}
        description="Manage account details, role, partner institution, and assigned or enrolled courses."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="space-y-4 p-6">
          <h2 className="text-base font-bold text-foreground">Account Details</h2>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="u-name" className="mb-1.5 block text-xs font-semibold">
                Full Name *
              </label>
              <Input
                id="u-name"
                value={formState.name}
                onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                placeholder="Priya Sharma"
                required
              />
            </div>
            <div>
              <label htmlFor="u-email" className="mb-1.5 block text-xs font-semibold">
                Email Address *
              </label>
              <Input
                id="u-email"
                type="email"
                value={formState.email}
                onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                placeholder="priya@learnsphere.edu"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label htmlFor="u-phone" className="mb-1.5 block text-xs font-semibold">
                Phone Number
              </label>
              <Input
                id="u-phone"
                value={formState.phone}
                onChange={(e) => setFormState((s) => ({ ...s, phone: e.target.value }))}
                placeholder="+1 (555) 234-8910"
              />
            </div>
            <div>
              <label htmlFor="u-role" className="mb-1.5 block text-xs font-semibold">
                Role
              </label>
              <Select
                id="u-role"
                value={formState.role}
                onChange={(e) =>
                  setFormState((s) => ({
                    ...s,
                    role: e.target.value as 'student' | 'instructor' | 'admin',
                  }))
                }
                className="w-full"
              >
                <option value="student">Student</option>
                <option value="instructor">Instructor</option>
                {isSuperAdmin ? (
                  <option value="admin">Admin (Institution Admin)</option>
                ) : null}
              </Select>
            </div>
            {lockedInstitutionId ? (
              <LockedInstitutionField
                institutionName={lockedInstitutionName ?? 'Assigned Institution'}
                label="Partner Institution"
              />
            ) : (
              <div>
                <label htmlFor="u-inst" className="mb-1.5 block text-xs font-semibold">
                  Partner Institution {effectiveRole === 'admin' ? '*' : ''}
                </label>
                <Select
                  id="u-inst"
                  value={formState.institutionId}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, institutionId: e.target.value }))
                  }
                  className="w-full"
                  required={effectiveRole === 'admin'}
                >
                  <option value="">
                    {effectiveRole === 'admin'
                      ? 'Select institution…'
                      : 'Unassigned / Independent'}
                  </option>
                  {institutions.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name} ({org.status})
                    </option>
                  ))}
                </Select>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="u-bio" className="mb-1.5 block text-xs font-semibold">
              Notes / Bio
            </label>
            <Textarea
              id="u-bio"
              value={formState.bio}
              onChange={(e) => setFormState((s) => ({ ...s, bio: e.target.value }))}
              placeholder="Optional cohort notes or faculty bio…"
              className="min-h-24"
            />
          </div>
        </Card>

        <UserCoursePickerCard
          role={formState.role}
          courses={courses}
          selectedCourseIds={formState.courseIds}
          selectedCourseIdSet={selectedCourseIdSet}
          onToggleCourse={toggleCourseSelection}
          onClearAll={() => setFormState((s) => ({ ...s, courseIds: [] }))}
        />

        {formError ? (
          <p className="rounded-xl border border-destructive-border bg-destructive-soft px-4 py-3 text-xs font-medium text-destructive-text">
            {formError}
          </p>
        ) : null}

        <FormActionsBar
          cancelHref={backHref}
          saving={saving}
          submitLabel={user ? 'Save Changes' : 'Create User'}
        />
      </form>
    </div>
  )
}
