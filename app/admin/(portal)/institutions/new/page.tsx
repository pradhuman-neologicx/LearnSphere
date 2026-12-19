import { redirect } from 'next/navigation'
import { AdminInstitutionForm } from '@/features/admin/components/admin-institution-form'
import { getAdminOverviewData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminNewInstitutionPage() {
  if (!getCurrentAdminContext().isSuperAdmin) redirect('/admin')
  const { courses, users } = getAdminOverviewData()
  return <AdminInstitutionForm courses={courses} users={users} />
}
