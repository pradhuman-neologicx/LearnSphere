'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { FormActionsBar } from '@/components/shared/form-actions-bar'
import { FormPageHeader } from '@/components/shared/form-page-header'
import { ClassAssignmentCard } from '@/features/admin/components/class-assignment-card'
import { ClassScheduleCard } from '@/features/admin/components/class-schedule-card'
import { adminService } from '@/lib/api/services'
import type { AdminUserRow, Course, Institution, OnlineClass } from '@/lib/api/types'
import { formatReadableDate, toIsoDateString } from '@/lib/date-utils'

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

function resolveInitialInstructor(
  onlineClass: OnlineClass | undefined,
  instructors: AdminUserRow[],
  defaultOrgId: string,
): string {
  if (onlineClass?.instructor) return onlineClass.instructor
  const matching = instructors.find(
    (i) => i.status === 'Active' && (!defaultOrgId || i.institutionId === defaultOrgId),
  )
  return matching?.name ?? instructors[0]?.name ?? ''
}

function resolveInitialCourse(
  onlineClass: OnlineClass | undefined,
  courses: Course[],
  defaultOrgId: string,
): string {
  if (onlineClass?.courseId) return onlineClass.courseId
  const matching = courses.find((c) => !defaultOrgId || c.institutionId === defaultOrgId)
  return matching?.id ?? courses[0]?.id ?? ''
}

function filterInstructorsForOrg(
  instructors: AdminUserRow[],
  institutionId: string,
): AdminUserRow[] {
  if (!institutionId) return instructors
  const scoped = instructors.filter((i) => i.institutionId === institutionId)
  return scoped.length > 0 ? scoped : instructors
}

function filterCoursesForSelection(
  courses: Course[],
  institutionId: string,
  instructorName: string,
): Course[] {
  const byInst = institutionId
    ? courses.filter((c) => c.institutionId === institutionId)
    : courses
  const byBoth = instructorName
    ? byInst.filter((c) => c.instructor.toLowerCase() === instructorName.toLowerCase())
    : byInst
  if (byBoth.length > 0) return byBoth
  if (byInst.length > 0) return byInst
  return courses
}

function resolveClassDefaults(
  onlineClass: OnlineClass | undefined,
  courses: Course[],
  institutions: Institution[],
  instructors: AdminUserRow[],
  lockedInstitutionId?: string,
) {
  const defaultOrgId =
    lockedInstitutionId ?? onlineClass?.institutionId ?? institutions[0]?.id ?? ''
  return {
    institutionId: defaultOrgId,
    instructorName: resolveInitialInstructor(onlineClass, instructors, defaultOrgId),
    courseId: resolveInitialCourse(onlineClass, courses, defaultOrgId),
    title: onlineClass?.title ?? '',
    dateIso: parseDateLabelToIso(onlineClass?.dateLabel),
    startMinutes: parseStartMinutes(onlineClass?.timeLabel),
    durationMinutes: parseDurationMinutes(onlineClass?.duration),
    meetingUrl: onlineClass?.meetingUrl ?? 'https://meet.google.com/new',
    description: onlineClass?.description ?? '',
    status: onlineClass?.status ?? ('upcoming' as OnlineClass['status']),
  }
}

function resolveClassLabels(onlineClass?: OnlineClass) {
  return {
    backHref: onlineClass ? `/admin/classes/${onlineClass.id}` : '/admin/classes',
    backLabel: onlineClass ? 'Back to Class Details' : 'Back to Online Classes',
    eyebrow: onlineClass ? 'Update Live Session' : 'Schedule Live Session',
    heading: onlineClass ? `Edit ${onlineClass.title}` : 'Schedule Online Class',
    submitLabel: onlineClass ? 'Save Changes' : 'Publish Live Class',
    minTodayIso: onlineClass ? undefined : toIsoDateString(new Date()),
  }
}

