import {
  enrollStudentInCourse,
  getMockDb,
  getStudentAssessmentsData,
  getStudentAssignments,
  getStudentDashboardData,
  storeAssignmentFile,
  submitStudentAssessment,
  submitStudentAssignment,
  updateStudentLessonProgress,
} from '@/lib/mock/store'

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024 // 10 MB

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ resource: string[] }> },
) {
  const { resource } = await params
  const path = resource.join('/')
  const db = getMockDb()

  if (path === 'dashboard') {
    return Response.json({ data: getStudentDashboardData(), mode: 'mock' })
  }

  if (path === 'courses') {
    const list = db.enrollments
      .map((enrollment) => {
        const course = db.courses.find((c) => c.id === enrollment.courseId)
        return course ? { course, enrollment } : null
      })
      .filter(Boolean)
    return Response.json({ data: list, mode: 'mock' })
  }

  if (resource[0] === 'courses' && resource[1]) {
    const slug = decodeURIComponent(resource[1])
    const course = db.courses.find((c) => c.slug === slug)
    if (!course) {
      return Response.json({ error: 'Course not found' }, { status: 404 })
    }
    const enrollment = db.enrollments.find((e) => e.courseId === course.id) ?? null
    return Response.json({
      data: { course, enrollment, isEnrolled: Boolean(enrollment) },
      mode: 'mock',
    })
  }

  if (path === 'assessments') {
    return Response.json({
      data: getStudentAssessmentsData(),
      mode: 'mock',
    })
  }

  if (path === 'assignments') {
    return Response.json({ data: getStudentAssignments(), mode: 'mock' })
  }

  if (path === 'classes') {
    return Response.json({ data: db.classes, mode: 'mock' })
  }

  if (path === 'certificates') {
    return Response.json({ data: db.certificates, mode: 'mock' })
  }

  if (path === 'notifications') {
    return Response.json({ data: db.notifications, mode: 'mock' })
  }

  if (path === 'profile') {
    return Response.json({ data: db.studentProfile, mode: 'mock' })
  }

  return Response.json({ error: 'Student mock endpoint not found' }, { status: 404 })
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ resource: string[] }> },
) {
  const { resource } = await params
  const path = resource.join('/')
  const contentType = request.headers.get('content-type') || ''

  if (path === 'assignments/submit' && contentType.includes('multipart/form-data')) {
    const formData = await request.formData().catch(() => null)
    if (!formData) {
      return Response.json({ error: 'Invalid upload form data.' }, { status: 400 })
    }
    const assignmentId = String(formData.get('assignmentId') ?? '').trim()
    const note = String(formData.get('note') ?? '')
    const uploaded = formData.get('file')

    if (!assignmentId) {
      return Response.json({ error: 'assignmentId is required.' }, { status: 400 })
    }
    if (!(uploaded instanceof File) || uploaded.size === 0) {
      return Response.json({ error: 'Please select a valid document file to upload.' }, { status: 400 })
    }
    if (uploaded.size > MAX_UPLOAD_BYTES) {
      return Response.json(
        { error: 'File is too large. Please upload a file up to 10 MB.' },
        { status: 400 },
      )
    }

    const bytes = new Uint8Array(await uploaded.arrayBuffer())
    const savedFile = storeAssignmentFile({
      fileName: uploaded.name,
      mimeType: uploaded.type || 'application/octet-stream',
      data: bytes,
    })

    const updated = submitStudentAssignment({
      assignmentId,
      fileName: savedFile.fileName,
      fileId: savedFile.id,
      fileSize: savedFile.sizeBytes,
      fileType: savedFile.mimeType,
      note,
    })

    if (!updated) {
      return Response.json(
        { error: 'Assignment not found or not assigned to your account.' },
        { status: 404 },
      )
    }

    return Response.json({ data: { assignment: updated }, mode: 'mock' })
  }

  const body = await request.json().catch(() => null)
  const db = getMockDb()

  if (path === 'enroll') {
    if (!body || typeof body.courseId !== 'string') {
      return Response.json({ error: 'courseId is required' }, { status: 400 })
    }
    const result = enrollStudentInCourse(body.courseId)
    if (!result) {
      return Response.json({ error: 'Course not found' }, { status: 404 })
    }
    return Response.json({ data: result, mode: 'mock' })
  }

  if (path === 'progress') {
    if (!body || typeof body.courseId !== 'string' || typeof body.lessonId !== 'string') {
      return Response.json({ error: 'courseId and lessonId are required' }, { status: 400 })
    }
    const result = updateStudentLessonProgress(
      body.courseId,
      body.lessonId,
      Boolean(body.completed),
    )
    if (!result) {
      return Response.json({ error: 'Enrollment not found for course' }, { status: 404 })
    }
    return Response.json({ data: result, mode: 'mock' })
  }

  if (path === 'assessments/submit') {
    if (!body || typeof body.assessmentId !== 'string' || typeof body.answers !== 'object') {
      return Response.json({ error: 'assessmentId and answers are required' }, { status: 400 })
    }
    const attempt = submitStudentAssessment(body.assessmentId, body.answers)
    if (!attempt) {
      return Response.json({ error: 'Assessment not found' }, { status: 404 })
    }
    return Response.json({ data: { attempt }, mode: 'mock' })
  }

  if (path === 'assignments/submit') {
    if (!body || typeof body.assignmentId !== 'string' || typeof body.fileName !== 'string') {
      return Response.json({ error: 'assignmentId and fileName are required' }, { status: 400 })
    }
    const updated = submitStudentAssignment({
      assignmentId: body.assignmentId,
      fileName: body.fileName,
      note: typeof body.note === 'string' ? body.note : undefined,
    })
    if (!updated) {
      return Response.json(
        { error: 'Assignment not found or not assigned to your account.' },
        { status: 404 },
      )
    }
    return Response.json({ data: { assignment: updated }, mode: 'mock' })
  }

  if (path === 'profile/password') {
    if (
      !body ||
      typeof body.currentPassword !== 'string' ||
      typeof body.newPassword !== 'string' ||
      body.newPassword.length < 8
    ) {
      return Response.json(
        { error: 'New password must be at least 8 characters long.' },
        { status: 400 },
      )
    }
    return Response.json({
      data: { updated: true, message: 'Password updated successfully.' },
      mode: 'mock',
    })
  }

  return Response.json({ error: 'Student mock endpoint not found' }, { status: 404 })
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ resource: string[] }> },
) {
  const { resource } = await params
  const path = resource.join('/')
  const body = await request.json().catch(() => null)
  const db = getMockDb()

  if (path === 'notifications') {
    if (body?.markAllRead) {
      db.notifications.forEach((n) => {
        n.read = true
      })
    } else if (typeof body?.notificationId === 'string') {
      const target = db.notifications.find((n) => n.id === body.notificationId)
      if (target) target.read = !target.read
    }
    return Response.json({ data: db.notifications, mode: 'mock' })
  }

  if (path === 'profile') {
    if (!body || typeof body !== 'object') {
      return Response.json({ error: 'Invalid profile update payload' }, { status: 400 })
    }
    db.studentProfile = {
      ...db.studentProfile,
      ...(typeof body.name === 'string' ? { name: body.name } : {}),
      ...(typeof body.email === 'string' ? { email: body.email } : {}),
      ...(typeof body.phone === 'string' ? { phone: body.phone } : {}),
      ...(typeof body.bio === 'string' ? { bio: body.bio } : {}),
      ...(typeof body.location === 'string' ? { location: body.location } : {}),
      ...(typeof body.avatarUrl === 'string' ? { avatarUrl: body.avatarUrl } : {}),
      ...(typeof body.avatarColor === 'string' ? { avatarColor: body.avatarColor } : {}),
    }
    return Response.json({ data: db.studentProfile, mode: 'mock' })
  }

  return Response.json({ error: 'Student mock endpoint not found' }, { status: 404 })
}
