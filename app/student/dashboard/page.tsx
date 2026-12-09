import { StudentDashboardClient } from '@/features/student/components/student-dashboard-client'
import { getStudentDashboardData } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function StudentDashboardPage() {
  const initialData = getStudentDashboardData()
  return <StudentDashboardClient initialData={initialData} />
}
