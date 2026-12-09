'use client'

import { useEffect, useState } from 'react'
import { Award, Bell, CalendarDays, CheckCheck, ClipboardCheck, Megaphone } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { studentService } from '@/lib/api/services'
import type { AppNotification, NotificationCategory } from '@/lib/api/types'
import { cn } from '@/lib/utils'

const CATEGORY_ICON: Record<NotificationCategory, typeof Bell> = {
  announcement: Megaphone,
  assignment: ClipboardCheck,
  class: CalendarDays,
  assessment: Bell,
  completion: Award,
}

export function NotificationsClient({
  initialNotifications,
}: {
  initialNotifications: AppNotification[]
}) {
  const [items, setItems] = useState(initialNotifications)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')

  useEffect(() => {
    studentService
      .getNotifications()
      .then((res) => setItems(res.data))
      .catch(() => {})
  }, [])

  async function toggleRead(id: string) {
    const res = await studentService.updateNotifications({ notificationId: id })
    setItems(res.data)
  }

  async function markAllRead() {
    const res = await studentService.updateNotifications({ markAllRead: true })
    setItems(res.data)
  }

  const unreadCount = items.filter((n) => !n.read).length
  const visible = filter === 'unread' ? items.filter((n) => !n.read) : items

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">Activity Feed</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Course announcements, assignment deadlines, class reminders, and completions.
          </p>
        </div>

        {unreadCount > 0 ? (
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex h-10 items-center gap-1.5 self-start rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted"
          >
            <CheckCheck className="size-4 text-primary" /> Mark all as read ({unreadCount})
          </button>
        ) : null}
      </div>

      <div className="flex gap-2">
        {(['all', 'unread'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={cn(
              'rounded-full px-4 py-1.5 text-xs font-semibold capitalize',
              filter === tab
                ? 'bg-primary text-primary-foreground'
                : 'border border-border bg-card text-muted-foreground',
            )}
          >
            {tab === 'all' ? `All (${items.length})` : `Unread (${unreadCount})`}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visible.map((note) => {
          const Icon = CATEGORY_ICON[note.category] ?? Bell
          return (
            <Card
              key={note.id}
              className={cn(
                'flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center',
                !note.read && 'border-primary/30 bg-muted/30',
              )}
            >
              <div className="flex items-start gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-primary">
                  <Icon className="size-4" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-foreground">{note.title}</h2>
                    {!note.read ? <Badge>New</Badge> : null}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {note.message}
                  </p>
                  <p className="mt-1.5 text-[11px] font-medium text-muted-foreground">
                    {note.courseTitle} · {note.timeAgo}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleRead(note.id)}
                className="shrink-0 self-start rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground hover:bg-muted sm:self-center"
              >
                {note.read ? 'Mark unread' : 'Mark read'}
              </button>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
