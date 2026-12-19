import { InstructorAssignmentsManager } from '@/features/instructor/components/assignments-client'
import { getInstructorOverviewData } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function InstructorAssignmentsPage() {
  const data = getInstructorOverviewData()
  return <InstructorAssignmentsManager data={data} />
}
