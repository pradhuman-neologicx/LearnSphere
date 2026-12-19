import { notFound } from 'next/navigation'
import { AdminCertificateDetail } from '@/features/admin/components/admin-certificate-detail'
import { getAdminOperationsData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function AdminCertificateViewPage({
  params,
}: {
  params: Promise<{ certId: string }>
}) {
  const adminCtx = getCurrentAdminContext()
  const { certId } = await params
  const { certificates } = getAdminOperationsData(
    adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId,
  )
  const certificate = certificates.find((c) => c.id === certId)
  if (!certificate) notFound()

  return <AdminCertificateDetail certificate={certificate} />
}
