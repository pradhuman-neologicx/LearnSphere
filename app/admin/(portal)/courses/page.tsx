import { AdminCoursesClient } from '@/features/admin/components/admin-courses-client'
import {
  getAdminOverviewData,
  getCourseMastersBundle,
  getCurrentAdminContext,
} from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function AdminCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ institution?: string }>
}) {
  const adminCtx = getCurrentAdminContext()
  const { institution } = await searchParams
  const initialInstitutionFilter = adminCtx.isSuperAdmin
    ? institution?.trim() || 'all'
    : adminCtx.institutionId ?? 'all'
  const { courses, institutions } = getAdminOverviewData(
    adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId,
  )
  const masters = getCourseMastersBundle(true)
  return (
    <AdminCoursesClient
      initialCourses={courses}
      initialMasters={masters}
      institutions={institutions}
      initialInstitutionFilter={initialInstitutionFilter}
      isSuperAdmin={adminCtx.isSuperAdmin}
      scopedInstitutionName={adminCtx.institutionName}
    />
  )
}
