import { AdminOverviewClient } from '@/features/admin/components/admin-views'
import { getAdminOverviewData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminOverviewPage() {
  const adminContext = getCurrentAdminContext()
  const data = getAdminOverviewData(
    adminContext.isSuperAdmin ? undefined : adminContext.institutionId,
  )
  return <AdminOverviewClient data={data} adminContext={adminContext} />
}
