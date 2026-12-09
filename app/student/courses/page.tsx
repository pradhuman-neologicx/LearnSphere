import { MyCoursesClient } from '@/features/student/components/my-courses-client'
import { getStudentDashboardData } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function StudentCoursesPage() {
  const { enrolledCourses } = getStudentDashboardData()
  return <MyCoursesClient initialItems={enrolledCourses} />
}
