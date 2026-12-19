import { notFound, redirect } from 'next/navigation'
import { AdminInstitutionDetail } from '@/features/admin/components/admin-institution-detail'
import { getAdminOverviewData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function AdminInstitutionViewPage({
  params,
}: {
  params: Promise<{ institutionId: string }>
}) {
  if (!getCurrentAdminContext().isSuperAdmin) redirect('/admin')
  const { institutionId } = await params
  const { institutions, courses, users } = getAdminOverviewData()
  const institution = institutions.find((org) => org.id === institutionId)
  if (!institution) notFound()

  return (
    <AdminInstitutionDetail
      initialInstitution={institution}
      courses={courses}
      users={users}
    />
  )
}
