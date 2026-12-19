import { notFound, redirect } from 'next/navigation'
import { AdminInstitutionForm } from '@/features/admin/components/admin-institution-form'
import { getAdminOverviewData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function AdminInstitutionEditPage({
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
    <AdminInstitutionForm
      institution={institution}
      courses={courses}
      users={users}
    />
  )
}
