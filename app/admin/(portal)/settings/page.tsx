import { AdminSettingsClient } from '@/features/admin/components/admin-views'
import { getAdminOverviewData } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminSettingsPage() {
  const data = getAdminOverviewData()
  return <AdminSettingsClient data={data} />
}
