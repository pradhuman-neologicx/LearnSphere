import {
  createInstructorAssessment,
  createInstructorAssignment,
  deleteInstructorAssessment,
  deleteInstructorAssignment,
  getInstructorOverviewData,
  getMockDb,
  gradeAssignmentSubmission,
  updateInstructorAssessment,
} from '@/lib/mock/store'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ resource: string[] }> },
) {
  const { resource } = await params
  const path = resource.join('/')

  if (path === 'overview') {
    return Response.json({ data: getInstructorOverviewData(), mode: 'mock' })
  }

  if (path === 'assignments') {
    const overview = getInstructorOverviewData()
    return Response.json({ data: overview.assignments, mode: 'mock' })
  }

  if (path === 'assessments') {
    const overview = getInstructorOverviewData()
    return Response.json({
      data: { assessments: overview.assessments, history: overview.assessmentHistory },
      mode: 'mock',
    })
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
    const overview = getInstructorOverviewData()
    const course = overview.courses.find((c) => c.id === body.courseId)
    if (!course) {
      return Response.json(
        { error: 'You can only schedule classes for courses assigned to you.' },
        { status: 403 },
      )
    }
    const newClass = {
      id: `cls-${Date.now()}`,
      courseId: body.courseId,
      courseTitle: course.title,
      title: body.title,
      instructor: overview.instructor.name,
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

  if (path === 'assignments') {
    if (
      !body ||
      typeof body.courseId !== 'string' ||
      typeof body.title !== 'string' ||
      !body.title.trim() ||
      typeof body.instructions !== 'string' ||
      !body.instructions.trim()
    ) {
      return Response.json(
        { error: 'Course, title, and description/instructions are required.' },
        { status: 400 },
      )
    }
    const overview = getInstructorOverviewData()
    if (!overview.courses.some((c) => c.id === body.courseId)) {
      return Response.json(
        { error: 'You can only create assignments for courses assigned to you.' },
        { status: 403 },
      )
    }
    const studentIds = Array.isArray(body.studentIds)
      ? body.studentIds.filter((id: unknown): id is string => typeof id === 'string')
      : []
    if (studentIds.length === 0) {
      return Response.json(
        { error: 'Please select at least one student to assign this work to.' },
        { status: 400 },
      )
    }
    const created = createInstructorAssignment({
      courseId: body.courseId,
      title: body.title,
      instructions: body.instructions,
      dueDate: typeof body.dueDate === 'string' ? body.dueDate : 'TBD',
      maxMarks: Number(body.maxMarks ?? 100),
      studentIds,
      assignedBy: overview.instructor.name,
    })
    if (!created) {
      return Response.json(
        { error: 'Invalid course or selected student list.' },
        { status: 400 },
      )
    }
    return Response.json({ data: created, mode: 'mock' }, { status: 201 })
  }

  if (path === 'assessments') {
    if (
      !body ||
      typeof body.courseId !== 'string' ||
      typeof body.title !== 'string' ||
      !body.title.trim() ||
      typeof body.description !== 'string' ||
      !body.description.trim()
    ) {
      return Response.json(
        { error: 'Course, title, and description are required.' },
        { status: 400 },
      )
    }
    const overview = getInstructorOverviewData()
    if (!overview.courses.some((c) => c.id === body.courseId)) {
      return Response.json(
        { error: 'You can only create assessments for courses assigned to you.' },
        { status: 403 },
      )
    }
    const result = createInstructorAssessment({
      courseId: body.courseId,
      title: body.title,
      description: body.description,
      durationMinutes: Number(body.durationMinutes ?? 10),
      passingScore: Number(body.passingScore ?? 70),
      studentIds: Array.isArray(body.studentIds) ? body.studentIds : [],
      questions: Array.isArray(body.questions) ? body.questions : [],
    })
    if ('error' in result) {
      return Response.json({ error: result.error }, { status: result.status })
    }
    return Response.json({ data: result, mode: 'mock' }, { status: 201 })
  }

  if (path === 'assignments/grade') {
    if (!body || typeof body.assignmentId !== 'string') {
      return Response.json({ error: 'assignmentId is required.' }, { status: 400 })
    }
    const result = gradeAssignmentSubmission({
      assignmentId: body.assignmentId,
      submissionId: typeof body.submissionId === 'string' ? body.submissionId : undefined,
      marksAwarded: Number(body.marksAwarded),
      instructorFeedback:
        typeof body.instructorFeedback === 'string' ? body.instructorFeedback : '',
    })
    if ('error' in result) {
      return Response.json({ error: result.error }, { status: result.status })
    }
    return Response.json({ data: result.assignment, mode: 'mock' })
  }

  return Response.json({ error: 'Instructor mock endpoint not found' }, { status: 404 })
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ resource: string[] }> },
) {
  const [{ resource }, body] = await Promise.all([
    params,
    request.json().catch(() => null),
  ])

  if (resource[0] === 'assessments' && resource[1]) {
    if (!body || typeof body.title !== 'string' || !body.title.trim()) {
      return Response.json({ error: 'Assessment title is required.' }, { status: 400 })
    }
    const result = updateInstructorAssessment(decodeURIComponent(resource[1]), {
      courseId: String(body.courseId ?? ''),
      title: body.title,
      description: String(body.description ?? ''),
      durationMinutes: Number(body.durationMinutes ?? 10),
      passingScore: Number(body.passingScore ?? 70),
      studentIds: Array.isArray(body.studentIds) ? body.studentIds : [],
      questions: Array.isArray(body.questions) ? body.questions : [],
    })
    if ('error' in result) {
      return Response.json({ error: result.error }, { status: result.status })
    }
    return Response.json({ data: result, mode: 'mock' })
  }

  return Response.json({ error: 'Instructor mock endpoint not found' }, { status: 404 })
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ resource: string[] }> },
) {
  const { resource } = await params
  if (resource[0] === 'assignments' && resource[1]) {
    const deleted = deleteInstructorAssignment(decodeURIComponent(resource[1]))
    if (!deleted) {
      return Response.json({ error: 'Assignment not found.' }, { status: 404 })
    }
    return Response.json({ data: { deleted: true }, mode: 'mock' })
  }
  if (resource[0] === 'assessments' && resource[1]) {
    const deleted = deleteInstructorAssessment(decodeURIComponent(resource[1]))
    if (!deleted) {
      return Response.json({ error: 'Assessment not found.' }, { status: 404 })
    }
    return Response.json({ data: { deleted: true }, mode: 'mock' })
  }
  return Response.json({ error: 'Instructor mock endpoint not found' }, { status: 404 })
}
