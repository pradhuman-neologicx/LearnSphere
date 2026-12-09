import { AdminMastersClient } from '@/features/admin/components/admin-masters-client'
import { getAdminOverviewData } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminMastersPage() {
  const { masters } = getAdminOverviewData()
  return <AdminMastersClient initialMasters={masters} />
}
