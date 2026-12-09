import { AdminInstitutionsClient } from '@/features/admin/components/admin-institutions-client'
import { getAdminOverviewData } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminInstitutionsPage() {
  const { institutions } = getAdminOverviewData()
  return <AdminInstitutionsClient initialInstitutions={institutions} />
}
