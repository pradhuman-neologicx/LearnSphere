import { AssessmentsClient } from '@/features/student/components/assessments-client'
import { getStudentAssessmentsData } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function StudentAssessmentsPage() {
  const { assessments, history } = getStudentAssessmentsData()
  return (
    <AssessmentsClient
      initialAssessments={assessments}
      initialHistory={history}
    />
  )
}
