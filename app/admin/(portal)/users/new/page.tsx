import { AdminUserForm } from '@/features/admin/components/admin-user-form'
import { getAdminOverviewData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function AdminNewUserPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; institution?: string }>
}) {
  const adminCtx = getCurrentAdminContext()
  const { role, institution } = await searchParams
  const defaultRole =
    role === 'admin' && adminCtx.isSuperAdmin
      ? 'admin'
      : role === 'instructor'
        ? 'instructor'
        : 'student'
  const { courses, institutions } = getAdminOverviewData(
    adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId,
  )

  return (
    <AdminUserForm
      courses={courses}
      institutions={institutions}
      defaultRole={defaultRole}
      defaultInstitutionId={
        adminCtx.isSuperAdmin ? institution?.trim() ?? '' : adminCtx.institutionId
      }
      isSuperAdmin={adminCtx.isSuperAdmin}
      lockedInstitutionId={adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId}
      lockedInstitutionName={adminCtx.isSuperAdmin ? undefined : adminCtx.institutionName}
    />
  )
}
