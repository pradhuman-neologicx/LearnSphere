import { AdminUsersClient } from '@/features/admin/components/admin-users-client'
import { getAdminOverviewData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; institution?: string }>
}) {
  const adminCtx = getCurrentAdminContext()
  const { role, institution } = await searchParams
  const initialRoleFilter =
    role === 'instructor' || role === 'student' || (role === 'admin' && adminCtx.isSuperAdmin)
      ? role
      : 'all'
  const initialInstitutionFilter = adminCtx.isSuperAdmin
    ? institution?.trim() || 'all'
    : adminCtx.institutionId ?? 'all'
  const { users, courses, institutions } = getAdminOverviewData(
    adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId,
  )
  return (
    <AdminUsersClient
      initialUsers={users}
      availableCourses={courses}
      institutions={institutions}
      initialRoleFilter={initialRoleFilter}
      initialInstitutionFilter={initialInstitutionFilter}
      isSuperAdmin={adminCtx.isSuperAdmin}
      scopedInstitutionName={adminCtx.institutionName}
    />
  )
}
