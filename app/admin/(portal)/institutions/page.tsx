import { redirect } from 'next/navigation'
import { AdminInstitutionsClient } from '@/features/admin/components/admin-institutions-client'
import { getAdminOverviewData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminInstitutionsPage() {
  if (!getCurrentAdminContext().isSuperAdmin) redirect('/admin')
  const { institutions, courses, users } = getAdminOverviewData()
  return (
    <AdminInstitutionsClient
      initialInstitutions={institutions}
      initialCourses={courses}
      initialUsers={users}
    />
  )
}
