import { notFound } from 'next/navigation'
import { AdminCourseDetail } from '@/features/admin/components/admin-course-detail'
import {
  getAdminOverviewData,
  getCourseMastersBundle,
  getCurrentAdminContext,
} from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function AdminCourseViewPage({
  params,
}: {
  params: Promise<{ courseId: string }>
}) {
  const adminCtx = getCurrentAdminContext()
  const { courseId } = await params
  const { courses } = getAdminOverviewData(
    adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId,
  )
  const course = courses.find((c) => c.id === courseId)
  if (!course) notFound()

  const masters = getCourseMastersBundle(false)
  const instructorBio = masters.instructors.find(
    (inst) => inst.id === course.instructorId,
  )?.bio

  return (
    <AdminCourseDetail
      initialCourse={course}
      instructorBio={instructorBio}
      isSuperAdmin={adminCtx.isSuperAdmin}
    />
  )
}
