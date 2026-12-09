import { InstructorAssignmentsClient } from '@/features/instructor/components/instructor-views'
import { getInstructorOverviewData } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function InstructorAssignmentsPage() {
  const data = getInstructorOverviewData()
  return <InstructorAssignmentsClient data={data} />
}
