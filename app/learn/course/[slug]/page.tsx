import { redirect } from 'next/navigation'

export default async function LegacyLearnCourseRedirect({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  redirect(`/student/courses/${encodeURIComponent(slug)}`)
}
