'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  Building2,
  GraduationCap,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import {
  DatePicker,
  formatReadableDate,
  toIsoDateString,
} from '@/components/ui/date-picker'
import { Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { LockedInstitutionField } from '@/features/admin/components/locked-institution-field'
import { adminService } from '@/lib/api/services'
import type { AdminUserRow, Course, Institution, OnlineClass } from '@/lib/api/types'
import { cn } from '@/lib/utils'

const START_TIME_OPTIONS = Array.from({ length: 29 }, (_, idx) => {
  const totalMinutes = 8 * 60 + idx * 30 // 8:00 AM .. 10:00 PM
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  const period = hours >= 12 ? 'PM' : 'AM'
  const hour12 = hours % 12 === 0 ? 12 : hours % 12
  return {
    value: String(totalMinutes),
    label: `${hour12}:${String(minutes).padStart(2, '0')} ${period}`,
  }
})

function formatMinutesAsTime(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440
  const hours = Math.floor(normalized / 60)
  const minutes = normalized % 60
  const period = hours >= 12 ? 'PM' : 'AM'
  const hour12 = hours % 12 === 0 ? 12 : hours % 12
  return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`
}

function parseStartMinutes(timeLabel?: string): string {
  if (!timeLabel) return '1020'
  const match = /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(timeLabel)
  if (!match) return '1020'
  let hours = Number(match[1])
  const mins = Number(match[2])
  const isPm = match[3].toUpperCase() === 'PM'
  if (isPm && hours !== 12) hours += 12
  if (!isPm && hours === 12) hours = 0
  return String(hours * 60 + mins)
}

function parseDurationMinutes(duration?: string): number {
  const num = Number((duration ?? '').replace(/[^\d]/g, ''))
  if ([30, 45, 60, 90, 120].includes(num)) return num
  return 60
}

function parseDateLabelToIso(dateLabel?: string): string {
  if (!dateLabel) return toIsoDateString(new Date())
  const cleaned = dateLabel.replace(/^(Today|Tomorrow)\s*·\s*/i, '').trim()
  const parsed = new Date(cleaned)
  if (Number.isNaN(parsed.getTime())) return toIsoDateString(new Date())
  return toIsoDateString(parsed)
}

const DURATION_OPTIONS = [30, 45, 60, 90, 120]

export function AdminClassForm({
  onlineClass,
  courses,
  institutions,
  instructors,
  lockedInstitutionId,
  lockedInstitutionName,
}: {
  onlineClass?: OnlineClass
  courses: Course[]
  institutions: Institution[]
  instructors: AdminUserRow[]
  lockedInstitutionId?: string
  lockedInstitutionName?: string
}) {
  const router = useRouter()
  const defaultOrgId =
    lockedInstitutionId ?? onlineClass?.institutionId ?? institutions[0]?.id ?? ''
  const [institutionId, setInstitutionId] = useState(defaultOrgId)
  const [instructorName, setInstructorName] = useState(() => {
    if (onlineClass?.instructor) return onlineClass.instructor
    const matching = instructors.find(
      (i) => i.status === 'Active' && (!defaultOrgId || i.institutionId === defaultOrgId),
    )
    return matching?.name ?? instructors[0]?.name ?? ''
  })
  const [courseId, setCourseId] = useState(() => {
    if (onlineClass?.courseId) return onlineClass.courseId
    const matching = courses.find((c) => !defaultOrgId || c.institutionId === defaultOrgId)
    return matching?.id ?? courses[0]?.id ?? ''
  })
  const [title, setTitle] = useState(onlineClass?.title ?? '')
  const [dateIso, setDateIso] = useState(() => parseDateLabelToIso(onlineClass?.dateLabel))
  const [startMinutes, setStartMinutes] = useState(() =>
    parseStartMinutes(onlineClass?.timeLabel),
  )
  const [durationMinutes, setDurationMinutes] = useState<number>(() =>
    parseDurationMinutes(onlineClass?.duration),
  )
  const [meetingUrl, setMeetingUrl] = useState(
    onlineClass?.meetingUrl ?? 'https://meet.google.com/new',
  )
  const [description, setDescription] = useState(onlineClass?.description ?? '')
  const [status, setStatus] = useState<OnlineClass['status']>(
    onlineClass?.status ?? 'upcoming',
  )
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const backHref = onlineClass ? `/admin/classes/${onlineClass.id}` : '/admin/classes'

  const formInstructors = useMemo(() => {
    if (!institutionId) return instructors
    const scoped = instructors.filter((i) => i.institutionId === institutionId)
    return scoped.length > 0 ? scoped : instructors
  }, [institutionId, instructors])

  const formCourses = useMemo(() => {
    const byInst = institutionId
      ? courses.filter((c) => c.institutionId === institutionId)
      : courses
    const byBoth = instructorName
      ? byInst.filter((c) => c.instructor.toLowerCase() === instructorName.toLowerCase())
      : byInst
    if (byBoth.length > 0) return byBoth
    if (byInst.length > 0) return byInst
    return courses
  }, [institutionId, instructorName, courses])

  const selectedOrgName =
    institutions.find((org) => org.id === institutionId)?.name ?? 'All / Independent'
  const startNum = Number(startMinutes)
  const computedTimeLabel = `${formatMinutesAsTime(startNum)} – ${formatMinutesAsTime(startNum + durationMinutes)}`
  const computedDateLabel = formatReadableDate(dateIso, true)
  const minTodayIso = onlineClass ? undefined : toIsoDateString(new Date())

  function handleInstitutionChange(nextOrgId: string) {
    setInstitutionId(nextOrgId)
    const matchingInsts = nextOrgId
      ? instructors.filter((i) => i.institutionId === nextOrgId)
      : instructors
    const nextInst = matchingInsts[0]?.name ?? instructors[0]?.name ?? ''
    setInstructorName(nextInst)

    const matchingCourses = courses.filter((c) => {
      const okOrg = !nextOrgId || c.institutionId === nextOrgId
      const okInst = !nextInst || c.instructor.toLowerCase() === nextInst.toLowerCase()
      return okOrg && okInst
    })
    const fallbackOrgCourses = nextOrgId
      ? courses.filter((c) => c.institutionId === nextOrgId)
      : courses
    setCourseId(matchingCourses[0]?.id ?? fallbackOrgCourses[0]?.id ?? courses[0]?.id ?? '')
  }

  function handleInstructorChange(nextInstName: string) {
    setInstructorName(nextInstName)
    const match = courses.find(
      (c) =>
        (!institutionId || c.institutionId === institutionId) &&
        c.instructor.toLowerCase() === nextInstName.toLowerCase(),
    )
    if (match) setCourseId(match.id)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    if (!courseId || !title.trim() || !instructorName.trim()) {
      setError('Institution/Instructor, Course, and Session Title are required.')
      return
    }
    setSaving(true)
    try {
      if (onlineClass) {
        const res = await adminService.updateClass(onlineClass.id, {
          title: title.trim(),
          institutionId: institutionId || undefined,
          instructor: instructorName.trim(),
          dateLabel: computedDateLabel,
          timeLabel: computedTimeLabel,
          duration: `${durationMinutes} min`,
          meetingUrl: meetingUrl.trim() || 'https://meet.google.com/new',
          description: description.trim() || 'Live cohort workshop and Q&A session.',
          status,
        })
        router.push(`/admin/classes/${res.data.id}`)
        router.refresh()
      } else {
        const res = await adminService.createClass({
          courseId,
          institutionId: institutionId || undefined,
          instructor: instructorName.trim(),
          title: title.trim(),
          dateLabel: computedDateLabel,
          timeLabel: computedTimeLabel,
          duration: `${durationMinutes} min`,
          meetingUrl: meetingUrl.trim() || 'https://meet.google.com/new',
          description: description.trim() || 'Live cohort workshop and Q&A session.',
        })
        router.push(`/admin/classes/${res.data.id}`)
        router.refresh()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save online class.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-3.5" />
          {onlineClass ? 'Back to Class Details' : 'Back to Online Classes'}
        </Link>
        <p className="mt-3 text-xs font-bold uppercase tracking-wider text-primary">
          {onlineClass ? 'Update Live Session' : 'Schedule Live Session'}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {onlineClass ? `Edit ${onlineClass.title}` : 'Schedule Online Class'}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Select the partner Institution, Instructor, Course, date, and time slot.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="space-y-5 p-6">
          <h2 className="text-base font-bold text-foreground">
            Institution, Instructor &amp; Course
          </h2>

          <div className="grid gap-4 md:grid-cols-3">
            {lockedInstitutionId ? (
              <LockedInstitutionField
                institutionName={lockedInstitutionName ?? 'Assigned Institution'}
                label="Institution *"
              />
            ) : (
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                  <Building2 className="size-3.5 text-primary" /> Institution *
                </label>
                <Select
                  value={institutionId}
                  onChange={(e) => handleInstitutionChange(e.target.value)}
                  className="w-full"
                >
                  <option value="">All / Independent</option>
                  {institutions.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name} ({org.status})
                    </option>
                  ))}
                </Select>
              </div>
            )}

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                <GraduationCap className="size-3.5 text-primary" /> Instructor *
              </label>
              <Select
                value={instructorName}
                onChange={(e) => handleInstructorChange(e.target.value)}
                className="w-full"
              >
                {formInstructors.map((inst) => (
                  <option key={inst.id} value={inst.name}>
                    {inst.name} ({inst.status})
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold">Course *</label>
              <Select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                disabled={Boolean(onlineClass)}
                className="w-full"
              >
                {formCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </Card>

        <Card className="space-y-5 p-6">
          <h2 className="text-base font-bold text-foreground">Session Details &amp; Schedule</h2>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold">Session Title *</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Weekly Portfolio Critique & Q&A"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold">Meeting URL</label>
              <Input
                value={meetingUrl}
                onChange={(e) => setMeetingUrl(e.target.value)}
                placeholder="https://meet.google.com/new"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold">Date</label>
              <DatePicker value={dateIso} onChange={setDateIso} minDate={minTodayIso} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold">Start Time</label>
              <Select
                value={startMinutes}
                onChange={(e) => setStartMinutes(e.target.value)}
                className="w-full"
              >
                {START_TIME_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </Select>
            </div>
            {onlineClass ? (
              <div>
                <label className="mb-1.5 block text-xs font-semibold">Status</label>
                <Select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as OnlineClass['status'])}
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
                  onClick={() => setDurationMinutes(dur)}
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
            <p className="text-xs font-semibold text-foreground">
              {selectedOrgName} · {instructorName} · {computedDateLabel} ·{' '}
              {computedTimeLabel}
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">Description / Agenda</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Topics to cover during the live workshop…"
              className="min-h-28"
            />
          </div>
        </Card>

        {error ? (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
          <Link
            href={backHref}
            className="inline-flex h-10 items-center rounded-full border border-border bg-card px-6 text-xs font-semibold text-foreground hover:bg-muted"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center rounded-full bg-primary px-7 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 disabled:opacity-60"
          >
            {saving ? 'Saving…' : onlineClass ? 'Save Changes' : 'Publish Live Class'}
          </button>
        </div>
      </form>
    </div>
  )
}
