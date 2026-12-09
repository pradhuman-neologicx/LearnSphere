import { AdminCoursesClient } from '@/features/admin/components/admin-courses-client'
import { getAdminOverviewData, getCourseMastersBundle } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminCoursesPage() {
  const { courses } = getAdminOverviewData()
  const masters = getCourseMastersBundle(true)
  return <AdminCoursesClient initialCourses={courses} initialMasters={masters} />
}
