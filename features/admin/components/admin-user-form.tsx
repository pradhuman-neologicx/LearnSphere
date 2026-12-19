'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Check } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input, Select, Textarea } from '@/components/ui/input'
import { LockedInstitutionField } from '@/features/admin/components/locked-institution-field'
import { adminService } from '@/lib/api/services'
import type { AdminUserRow, Course, Institution } from '@/lib/api/types'
import { cn } from '@/lib/utils'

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
      if (user) {
        const res = await adminService.updateUser({
          userId: user.id,
          ...payload,
        })
        router.push(`/admin/users/${res.data.id}`)
        router.refresh()
      } else {
        const res = await adminService.createUser(payload)
        router.push(`/admin/users/${res.data.id}`)
        router.refresh()
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save user.')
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
          {user ? 'Back to User Profile' : 'Back to Users & Roles'}
        </Link>
        <p className="mt-3 text-xs font-bold uppercase tracking-wider text-primary">
          {user ? 'Update Account' : 'Create Account'}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {user ? `Edit ${user.name}` : 'Add New User'}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage account details, role, partner institution, and assigned or enrolled courses.
        </p>
      </div>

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

        {formState.role === 'admin' ? (
          <Card className="space-y-2 p-6">
            <h2 className="text-base font-bold text-foreground">Institution Admin Permissions</h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              This account logs in at{' '}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
                /admin/login
              </code>{' '}
              with the role label <strong className="text-foreground">Admin</strong> (demo
              password:{' '}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
                learnsphere-admin
              </code>
              ). They can manage users, courses, online classes, assignments, assessments, and
              certificates strictly inside their selected institution — with no access to
              Institutions, Configuration, or Settings &amp; API.
            </p>
          </Card>
        ) : (
        <Card className="space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-foreground">
                {formState.role === 'instructor'
                  ? 'Assign Courses (Single or Multiple)'
                  : 'Enrol in Courses (Single or Multiple)'}
              </h2>
              <p className="text-xs text-muted-foreground">
                {formState.courseIds.length} selected
              </p>
            </div>
            {formState.courseIds.length > 0 ? (
              <button
                type="button"
                onClick={() => setFormState((s) => ({ ...s, courseIds: [] }))}
                className="text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                Clear All
              </button>
            ) : null}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => {
              const selected = formState.courseIds.includes(course.id)
              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => toggleCourseSelection(course.id)}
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
                      {course.category} · {course.level}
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
        )}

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
            {saving ? 'Saving…' : user ? 'Save Changes' : 'Create User'}
          </button>
        </div>
      </form>
    </div>
  )
}
