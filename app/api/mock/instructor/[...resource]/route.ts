import { getInstructorOverviewData, getMockDb } from '@/lib/mock/store'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ resource: string[] }> },
) {
  const { resource } = await params
  const path = resource.join('/')

  if (path === 'overview') {
    return Response.json({ data: getInstructorOverviewData(), mode: 'mock' })
  }

  return Response.json({ error: 'Instructor mock endpoint not found' }, { status: 404 })
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ resource: string[] }> },
) {
  const { resource } = await params
  const path = resource.join('/')
  const body = await request.json().catch(() => null)
  const db = getMockDb()

  if (path === 'classes') {
    if (!body || typeof body.title !== 'string' || typeof body.courseId !== 'string') {
      return Response.json({ error: 'Course and class title are required.' }, { status: 400 })
    }
    const course = db.courses.find((c) => c.id === body.courseId)
    const newClass = {
      id: `cls-${Date.now()}`,
      courseId: body.courseId,
      courseTitle: course?.title ?? 'LearnSphere Course',
      title: body.title,
      instructor: course?.instructor ?? 'Nadia Rahman',
      dateLabel: body.dateLabel || 'Next Week',
      timeLabel: body.timeLabel || '3:00 PM – 4:00 PM',
      duration: body.duration || '60 min',
      status: 'upcoming' as const,
      meetingUrl: body.meetingUrl || 'https://meet.google.com/new',
      description: body.description || 'Live cohort workshop and Q&A session.',
    }
    db.classes.unshift(newClass)
    return Response.json({ data: newClass, mode: 'mock' }, { status: 201 })
  }

  if (path === 'assignments/grade') {
    if (!body || typeof body.assignmentId !== 'string') {
      return Response.json({ error: 'assignmentId is required.' }, { status: 400 })
    }
    const assignment = db.assignments.find((a) => a.id === body.assignmentId)
    if (!assignment) {
      return Response.json({ error: 'Assignment not found.' }, { status: 404 })
    }
    assignment.status = 'Graded'
    assignment.marksAwarded = Number(body.marksAwarded ?? 90)
    assignment.instructorFeedback =
      typeof body.instructorFeedback === 'string' && body.instructorFeedback.trim()
        ? body.instructorFeedback
        : 'Strong work—clear structure and thoughtful application.'
    return Response.json({ data: assignment, mode: 'mock' })
  }

  return Response.json({ error: 'Instructor mock endpoint not found' }, { status: 404 })
}