function resolveOrgChangeSelection(
  nextOrgId: string,
  instructors: AdminUserRow[],
  courses: Course[],
) {
  const matchingInsts = filterInstructorsForOrg(instructors, nextOrgId)
  const nextInst = matchingInsts[0]?.name ?? instructors[0]?.name ?? ''
  const nextCourseList = filterCoursesForSelection(courses, nextOrgId, nextInst)
  return { nextInst, nextCourseId: nextCourseList[0]?.id ?? '' }
}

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
  const defaults = resolveClassDefaults(
    onlineClass,
    courses,
    institutions,
    instructors,
    lockedInstitutionId,
  )
  const labels = resolveClassLabels(onlineClass)
  const [institutionId, setInstitutionId] = useState(defaults.institutionId)
  const [instructorName, setInstructorName] = useState(defaults.instructorName)
  const [courseId, setCourseId] = useState(defaults.courseId)
  const [title, setTitle] = useState(defaults.title)
  const [dateIso, setDateIso] = useState(defaults.dateIso)
  const [startMinutes, setStartMinutes] = useState(defaults.startMinutes)
  const [durationMinutes, setDurationMinutes] = useState<number>(defaults.durationMinutes)
  const [meetingUrl, setMeetingUrl] = useState(defaults.meetingUrl)
  const [description, setDescription] = useState(defaults.description)
  const [status, setStatus] = useState<OnlineClass['status']>(defaults.status)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const formInstructors = useMemo(
    () => filterInstructorsForOrg(instructors, institutionId),
    [institutionId, instructors],
  )

  const formCourses = useMemo(
    () => filterCoursesForSelection(courses, institutionId, instructorName),
    [institutionId, instructorName, courses],
  )

  const selectedOrgName =
    institutions.find((org) => org.id === institutionId)?.name ?? 'All / Independent'
  const startNum = Number(startMinutes)
  const computedTimeLabel = `${formatMinutesAsTime(startNum)} – ${formatMinutesAsTime(startNum + durationMinutes)}`
  const computedDateLabel = formatReadableDate(dateIso, true)

  function handleInstitutionChange(nextOrgId: string) {
    setInstitutionId(nextOrgId)
    const { nextInst, nextCourseId } = resolveOrgChangeSelection(
      nextOrgId,
      instructors,
      courses,
    )
    setInstructorName(nextInst)
    setCourseId(nextCourseId)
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
    const basePayload = {
      title: title.trim(),
      institutionId: institutionId || undefined,
      instructor: instructorName.trim(),
      dateLabel: computedDateLabel,
      timeLabel: computedTimeLabel,
      duration: `${durationMinutes} min`,
      meetingUrl: meetingUrl.trim() || 'https://meet.google.com/new',
      description: description.trim() || 'Live cohort workshop and Q&A session.',
    }
    setSaving(true)
    try {
      const res = onlineClass
        ? await adminService.updateClass(onlineClass.id, { ...basePayload, status })
        : await adminService.createClass({ ...basePayload, courseId })
      router.push(`/admin/classes/${res.data.id}`)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save online class.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <FormPageHeader
        backHref={labels.backHref}
        backLabel={labels.backLabel}
        eyebrow={labels.eyebrow}
        title={labels.heading}
        description="Select the partner Institution, Instructor, Course, date, and time slot."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <ClassAssignmentCard
          institutions={institutions}
          instructors={formInstructors}
          courses={formCourses}
          institutionId={institutionId}
          instructorName={instructorName}
          courseId={courseId}
          isEditing={Boolean(onlineClass)}
          lockedInstitutionId={lockedInstitutionId}
          lockedInstitutionName={lockedInstitutionName}
          onInstitutionChange={handleInstitutionChange}
          onInstructorChange={handleInstructorChange}
          onCourseChange={setCourseId}
        />

        <ClassScheduleCard
          isEditing={Boolean(onlineClass)}
          title={title}
          meetingUrl={meetingUrl}
          dateIso={dateIso}
          minTodayIso={labels.minTodayIso}
          startMinutes={startMinutes}
          startTimeOptions={START_TIME_OPTIONS}
          status={status}
          durationMinutes={durationMinutes}
          description={description}
          previewText={`${selectedOrgName} · ${instructorName} · ${computedDateLabel} · ${computedTimeLabel}`}
          onTitleChange={setTitle}
          onMeetingUrlChange={setMeetingUrl}
          onDateChange={setDateIso}
          onStartMinutesChange={setStartMinutes}
          onStatusChange={setStatus}
          onDurationChange={setDurationMinutes}
          onDescriptionChange={setDescription}
        />

        {error ? (
          <p className="rounded-xl border border-destructive-border bg-destructive-soft px-4 py-3 text-xs font-medium text-destructive-text">
            {error}
          </p>
        ) : null}

        <FormActionsBar
          cancelHref={labels.backHref}
          saving={saving}
          submitLabel={labels.submitLabel}
        />
      </form>
    </div>
  )
}
