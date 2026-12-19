import { Users } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { getInstructorOverviewData } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function InstructorStudentsPage() {
  const { students, instructor } = getInstructorOverviewData()

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Cohort Roster</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Enrolled Students
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Showing only active learners enrolled in courses assigned to{' '}
          <strong className="text-foreground">{instructor.name}</strong> ({students.length} student
          {students.length === 1 ? '' : 's'}).
        </p>
      </div>

      {students.length === 0 ? (
        <EmptyState
          icon={<Users className="size-6" />}
          title="No students enrolled yet"
          description="Learners enrolled in your assigned courses will appear here automatically."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/60 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-semibold">Student</th>
                  <th className="px-5 py-3 font-semibold">Enrolled Course(s)</th>
                  <th className="px-5 py-3 font-semibold">Progress</th>
                  <th className="px-5 py-3 font-semibold">Avg Score</th>
                  <th className="px-5 py-3 font-semibold">Last Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-muted/30">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-foreground">{student.name}</p>
                      <p className="text-xs text-muted-foreground">{student.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted-foreground">
                      {student.courseTitle}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex w-36 items-center gap-2">
                        <Progress value={student.progressPercent} />
                        <span className="text-xs font-semibold">{student.progressPercent}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-bold text-foreground">
                      {student.averageScore}%
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted-foreground">
                      {student.lastActive}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
