import { InstructorClassesClient } from '@/features/instructor/components/instructor-views'
import { getInstructorOverviewData } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function InstructorClassesPage() {
  const data = getInstructorOverviewData()
  return <InstructorClassesClient data={data} />
}
