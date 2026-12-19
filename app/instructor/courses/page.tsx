import Link from 'next/link'
import { ArrowRight, BookOpen, Layers } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { getInstructorOverviewData } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function InstructorCoursesPage() {
  const { courses, instructor } = getInstructorOverviewData()

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Curriculum</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          My Assigned Courses
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Showing only courses assigned to <strong className="text-foreground">{instructor.name}</strong> by the platform admin ({courses.length} course{courses.length === 1 ? '' : 's'}).
        </p>
      </div>

      {courses.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="size-6" />}
          title="No courses assigned yet"
          description="Once an administrator assigns courses to your instructor account, they will appear here automatically."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {courses.map((course) => (
            <Card key={course.id} className="p-6">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary">{course.category}</Badge>
                <StatusBadge status={course.status} />
              </div>
              <h2 className="mt-3 text-lg font-bold text-foreground">{course.title}</h2>
              <p className="mt-1 text-xs text-muted-foreground">{course.subtitle}</p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Layers className="size-3.5 text-primary" /> {course.modules.length} modules
                </span>
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="size-3.5 text-primary" /> {course.totalLessons} lessons
                </span>
                <span>{course.students} learners</span>
              </div>
              <div className="mt-5 border-t border-border pt-4">
                <Link
                  href={`/courses/${course.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  Inspect public syllabus <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
