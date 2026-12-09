import { HelpCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { getInstructorOverviewData } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function InstructorAssessmentsPage() {
  const { assessments } = getInstructorOverviewData()

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Assessment Bank</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Quizzes &amp; Assessments
        </h1>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {assessments.map((quiz) => (
          <Card key={quiz.id} className="p-6">
            <Badge variant="secondary">{quiz.courseTitle}</Badge>
            <h2 className="mt-3 text-base font-bold text-foreground">{quiz.title}</h2>
            <p className="mt-1 text-xs text-muted-foreground">{quiz.description}</p>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <HelpCircle className="size-3.5 text-primary" /> {quiz.questions.length} questions
              </span>
              <span>Pass: {quiz.passingScore}%</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
