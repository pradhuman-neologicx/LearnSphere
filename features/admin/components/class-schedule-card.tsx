'use client'

import { Card } from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'
import { Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import type { OnlineClass } from '@/lib/api/types'
import { cn } from '@/lib/utils'

const DURATION_OPTIONS = [30, 45, 60, 90, 120]

export function ClassScheduleCard({
  isEditing,
  title,
  meetingUrl,
  dateIso,
  minTodayIso,
  startMinutes,
  startTimeOptions,
  status,
  durationMinutes,
  description,
  previewText,
  onTitleChange,
  onMeetingUrlChange,
  onDateChange,
  onStartMinutesChange,
  onStatusChange,
  onDurationChange,
  onDescriptionChange,
}: {
  isEditing: boolean
  title: string
  meetingUrl: string
  dateIso: string
  minTodayIso?: string
  startMinutes: string
  startTimeOptions: Array<{ value: string; label: string }>
  status: OnlineClass['status']
  durationMinutes: number
  description: string
  previewText: string
  onTitleChange: (val: string) => void
  onMeetingUrlChange: (val: string) => void
  onDateChange: (val: string) => void
  onStartMinutesChange: (val: string) => void
  onStatusChange: (val: OnlineClass['status']) => void
  onDurationChange: (val: number) => void
  onDescriptionChange: (val: string) => void
}) {
  return (
    <Card className="space-y-5 p-6">
      <h2 className="text-base font-bold text-foreground">Session Details &amp; Schedule</h2>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="cls-title" className="mb-1.5 block text-xs font-semibold">
            Session Title *
          </label>
          <Input
            id="cls-title"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Weekly Portfolio Critique & Q&A"
            required
          />
        </div>
        <div>
          <label htmlFor="cls-url" className="mb-1.5 block text-xs font-semibold">
            Meeting URL
          </label>
          <Input
            id="cls-url"
            value={meetingUrl}
            onChange={(e) => onMeetingUrlChange(e.target.value)}
            placeholder="https://meet.google.com/new"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label htmlFor="cls-date" className="mb-1.5 block text-xs font-semibold">
            Date
          </label>
          <DatePicker
            id="cls-date"
            value={dateIso}
            onChange={onDateChange}
            minDate={minTodayIso}
          />
        </div>
        <div>
          <label htmlFor="cls-start" className="mb-1.5 block text-xs font-semibold">
            Start Time
          </label>
          <Select
            id="cls-start"
            value={startMinutes}
            onChange={(e) => onStartMinutesChange(e.target.value)}
            className="w-full"
          >
            {startTimeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>
        {isEditing ? (
          <div>
            <label htmlFor="cls-status" className="mb-1.5 block text-xs font-semibold">
              Status
            </label>
            <Select
              id="cls-status"
              value={status}
              onChange={(e) => onStatusChange(e.target.value as OnlineClass['status'])}
              className="w-full"
            >
              <option value="upcoming">Upcoming</option>
              <option value="completed">Completed</option>
            </Select>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-semibold text-muted-foreground">
            Duration:
          </span>
          {DURATION_OPTIONS.map((dur) => (
            <button
              key={dur}
              type="button"
              onClick={() => onDurationChange(dur)}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                durationMinutes === dur
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-border bg-card text-foreground hover:bg-muted',
              )}
            >
              {dur} min
            </button>
          ))}
        </div>
        <p className="text-xs font-semibold text-foreground">{previewText}</p>
      </div>

      <div>
        <label htmlFor="cls-desc" className="mb-1.5 block text-xs font-semibold">
          Description / Agenda
        </label>
        <Textarea
          id="cls-desc"
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Topics to cover during the live workshop…"
          className="min-h-28"
        />
      </div>
    </Card>
  )
}
