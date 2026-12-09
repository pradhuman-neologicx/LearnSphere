import { AssignmentsClient } from '@/features/student/components/assignments-client'
import { getMockDb } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function StudentAssignmentsPage() {
  const db = getMockDb()
  return <AssignmentsClient initialAssignments={db.assignments} />
}
