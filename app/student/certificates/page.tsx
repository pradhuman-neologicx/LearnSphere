import { CertificatesClient } from '@/features/student/components/certificates-client'
import { getMockDb } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function StudentCertificatesPage() {
  const db = getMockDb()
  return <CertificatesClient initialCertificates={db.certificates} />
}
