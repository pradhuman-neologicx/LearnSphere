import { notFound } from 'next/navigation'
import { CourseLearningClient } from '@/features/student/components/course-learning-client'
import { getMockDb } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function StudentCourseLearningPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const db = getMockDb()
  const course = db.courses.find((c) => c.slug === slug)
  if (!course) notFound()

  const enrollment = db.enrollments.find((e) => e.courseId === course.id) ?? null
  return <CourseLearningClient initialCourse={course} initialEnrollment={enrollment} />
}
