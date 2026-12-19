import { notFound } from 'next/navigation'
import { AdminCertificateForm } from '@/features/admin/components/admin-certificate-form'
import { getAdminOperationsData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function AdminCertificateEditPage({
  params,
}: {
  params: Promise<{ certId: string }>
}) {
  const adminCtx = getCurrentAdminContext()
  const scopeInstId = adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId
  const { certId } = await params
  const { certificates, courses, institutions, students } =
    getAdminOperationsData(scopeInstId)
  const certificate = certificates.find((c) => c.id === certId)
  if (!certificate) notFound()

  return (
    <AdminCertificateForm
      certificate={certificate}
      courses={courses}
      institutions={institutions}
      students={students}
      lockedInstitutionId={scopeInstId}
      lockedInstitutionName={adminCtx.isSuperAdmin ? undefined : adminCtx.institutionName}
    />
  )
}
