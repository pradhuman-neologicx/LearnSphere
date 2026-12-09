import { AssessmentsClient } from '@/features/student/components/assessments-client'
import { getMockDb } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function StudentAssessmentsPage() {
  const db = getMockDb()
  return (
    <AssessmentsClient
      initialAssessments={db.assessments}
      initialHistory={db.assessmentHistory}
    />
  )
}
