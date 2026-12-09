'use client'

import { useEffect, useState } from 'react'
import { CalendarDays, Clock3, ExternalLink, Users, Video } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { studentService } from '@/lib/api/services'
import type { OnlineClass } from '@/lib/api/types'
import { cn } from '@/lib/utils'

export function ClassesClient({ initialClasses }: { initialClasses: OnlineClass[] }) {
  const [classes, setClasses] = useState(initialClasses)
  const [tab, setTab] = useState<'upcoming' | 'completed'>('upcoming')

  useEffect(() => {
    studentService
      .getClasses()
      .then((res) => setClasses(res.data))
      .catch(() => {})
  }, [])

  const visible = classes.filter((c) => c.status === tab)

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Live Sessions</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Online Classes
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Join upcoming live classes via meeting link or review your completed workshops.
        </p>
      </div>

      <div className="flex gap-2">
        {(['upcoming', 'completed'] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={cn(
              'rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition-colors',
              tab === item
                ? 'bg-primary text-primary-foreground'
                : 'border border-border bg-card text-muted-foreground hover:text-foreground',
            )}
          >
            {item} ({classes.filter((c) => c.status === item).length})
          </button>
        ))}
      </div>

      {visible.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2">
          {visible.map((cls) => (
            <Card key={cls.id} className="flex flex-col p-6">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary">{cls.courseTitle}</Badge>
                <StatusBadge status={cls.status} />
              </div>

              <h2 className="mt-3 text-lg font-bold text-foreground">{cls.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {cls.description}
              </p>

              <div className="mt-4 space-y-2 rounded-xl bg-muted/50 p-3.5 text-xs text-foreground">
                <p className="flex items-center gap-2">
                  <CalendarDays className="size-3.5 text-primary" />
                  <span>
                    {cls.dateLabel} · {cls.timeLabel}
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock3 className="size-3.5 text-primary" />
                  <span>Duration: {cls.duration}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Users className="size-3.5 text-primary" />
                  <span>Instructor: {cls.instructor}</span>
                </p>
              </div>

              <div className="mt-5 pt-2">
                {cls.status === 'upcoming' ? (
                  <a
                    href={cls.meetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    <Video className="size-4" /> Join Online Class <ExternalLink className="size-3.5" />
                  </a>
                ) : (
                  <span className="inline-flex h-10 w-full items-center justify-center rounded-full border border-border bg-muted/40 text-xs font-semibold text-muted-foreground">
                    Session Completed
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Video className="size-6" />}
          title={`No ${tab} classes`}
          description="Check back later for newly scheduled instructor workshops."
        />
      )}
    </div>
  )
}
