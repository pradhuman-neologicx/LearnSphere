import { InstructorOverviewClient } from '@/features/instructor/components/instructor-views'
import { getInstructorOverviewData } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function InstructorOverviewPage() {
  const data = getInstructorOverviewData()
  return <InstructorOverviewClient data={data} />
}
