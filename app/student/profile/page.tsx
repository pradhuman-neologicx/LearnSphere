import { ProfileClient } from '@/features/student/components/profile-client'
import { getMockDb } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function StudentProfilePage() {
  const db = getMockDb()
  return <ProfileClient initialProfile={db.studentProfile} />
}
