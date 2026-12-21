'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Building2, Clock3, Eye, Pencil } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Select } from '@/components/ui/select'
import type { Course } from '@/lib/api/types'

export function AdminCoursesTable({
  courses,
  onUpdateStatus,
}: {
  courses: Course[]
  onUpdateStatus: (courseId: string, status: Course['status']) => void
}) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/60 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Course</th>
              <th className="px-5 py-3.5 font-semibold">Instructor</th>
              <th className="px-5 py-3.5 font-semibold">Level &amp; Duration</th>
              <th className="px-5 py-3.5 font-semibold">Pricing</th>
              <th className="px-5 py-3.5 font-semibold">Status</th>
              <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {courses.map((course) => (
              <tr key={course.id} className="hover:bg-muted/30">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3.5">
                    <div className="relative h-12 w-18 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                      <Image
                        src={course.image}
                        alt={course.title}
                        fill
                        sizes="72px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <Link
                        href={`/admin/courses/${course.id}`}
                        className="truncate font-semibold text-foreground hover:text-primary"
                      >
                        {course.title}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">
                        {course.category} · {course.modules.length}{' '}
                        {course.modules.length === 1 ? 'module' : 'modules'} ·{' '}
                        {course.totalLessons}{' '}
                        {course.totalLessons === 1 ? 'lesson' : 'lessons'}
                      </p>
                      {course.institutionName ? (
                        <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] font-medium text-primary">
                          <Building2 className="size-3 shrink-0" />
                          <span className="truncate">{course.institutionName}</span>
                        </p>
                      ) : null}
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <p className="text-xs font-semibold text-foreground">
                    {course.instructor}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {course.instructorTitle}
                  </p>
                </td>
                <td className="px-5 py-4 text-xs">
                  <Badge variant="outline">{course.level}</Badge>
                  <p className="mt-1 flex items-center gap-1 text-muted-foreground">
                    <Clock3 className="size-3" /> {course.duration}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <Badge variant={course.isFree ? 'success' : 'secondary'}>
                    {course.priceLabel}
                  </Badge>
                </td>
                <td className="px-5 py-4">
                  <Select
                    value={course.status}
                    onChange={(e) =>
                      onUpdateStatus(course.id, e.target.value as Course['status'])
                    }
                    aria-label={`Change status for ${course.title}`}
                    className="h-8 rounded-full px-3 py-1 text-xs"
                  >
                    <option value="published">Published</option>
                    <option value="review">In Review</option>
                    <option value="draft">Draft</option>
                  </Select>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/admin/courses/${course.id}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                    >
                      <Eye className="size-3.5 text-primary" /> View
                    </Link>
                    <Link
                      href={`/admin/courses/${course.id}/edit`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                    >
                      <Pencil className="size-3.5 text-muted-foreground" /> Edit
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
