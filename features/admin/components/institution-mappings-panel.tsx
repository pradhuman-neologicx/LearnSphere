import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type { AdminUserRow, Course, Institution } from '@/lib/api/types'

export function InstitutionMappingsPanel({
  org,
  orgCourses,
  orgInstructors,
  orgStudents,
  orgAdmins,
}: {
  org: Institution
  orgCourses: Course[]
  orgInstructors: AdminUserRow[]
  orgStudents: AdminUserRow[]
  orgAdmins: AdminUserRow[]
}) {
  return (
    <>
      <Card className="p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
            <BookOpen className="size-4 text-primary" /> Mapped Courses ({orgCourses.length})
          </h2>
          <Link
            href={`/admin/courses?institution=${org.id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            View in Courses <ArrowRight className="size-3.5" />
          </Link>
        </div>

        {orgCourses.length > 0 ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {orgCourses.map((course) => (
              <Link
                key={course.id}
                href={`/admin/courses/${course.id}`}
                className="rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline">{course.level}</Badge>
                  <StatusBadge status={course.status} />
                </div>
                <p className="mt-2.5 text-sm font-bold text-foreground">{course.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {course.instructor} · {course.duration}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-xs text-muted-foreground">
            No courses mapped yet. Click Edit Institution to assign courses.
          </p>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
              <GraduationCap className="size-4 text-primary" /> Instructors (
              {orgInstructors.length})
            </h2>
            <Link
              href={`/admin/users?role=instructor&institution=${org.id}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Open List <ArrowRight className="size-3.5" />
            </Link>
          </div>
          {orgInstructors.length > 0 ? (
            <div className="mt-4 divide-y divide-border rounded-xl border border-border">
              {orgInstructors.map((inst) => (
                <Link
                  key={inst.id}
                  href={`/admin/users/${inst.id}`}
                  className="flex items-center justify-between gap-3 p-3.5 text-xs transition-colors hover:bg-muted/40"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{inst.name}</p>
                    <p className="truncate text-muted-foreground">{inst.email}</p>
                  </div>
                  <StatusBadge status={inst.status} />
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-muted-foreground">No instructors mapped yet.</p>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
              <Users className="size-4 text-primary" /> Students ({orgStudents.length})
            </h2>
            <Link
              href={`/admin/users?role=student&institution=${org.id}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Open List <ArrowRight className="size-3.5" />
            </Link>
          </div>
          {orgStudents.length > 0 ? (
            <div className="mt-4 divide-y divide-border rounded-xl border border-border">
              {orgStudents.map((student) => (
                <Link
                  key={student.id}
                  href={`/admin/users/${student.id}`}
                  className="flex items-center justify-between gap-3 p-3.5 text-xs transition-colors hover:bg-muted/40"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{student.name}</p>
                    <p className="truncate text-muted-foreground">{student.email}</p>
                  </div>
                  <StatusBadge status={student.status} />
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-muted-foreground">No students mapped yet.</p>
          )}
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
              <ShieldCheck className="size-4 text-primary" /> Institution Admins (
              {orgAdmins.length})
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Scoped admins who can manage only {org.name}&apos;s users, courses, classes,
              assignments, assessments, and certificates.
            </p>
          </div>
          <Link
            href={`/admin/users/new?role=admin&institution=${org.id}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            + Create Institution Admin
          </Link>
        </div>
        {orgAdmins.length > 0 ? (
          <div className="mt-4 divide-y divide-border rounded-xl border border-border">
            {orgAdmins.map((admin) => (
              <Link
                key={admin.id}
                href={`/admin/users/${admin.id}`}
                className="flex items-center justify-between gap-3 p-3.5 text-xs transition-colors hover:bg-muted/40"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{admin.name}</p>
                  <p className="truncate text-muted-foreground">{admin.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">Admin</Badge>
                  <StatusBadge status={admin.status} />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-xs text-muted-foreground">
            No institution admin assigned yet. Click &ldquo;+ Create Institution Admin&rdquo; to
            provision one.
          </p>
        )}
      </Card>
    </>
  )
}
