import { InstructorAssessmentsManager } from '@/features/instructor/components/assessments-client'
import { getInstructorOverviewData } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function InstructorAssessmentsPage() {
  const data = getInstructorOverviewData()
  return <InstructorAssessmentsManager data={data} />
}
