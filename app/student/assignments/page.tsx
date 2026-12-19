import { AssignmentsClient } from '@/features/student/components/assignments-client'
import { getStudentAssignments } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function StudentAssignmentsPage() {
  const assignments = getStudentAssignments()
  return <AssignmentsClient initialAssignments={assignments} />
}
