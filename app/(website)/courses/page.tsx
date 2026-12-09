import { CoursesCatalogClient } from '@/features/website/components/courses-catalog-client'
import { PageHero } from '@/features/website/components/page-hero'
import { getCourseMastersBundle, getMockDb } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function WebsiteCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category } = await searchParams
  const initialCategory = category || 'All'
  const db = getMockDb()
  const published = db.courses.filter((c) => c.status === 'published')
  const masters = getCourseMastersBundle(true)

  return (
    <>
      <PageHero
        badge="Course Catalog"
        title="Find a course tailored to your goals."
        description="Search by topic or instructor, filter by difficulty level, and explore both free and paid programmes."
      />

      <section className="pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <CoursesCatalogClient
            initialCourses={published}
            initialCategory={initialCategory}
            initialCategories={masters.categories.map((c) => c.name)}
            initialLevels={masters.levels.map((l) => l.name)}
          />
        </div>
      </section>
    </>
  )
}
