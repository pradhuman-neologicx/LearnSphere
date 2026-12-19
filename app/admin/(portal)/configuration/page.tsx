import { redirect } from 'next/navigation'
import { AdminMastersClient } from '@/features/admin/components/admin-masters-client'
import { getAdminOverviewData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminConfigurationPage() {
  if (!getCurrentAdminContext().isSuperAdmin) redirect('/admin')
  const { masters, users } = getAdminOverviewData()
  const configItems = masters.filter((item) => item.kind !== 'instructor')
  const instructorUsers = users.filter((u) => u.role === 'instructor')

  return (
    <AdminMastersClient
      initialMasters={configItems}
      instructorSummary={{
        total: instructorUsers.length,
        active: instructorUsers.filter((u) => u.status === 'Active').length,
      }}
    />
  )
}
