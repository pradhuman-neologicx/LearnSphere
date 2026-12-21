import { Award } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type { Course } from '@/lib/api/types'

export function CertificatePreviewCard({
  certificateNumber,
  studentName,
  selectedCourse,
  readableDate,
  gradeLabel,
}: {
  certificateNumber?: string
  studentName: string
  selectedCourse?: Course
  readableDate: string
  gradeLabel: string
}) {
  return (
    <Card className="overflow-hidden border-primary/25">
      <div className="bg-gradient-to-br from-abyss-royal via-abyss-deep to-abyss p-6 text-on-abyss">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-accent">
            <Award className="size-3.5" /> Live Preview
          </span>
          <span className="rounded-full bg-on-abyss/15 px-2.5 py-0.5 font-mono text-[10px] text-on-abyss">
            {certificateNumber ?? 'AUTO-GENERATED'}
          </span>
        </div>
        <p className="mt-6 text-xs text-on-abyss-muted">Awarded to</p>
        <h3 className="text-2xl font-bold">{studentName || 'Student Name'}</h3>
        <p className="mt-3 text-xs text-on-abyss-muted">For completing</p>
        <p className="text-lg font-semibold">
          {selectedCourse?.title ?? 'Select a course'}
        </p>
      </div>
      <div className="space-y-1.5 p-5 text-xs text-muted-foreground">
        <p>
          Instructor:{' '}
          <strong className="text-foreground">{selectedCourse?.instructor ?? '—'}</strong>
        </p>
        <p className="flex flex-wrap items-center gap-1.5">
          Issued {readableDate} <Badge variant="success">{gradeLabel}</Badge>
        </p>
      </div>
    </Card>
  )
}
