import { AdminCertificatesClient } from '@/features/admin/components/admin-certificates-client'
import { getAdminOperationsData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminCertificatesPage() {
  const adminCtx = getCurrentAdminContext()
  const { certificates, courses } = getAdminOperationsData(
    adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId,
  )
  return (
    <AdminCertificatesClient
      initialCertificates={certificates}
      courses={courses}
    />
  )
}
