import { redirect } from 'next/navigation'
import { AdminSettingsClient } from '@/features/admin/components/admin-views'
import { getAdminOverviewData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminSettingsPage() {
  if (!getCurrentAdminContext().isSuperAdmin) redirect('/admin')
  const data = getAdminOverviewData()
  return <AdminSettingsClient data={data} />
}
