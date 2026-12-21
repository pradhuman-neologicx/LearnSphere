'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, CheckCircle2, Pencil } from 'lucide-react'
import {
  UserCoursesSection,
  UserProfileCard,
} from '@/features/admin/components/admin-user-detail-sections'
import { adminService } from '@/lib/api/services'
import type { AdminUserRow, AdminUserStatus, Course, Institution } from '@/lib/api/types'
import { cn } from '@/lib/utils'

export function AdminUserDetail({
  initialUser,
  courses,
  institution,
  isSuperAdmin = true,
}: {
  initialUser: AdminUserRow
  courses: Course[]
  institution?: Institution
  isSuperAdmin?: boolean
}) {
  const [user, setUser] = useState<AdminUserRow>(initialUser)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  const userCourseIdSet = new Set(user.courseIds)
  const userCourses = courses.filter((c) => userCourseIdSet.has(c.id))

  async function toggleStatus() {
    const nextStatus: AdminUserStatus = user.status === 'Active' ? 'Inactive' : 'Active'
    setBusy(true)
    try {
      const res = await adminService.updateUserStatus({ userId: user.id, status: nextStatus })
      setUser(res.data)
      setNotice(`${res.data.name} is now ${nextStatus}.`)
      window.setTimeout(() => setNotice(''), 3000)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <Link
          href="/admin/users"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-3.5" /> Back to Users &amp; Roles
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => void toggleStatus()}
            className={cn(
              'inline-flex h-9 items-center rounded-full border px-4 text-xs font-semibold transition-colors disabled:opacity-50',
              user.status === 'Active'
                ? 'border-destructive-border bg-destructive-soft text-destructive-text hover:bg-destructive-soft'
                : 'border-success-border bg-success-soft text-success-text hover:bg-success-soft',
            )}
          >
            {busy
              ? 'Updating…'
              : user.status === 'Active'
                ? 'Set Inactive'
                : 'Set Active'}
          </button>

          <Link
            href={`/admin/users/${user.id}/edit`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Pencil className="size-3.5" /> Edit User
          </Link>
        </div>
      </div>

      {notice ? (
        <div
          className="flex items-center gap-2 rounded-2xl border border-success-border bg-success-soft px-4 py-3 text-xs font-semibold text-success-text"
          role="status"
        >
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{notice}</span>
        </div>
      ) : null}

      <UserProfileCard
        user={user}
        institution={institution}
        courseCount={userCourses.length}
        isSuperAdmin={isSuperAdmin}
      />

      <UserCoursesSection
        user={user}
        userCourses={userCourses}
        institution={institution}
      />
    </div>
  )
}
