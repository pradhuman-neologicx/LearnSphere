import type { AdminUserRow, Course, CourseModule, Institution, MasterKind, MasterRecord } from '@/lib/api/types'
import {
  createInstructorAssessment,
  createInstructorAssignment,
  deleteAdminCertificate,
  deleteInstructorAssessment,
  deleteInstructorAssignment,
  enrichInstitution,
  enrichInstitutions,
  getAdminOperationsData,
  getAdminOverviewData,
  getCourseMastersBundle,
  getCurrentAdminContext,
  getMockDb,
  getUnifiedInstructorOptions,
  gradeAssignmentSubmission,
  issueAdminCertificate,
  resolveInstructorOptionById,
  updateAdminAssignment,
  updateAdminCertificate,
  updateInstructorAssessment,
} from '@/lib/mock/store'

function sanitizeCourseIds(raw: unknown, courses: { id: string }[]): string[] {
  if (!Array.isArray(raw)) return []
  const valid = new Set(courses.map((c) => c.id))
  const result = new Set<string>()
  for (const item of raw) {
    if (typeof item === 'string' && valid.has(item)) {
      result.add(item)
    }
  }
  return Array.from(result)
}

function slugify(title: string) {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || `course-${Date.now()}`
  )
}

function normalizeModules(raw: unknown, prefix: string): CourseModule[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return [
      {
        id: `${prefix}-m1`,
        title: 'Module 1 · Getting Started',
        description: 'Core foundations and structured walkthrough.',
        lessons: [
          {
            id: `${prefix}-l1`,
            title: 'Course Introduction & Overview',
            duration: '08:00',
            type: 'video',
            summary: 'Overview of key learning objectives and course workflow.',
            content: ['Welcome to the course. Review the module outline and complete the introductory lesson.'],
            resources: [],
          },
        ],
      },
    ]
  }

  return raw.map((mod, mIdx) => {
    const m = (mod && typeof mod === 'object' ? mod : {}) as Record<string, unknown>
    const modId = typeof m.id === 'string' && m.id ? m.id : `${prefix}-m${mIdx + 1}`
    const rawLessons = Array.isArray(m.lessons) ? m.lessons : []
    const lessons = rawLessons.map((lesson, lIdx) => {
      const l = (lesson && typeof lesson === 'object' ? lesson : {}) as Record<string, unknown>
      const lessonType =
        l.type === 'text' || l.type === 'document' || l.type === 'video' ? l.type : 'video'
      return {
        id: typeof l.id === 'string' && l.id ? l.id : `${modId}-l${lIdx + 1}`,
        title: typeof l.title === 'string' && l.title.trim() ? l.title.trim() : `Lesson ${lIdx + 1}`,
        duration: typeof l.duration === 'string' && l.duration.trim() ? l.duration.trim() : '10:00',
        type: lessonType as 'video' | 'text' | 'document',
        summary:
          typeof l.summary === 'string' && l.summary.trim()
            ? l.summary.trim()
            : 'Practical walkthrough and guided study notes.',
        content: Array.isArray(l.content) && l.content.length > 0
          ? l.content.filter((p): p is string => typeof p === 'string')
          : [
              typeof l.summary === 'string' && l.summary.trim()
                ? l.summary.trim()
                : 'Guided lesson notes and key concepts.',
            ],
        videoTitle: typeof l.videoTitle === 'string' ? l.videoTitle : undefined,
        videoUrl: typeof l.videoUrl === 'string' && l.videoUrl.trim() ? l.videoUrl.trim() : undefined,
        videoFileName:
          typeof l.videoFileName === 'string' && l.videoFileName.trim()
            ? l.videoFileName.trim()
            : undefined,
        resources: Array.isArray(l.resources) ? l.resources : [],
      }
    })

    return {
      id: modId,
      title:
        typeof m.title === 'string' && m.title.trim()
          ? m.title.trim()
          : `Module ${mIdx + 1}`,
      description:
        typeof m.description === 'string' && m.description.trim()
          ? m.description.trim()
          : 'Structured lessons and practice activities.',
      lessons:
        lessons.length > 0
          ? lessons
          : [
              {
                id: `${modId}-l1`,
                title: 'Module Overview',
                duration: '10:00',
                type: 'video',
                summary: 'Overview of this module.',
                content: ['Module overview and key objectives.'],
                resources: [],
              },
            ],
    }
  })
}

function paginateList<T>(
  list: T[],
  pageParam: string | null,
  limitParam: string | null,
  defaultLimit: number,
) {
  const limit = Math.min(100, Math.max(1, Number(limitParam) || defaultLimit))
  const total = list.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const page = Math.min(totalPages, Math.max(1, Number(pageParam) || 1))
  const start = (page - 1) * limit
  return {
    items: list.slice(start, start + limit),
    total,
    page,
    limit,
    totalPages,
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ resource: string[] }> },
) {
  const { resource } = await params
  const path = resource.join('/')
  const db = getMockDb()
  const url = new URL(request.url)
  const adminCtx = getCurrentAdminContext()
  const scopeInstId = adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId

  if (path === 'overview') {
    return Response.json({ data: getAdminOverviewData(scopeInstId), mode: 'mock' })
  }

  if (path === 'classes') {
    const ops = getAdminOperationsData(scopeInstId)
    return Response.json({ data: ops.classes, mode: 'mock' })
  }

  if (path === 'assignments') {
    const ops = getAdminOperationsData(scopeInstId)
    return Response.json({ data: ops.assignments, mode: 'mock' })
  }

  if (path === 'assessments') {
    const ops = getAdminOperationsData(scopeInstId)
    return Response.json({
      data: { assessments: ops.assessments, history: ops.assessmentHistory },
      mode: 'mock',
    })
  }

  if (path === 'certificates') {
    const ops = getAdminOperationsData(scopeInstId)
    return Response.json({ data: ops.certificates, mode: 'mock' })
  }

  if (path === 'users') {
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase()
    const role = url.searchParams.get('role') ?? 'all'
    const institutionId = scopeInstId ?? (url.searchParams.get('institutionId') ?? 'all')
    const status = url.searchParams.get('status') ?? 'all'

    const visibleUsers = scopeInstId
      ? db.adminUsers.filter((u) => u.institutionId === scopeInstId && u.role !== 'admin')
      : db.adminUsers

    const filtered = visibleUsers.filter((user) => {
      const matchesQ = !q || `${user.name} ${user.email}`.toLowerCase().includes(q)
      const matchesRole = role === 'all' || user.role === role
      const matchesInst =
        institutionId === 'all' ||
        (institutionId === 'unassigned'
          ? !user.institutionId
          : user.institutionId === institutionId)
      const matchesStatus = status === 'all' || user.status === status
      return matchesQ && matchesRole && matchesInst && matchesStatus
    })

    const paginated = paginateList(
      filtered,
      url.searchParams.get('page'),
      url.searchParams.get('limit'),
      5,
    )

    const stats = {
      total: visibleUsers.length,
      active: visibleUsers.filter((u) => u.status === 'Active').length,
      inactive: visibleUsers.filter((u) => u.status === 'Inactive').length,
      instructors: visibleUsers.filter((u) => u.role === 'instructor').length,
    }

    return Response.json({ data: { ...paginated, stats }, mode: 'mock' })
  }

  if (path === 'institutions') {
    if (!adminCtx.isSuperAdmin) {
      return Response.json(
        { error: 'Forbidden: Only Super Admin can access institutions management.' },
        { status: 403 },
      )
    }
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase()
    const plan = url.searchParams.get('plan') ?? 'all'
    const status = url.searchParams.get('status') ?? 'all'
    const enriched = enrichInstitutions(db)

    const filtered = enriched.filter((org) => {
      const matchesQ =
        !q || `${org.name} ${org.domain} ${org.location}`.toLowerCase().includes(q)
      const matchesPlan = plan === 'all' || org.plan === plan
      const matchesStatus = status === 'all' || org.status === status
      return matchesQ && matchesPlan && matchesStatus
    })

    const paginated = paginateList(
      filtered,
      url.searchParams.get('page'),
      url.searchParams.get('limit'),
      3,
    )

    const stats = {
      total: enriched.length,
      active: enriched.filter((o) => o.status === 'Active').length,
      inactive: enriched.filter((o) => o.status === 'Inactive').length,
      mappedStudents: db.adminUsers.filter(
        (u) => u.role === 'student' && Boolean(u.institutionId) && u.status === 'Active',
      ).length,
      mappedInstructors: db.adminUsers.filter(
        (u) => u.role === 'instructor' && Boolean(u.institutionId) && u.status === 'Active',
      ).length,
      mappedCourses: db.courses.filter((c) => Boolean(c.institutionId)).length,
    }

    return Response.json({ data: { ...paginated, stats }, mode: 'mock' })
  }

  if (path === 'courses') {
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase()
    const category = url.searchParams.get('category') ?? 'all'
    const level = url.searchParams.get('level') ?? 'all'
    const institutionId = scopeInstId ?? (url.searchParams.get('institutionId') ?? 'all')
    const pricing = url.searchParams.get('pricing') ?? 'all'
    const status = url.searchParams.get('status') ?? 'all'

    const visibleCourses = scopeInstId
      ? db.courses.filter((c) => c.institutionId === scopeInstId)
      : db.courses

    const filtered = visibleCourses.filter((course) => {
      const matchesQ =
        !q ||
        `${course.title} ${course.subtitle} ${course.instructor} ${course.category} ${course.institutionName ?? ''}`
          .toLowerCase()
          .includes(q)
      const matchesCategory = category === 'all' || course.category === category
      const matchesLevel = level === 'all' || course.level === level
      const matchesInst =
        institutionId === 'all' ||
        (institutionId === 'unassigned'
          ? !course.institutionId
          : course.institutionId === institutionId)
      const matchesPricing =
        pricing === 'all' ||
        (pricing === 'free' && course.isFree) ||
        (pricing === 'paid' && !course.isFree)
      const matchesStatus = status === 'all' || course.status === status
      return (
        matchesQ &&
        matchesCategory &&
        matchesLevel &&
        matchesInst &&
        matchesPricing &&
        matchesStatus
      )
    })

    const paginated = paginateList(
      filtered,
      url.searchParams.get('page'),
      url.searchParams.get('limit'),
      5,
    )

    const stats = {
      total: visibleCourses.length,
      published: visibleCourses.filter((c) => c.status === 'published').length,
      freeCount: visibleCourses.filter((c) => c.isFree).length,
      paidCount: visibleCourses.filter((c) => !c.isFree).length,
    }

    return Response.json({ data: { ...paginated, stats }, mode: 'mock' })
  }

  if (path === 'masters') {
    if (url.searchParams.get('bundle') === 'true') {
      const bundle = getCourseMastersBundle(true)
      if (scopeInstId) {
        const allowedNames = new Set(
          db.adminUsers
            .filter((u) => u.role === 'instructor' && u.institutionId === scopeInstId)
            .map((u) => u.name.trim().toLowerCase()),
        )
        return Response.json({
          data: {
            ...bundle,
            instructors: bundle.instructors.filter((i) =>
              allowedNames.has(i.name.trim().toLowerCase()),
            ),
          },
          mode: 'mock',
        })
      }
      return Response.json({ data: bundle, mode: 'mock' })
    }
    if (!adminCtx.isSuperAdmin) {
      return Response.json(
        { error: 'Forbidden: Only Super Admin can manage platform configuration.' },
        { status: 403 },
      )
    }

    const kindParam = url.searchParams.get('kind')
    const kind: MasterKind =
      kindParam === 'level' || kindParam === 'duration' || kindParam === 'instructor'
        ? kindParam
        : 'category'
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase()
    const status = url.searchParams.get('status') ?? 'all'

    const byKind =
      kind === 'instructor'
        ? getUnifiedInstructorOptions(db, false)
        : db.masters.filter((m) => m.kind === kind)
    const filtered = byKind.filter((item) => {
      const matchesQ =
        !q || `${item.name} ${item.subtitle ?? ''}`.toLowerCase().includes(q)
      const matchesStatus = status === 'all' || item.status === status
      return matchesQ && matchesStatus
    })

    const paginated = paginateList(
      filtered,
      url.searchParams.get('page'),
      url.searchParams.get('limit'),
      5,
    )

    const stats = {
      total: byKind.length,
      active: byKind.filter((m) => m.status === 'Active').length,
      inactive: byKind.filter((m) => m.status === 'Inactive').length,
    }

    return Response.json({ data: { ...paginated, stats }, mode: 'mock' })
  }

  return Response.json({ error: 'Admin mock endpoint not found' }, { status: 404 })
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ resource: string[] }> },
) {
  const { resource } = await params
  const path = resource.join('/')
  const body = await request.json().catch(() => null)
  const db = getMockDb()
  const adminCtx = getCurrentAdminContext()
  const scopeInstId = adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId

  if (path === 'users') {
    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''

    if (!name || !email) {
      return Response.json({ error: 'Name and email address are required.' }, { status: 400 })
    }

    if (db.adminUsers.some((u) => u.email.toLowerCase() === email)) {
      return Response.json(
        { error: 'A user with this email address already exists.' },
        { status: 409 },
      )
    }

    const requestedRole =
      body?.role === 'admin'
        ? 'admin'
        : body?.role === 'instructor'
          ? 'instructor'
          : 'student'

    if (requestedRole === 'admin' && !adminCtx.isSuperAdmin) {
      return Response.json(
        { error: 'Forbidden: Only Super Admin can create Institution Admin accounts.' },
        { status: 403 },
      )
    }

    const rawInstitutionId = scopeInstId
      ? scopeInstId
      : typeof body?.institutionId === 'string'
        ? body.institutionId.trim()
        : ''
    const validInstitutionId = db.institutions.some((o) => o.id === rawInstitutionId)
      ? rawInstitutionId
      : undefined

    if (requestedRole === 'admin' && !validInstitutionId) {
      return Response.json(
        { error: 'Please select a partner institution for this Admin account.' },
        { status: 400 },
      )
    }

    const availableCourses = scopeInstId
      ? db.courses.filter((c) => c.institutionId === scopeInstId)
      : db.courses
    const validCourseIds =
      requestedRole === 'admin' ? [] : sanitizeCourseIds(body?.courseIds, availableCourses)

    const newUser: AdminUserRow = {
      id: requestedRole === 'admin' ? `u-adm-${Date.now()}` : `u-${Date.now()}`,
      name,
      email,
      phone: typeof body?.phone === 'string' ? body.phone.trim() : '',
      role: requestedRole,
      status: 'Active',
      institutionId: validInstitutionId,
      courseIds: validCourseIds,
      enrolledOrAssigned: validCourseIds.length,
      joinedAt: 'Dec 2026',
      bio: typeof body?.bio === 'string' ? body.bio.trim() : '',
    }

    db.adminUsers.unshift(newUser)
    return Response.json({ data: newUser, mode: 'mock' }, { status: 201 })
  }

  if (path === 'institutions') {
    if (!adminCtx.isSuperAdmin) {
      return Response.json(
        { error: 'Forbidden: Only Super Admin can create institutions.' },
        { status: 403 },
      )
    }
    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    const domain = typeof body?.domain === 'string' ? body.domain.trim().toLowerCase() : ''

    if (!name || !domain) {
      return Response.json(
        { error: 'Institution name and domain are required.' },
        { status: 400 },
      )
    }

    if (db.institutions.some((org) => org.domain.toLowerCase() === domain)) {
      return Response.json(
        { error: 'An institution with this domain already exists.' },
        { status: 409 },
      )
    }

    const plan: Institution['plan'] =
      body?.plan === 'Enterprise' || body?.plan === 'Institutional' ? body.plan : 'Starter'

    const newOrg: Institution = {
      id: `org-${Date.now()}`,
      name,
      domain,
      contactEmail: typeof body?.contactEmail === 'string' ? body.contactEmail.trim() : '',
      contactPhone: typeof body?.contactPhone === 'string' ? body.contactPhone.trim() : '',
      location: typeof body?.location === 'string' ? body.location.trim() : '',
      plan,
      activeStudents: 0,
      activeInstructors: 0,
      activeCourses: 0,
      status: 'Active',
      joinedAt: 'Dec 2026',
      notes: typeof body?.notes === 'string' ? body.notes.trim() : '',
    }

    db.institutions.unshift(newOrg)

    if (Array.isArray(body?.courseIds)) {
      const selectedCourses = new Set(sanitizeCourseIds(body.courseIds, db.courses))
      for (const course of db.courses) {
        if (selectedCourses.has(course.id)) {
          course.institutionId = newOrg.id
          course.institutionName = newOrg.name
        }
      }
    }
    if (Array.isArray(body?.userIds)) {
      const selectedUsers = new Set(
        body.userIds.filter((id: unknown): id is string => typeof id === 'string'),
      )
      for (const user of db.adminUsers) {
        if (selectedUsers.has(user.id)) {
          user.institutionId = newOrg.id
        }
      }
    }

    return Response.json({ data: enrichInstitution(db, newOrg), mode: 'mock' }, { status: 201 })
  }

  if (path === 'courses') {
    const title = typeof body?.title === 'string' ? body.title.trim() : ''
    if (!title) {
      return Response.json({ error: 'Course title is required.' }, { status: 400 })
    }

    const instructorRecord =
      typeof body?.instructorId === 'string'
        ? resolveInstructorOptionById(db, body.instructorId)
        : undefined
    const id = `c-${Date.now()}`
    let slug = slugify(title)
    if (db.courses.some((c) => c.slug === slug)) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`
    }

    const isFree = Boolean(body?.isFree)
    const numericPrice = isFree ? 0 : Math.max(1, Number(body?.price) || 49)
    const modules = normalizeModules(body?.modules, id)
    const totalLessons = modules.reduce((sum, m) => sum + m.lessons.length, 0)
    const objectives = Array.isArray(body?.objectives)
      ? body.objectives.filter((o: unknown): o is string => typeof o === 'string' && Boolean(o.trim()))
      : []

    const rawInstId = scopeInstId
      ? scopeInstId
      : typeof body?.institutionId === 'string'
        ? body.institutionId.trim()
        : ''
    const matchedOrg = rawInstId
      ? db.institutions.find((org) => org.id === rawInstId)
      : undefined

    const newCourse: Course = {
      id,
      slug,
      title,
      subtitle:
        typeof body?.subtitle === 'string' && body.subtitle.trim()
          ? body.subtitle.trim()
          : 'Structured course with practical modules and outcomes.',
      category:
        typeof body?.category === 'string' && body.category.trim()
          ? body.category.trim()
          : 'Design',
      institutionId: matchedOrg?.id,
      institutionName: matchedOrg?.name,
      instructorId: instructorRecord?.id ?? 'inst-1',
      instructor: instructorRecord?.name ?? 'Nadia Rahman',
      instructorTitle: instructorRecord?.subtitle ?? 'Course Instructor',
      duration:
        typeof body?.duration === 'string' && body.duration.trim()
          ? body.duration.trim()
          : '6 weeks',
      level:
        typeof body?.level === 'string' && body.level.trim()
          ? body.level.trim()
          : 'Beginner',
      isFree,
      price: numericPrice,
      priceLabel: isFree ? 'Free' : `₹${numericPrice}`,
      rating: 4.9,
      reviewsCount: 0,
      students: '0',
      image:
        typeof body?.image === 'string' && body.image.trim()
          ? body.image.trim()
          : '/images/course-design.png',
      description:
        typeof body?.description === 'string' && body.description.trim()
          ? body.description.trim()
          : 'Comprehensive course covering core concepts and guided projects.',
      objectives:
        objectives.length > 0
          ? objectives
          : ['Master foundational principles through guided lessons and practice.'],
      totalLessons,
      featured: false,
      status:
        body?.status === 'draft' || body?.status === 'review' ? body.status : 'published',
      modules,
    }

    db.courses.unshift(newCourse)

    // Keep Admin instructor courseIds in sync so the course appears immediately in Instructor Portal
    const matchingInstructorUser = db.adminUsers.find(
      (u) =>
        u.role === 'instructor' &&
        u.name.trim().toLowerCase() === newCourse.instructor.trim().toLowerCase(),
    )
    if (matchingInstructorUser && !matchingInstructorUser.courseIds.includes(newCourse.id)) {
      matchingInstructorUser.courseIds.push(newCourse.id)
      matchingInstructorUser.enrolledOrAssigned = matchingInstructorUser.courseIds.length
    }

    return Response.json({ data: newCourse, mode: 'mock' }, { status: 201 })
  }

  if (path === 'masters') {
    if (!adminCtx.isSuperAdmin) {
      return Response.json(
        { error: 'Forbidden: Only Super Admin can manage platform configuration.' },
        { status: 403 },
      )
    }
    const kindParam = body?.kind
    const kind: MasterKind =
      kindParam === 'level' || kindParam === 'duration' || kindParam === 'instructor'
        ? kindParam
        : 'category'
    const name = typeof body?.name === 'string' ? body.name.trim() : ''

    if (!name) {
      return Response.json({ error: 'Name is required.' }, { status: 400 })
    }

    if (
      db.masters.some(
        (m) => m.kind === kind && m.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      return Response.json(
        { error: `A ${kind} master named "${name}" already exists.` },
        { status: 409 },
      )
    }

    const newMaster: MasterRecord = {
      id: `${kind.slice(0, 4)}-${Date.now()}`,
      kind,
      name,
      subtitle: typeof body?.subtitle === 'string' ? body.subtitle.trim() : '',
      bio: typeof body?.bio === 'string' ? body.bio.trim() : '',
      status: 'Active',
      createdAt: 'Dec 2026',
    }

    db.masters.unshift(newMaster)
    return Response.json({ data: newMaster, mode: 'mock' }, { status: 201 })
  }

  if (path === 'classes') {
    if (!body || typeof body.courseId !== 'string' || typeof body.title !== 'string' || !body.title.trim()) {
      return Response.json({ error: 'Course and class title are required.' }, { status: 400 })
    }
    const course = db.courses.find((c) => c.id === body.courseId)
    if (!course) {
      return Response.json({ error: 'Selected course not found.' }, { status: 404 })
    }
    if (scopeInstId && course.institutionId !== scopeInstId) {
      return Response.json(
        { error: 'Forbidden: Course belongs to another institution.' },
        { status: 403 },
      )
    }
    const requestedInstId = scopeInstId
      ? scopeInstId
      : typeof body.institutionId === 'string' && body.institutionId.trim()
        ? body.institutionId.trim()
        : course.institutionId
    const matchedOrg = requestedInstId
      ? db.institutions.find((org) => org.id === requestedInstId)
      : undefined
    const assignedInstructor =
      typeof body.instructor === 'string' && body.instructor.trim()
        ? body.instructor.trim()
        : course.instructor

    const newClass = {
      id: `cls-${Date.now()}`,
      courseId: course.id,
      courseTitle: course.title,
      institutionId: matchedOrg?.id,
      institutionName: matchedOrg?.name,
      title: body.title.trim(),
      instructor: assignedInstructor,
      dateLabel: typeof body.dateLabel === 'string' && body.dateLabel.trim() ? body.dateLabel.trim() : 'TBD',
      timeLabel: typeof body.timeLabel === 'string' && body.timeLabel.trim() ? body.timeLabel.trim() : '5:00 PM – 6:00 PM',
      duration: typeof body.duration === 'string' && body.duration.trim() ? body.duration.trim() : '60 min',
      status: 'upcoming' as const,
      meetingUrl: typeof body.meetingUrl === 'string' && body.meetingUrl.trim() ? body.meetingUrl.trim() : 'https://meet.google.com/new',
      description: typeof body.description === 'string' && body.description.trim() ? body.description.trim() : 'Live cohort workshop and Q&A session.',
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
        { error: 'Course, title, and instructions are required.' },
        { status: 400 },
      )
    }
    const studentIds = Array.isArray(body.studentIds)
      ? body.studentIds.filter((id: unknown): id is string => typeof id === 'string')
      : []
    if (studentIds.length === 0) {
      return Response.json({ error: 'Select at least one student.' }, { status: 400 })
    }
    if (scopeInstId) {
      const targetCourse = db.courses.find((c) => c.id === body.courseId)
      if (!targetCourse || targetCourse.institutionId !== scopeInstId) {
        return Response.json(
          { error: 'Forbidden: Course belongs to another institution.' },
          { status: 403 },
        )
      }
    }
    const created = createInstructorAssignment({
      courseId: body.courseId,
      title: body.title,
      instructions: body.instructions,
      dueDate: typeof body.dueDate === 'string' ? body.dueDate : 'TBD',
      maxMarks: Number(body.maxMarks ?? 100),
      studentIds,
      assignedBy: adminCtx.user.name,
    })
    if (!created) {
      return Response.json({ error: 'Invalid course or student selection.' }, { status: 400 })
    }
    return Response.json({ data: created, mode: 'mock' }, { status: 201 })
  }

  if (path === 'assignments/grade') {
    if (!body || typeof body.assignmentId !== 'string') {
      return Response.json({ error: 'assignmentId is required.' }, { status: 400 })
    }
    if (scopeInstId) {
      const existingAssignment = db.assignments.find((a) => a.id === body.assignmentId)
      const course = existingAssignment
        ? db.courses.find((c) => c.id === existingAssignment.courseId)
        : undefined
      if (!course || course.institutionId !== scopeInstId) {
        return Response.json({ error: 'Forbidden: Cross-institution access denied.' }, { status: 403 })
      }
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
    if (scopeInstId) {
      const targetCourse = db.courses.find((c) => c.id === body.courseId)
      if (!targetCourse || targetCourse.institutionId !== scopeInstId) {
        return Response.json(
          { error: 'Forbidden: Course belongs to another institution.' },
          { status: 403 },
        )
      }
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

  if (path === 'certificates') {
    if (!body || typeof body.courseId !== 'string' || typeof body.studentName !== 'string') {
      return Response.json(
        { error: 'Course and student name are required.' },
        { status: 400 },
      )
    }
    if (scopeInstId) {
      const targetCourse = db.courses.find((c) => c.id === body.courseId)
      if (!targetCourse || targetCourse.institutionId !== scopeInstId) {
        return Response.json(
          { error: 'Forbidden: Course belongs to another institution.' },
          { status: 403 },
        )
      }
    }
    const result = issueAdminCertificate({
      courseId: body.courseId,
      studentName: body.studentName,
      gradeLabel: typeof body.gradeLabel === 'string' ? body.gradeLabel : 'Completed',
      issuedDate: typeof body.issuedDate === 'string' ? body.issuedDate : undefined,
    })
    if ('error' in result) {
      return Response.json({ error: result.error }, { status: result.status })
    }
    return Response.json({ data: result, mode: 'mock' }, { status: 201 })
  }

  return Response.json({ error: 'Admin mock endpoint not found' }, { status: 404 })
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ resource: string[] }> },
) {
  const { resource } = await params
  const path = resource.join('/')
  const body = await request.json().catch(() => null)
  const db = getMockDb()
  const adminCtx = getCurrentAdminContext()
  const scopeInstId = adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId

  if (path === 'courses') {
    const course = db.courses.find((c) => c.id === body?.courseId)
    if (!course) {
      return Response.json({ error: 'Course not found' }, { status: 404 })
    }
    if (scopeInstId && course.institutionId !== scopeInstId) {
      return Response.json({ error: 'Forbidden: Cross-institution access denied.' }, { status: 403 })
    }

    if (typeof body.title === 'string' && body.title.trim()) {
      course.title = body.title.trim()
    }
    if (typeof body.subtitle === 'string') {
      course.subtitle = body.subtitle.trim()
    }
    if (typeof body.description === 'string') {
      course.description = body.description.trim()
    }
    if (typeof body.category === 'string' && body.category.trim()) {
      course.category = body.category.trim()
    }
    if (!scopeInstId && typeof body.institutionId === 'string') {
      const nextInstId = body.institutionId.trim()
      const matchedOrg = nextInstId
        ? db.institutions.find((org) => org.id === nextInstId)
        : undefined
      course.institutionId = matchedOrg?.id
      course.institutionName = matchedOrg?.name
    }
    if (typeof body.level === 'string' && body.level.trim()) {
      course.level = body.level.trim()
    }
    if (typeof body.duration === 'string' && body.duration.trim()) {
      course.duration = body.duration.trim()
    }
    if (typeof body.image === 'string' && body.image.trim()) {
      course.image = body.image.trim()
    }
    if (typeof body.instructorId === 'string') {
      const inst = resolveInstructorOptionById(db, body.instructorId)
      if (inst) {
        const previousName = course.instructor.trim().toLowerCase()
        course.instructorId = inst.id
        course.instructor = inst.name
        course.instructorTitle = inst.subtitle || 'Course Instructor'

        // Sync instructor user courseIds when Admin reassigns a course
        const prevInstUser = db.adminUsers.find(
          (u) => u.role === 'instructor' && u.name.trim().toLowerCase() === previousName,
        )
        if (prevInstUser && prevInstUser.name.trim().toLowerCase() !== inst.name.trim().toLowerCase()) {
          prevInstUser.courseIds = prevInstUser.courseIds.filter((cid) => cid !== course.id)
          prevInstUser.enrolledOrAssigned = prevInstUser.courseIds.length
        }
        const nextInstUser = db.adminUsers.find(
          (u) => u.role === 'instructor' && u.name.trim().toLowerCase() === inst.name.trim().toLowerCase(),
        )
        if (nextInstUser && !nextInstUser.courseIds.includes(course.id)) {
          nextInstUser.courseIds.push(course.id)
          nextInstUser.enrolledOrAssigned = nextInstUser.courseIds.length
        }
      }
    }
    if (typeof body.isFree === 'boolean') {
      course.isFree = body.isFree
      const numericPrice = body.isFree ? 0 : Math.max(1, Number(body.price ?? course.price) || 49)
      course.price = numericPrice
      course.priceLabel = body.isFree ? 'Free' : `₹${numericPrice}`
    } else if (typeof body.price === 'number' && !course.isFree) {
      course.price = Math.max(1, body.price)
      course.priceLabel = `₹${course.price}`
    }
    if (Array.isArray(body.objectives)) {
      course.objectives = body.objectives.filter(
        (o: unknown): o is string => typeof o === 'string' && Boolean(o.trim()),
      )
    }
    if (Array.isArray(body.modules)) {
      course.modules = normalizeModules(body.modules, course.id)
      course.totalLessons = course.modules.reduce((sum, m) => sum + m.lessons.length, 0)
    }
    if (body.status === 'published' || body.status === 'draft' || body.status === 'review') {
      course.status = body.status
    }

    return Response.json({ data: course, mode: 'mock' })
  }

  if (path === 'users') {
    const user = db.adminUsers.find((u) => u.id === body?.userId)
    if (!user) {
      return Response.json({ error: 'User not found' }, { status: 404 })
    }
    if (scopeInstId && (user.institutionId !== scopeInstId || user.role === 'admin')) {
      return Response.json({ error: 'Forbidden: Cross-institution access denied.' }, { status: 403 })
    }

    if (typeof body.email === 'string') {
      const nextEmail = body.email.trim().toLowerCase()
      if (!nextEmail) {
        return Response.json({ error: 'Email address cannot be empty.' }, { status: 400 })
      }
      if (
        nextEmail !== user.email.toLowerCase() &&
        db.adminUsers.some((u) => u.id !== user.id && u.email.toLowerCase() === nextEmail)
      ) {
        return Response.json(
          { error: 'Another user already uses this email address.' },
          { status: 409 },
        )
      }
      user.email = nextEmail
    }

    const prevName = user.name.trim().toLowerCase()
    if (typeof body.name === 'string' && body.name.trim()) {
      user.name = body.name.trim()
    }
    if (typeof body.phone === 'string') {
      user.phone = body.phone.trim()
    }
    if (body.role === 'admin') {
      if (!adminCtx.isSuperAdmin) {
        return Response.json(
          { error: 'Forbidden: Only Super Admin can assign Admin role.' },
          { status: 403 },
        )
      }
      user.role = 'admin'
    } else if (body.role === 'student' || body.role === 'instructor') {
      user.role = body.role
    }
    if (body.status === 'Active' || body.status === 'Inactive') {
      user.status = body.status
    }
    if (!scopeInstId && typeof body.institutionId === 'string') {
      const nextInstId = body.institutionId.trim()
      user.institutionId = db.institutions.some((org) => org.id === nextInstId)
        ? nextInstId
        : undefined
    }
    if (user.role === 'admin') {
      user.courseIds = []
      user.enrolledOrAssigned = 0
    } else if (Array.isArray(body.courseIds)) {
      const validCourseIds = sanitizeCourseIds(body.courseIds, db.courses)
      user.courseIds = validCourseIds
      user.enrolledOrAssigned = validCourseIds.length

      // Keep course instructor attribution aligned when Admin edits an instructor's assigned courses
      if (user.role === 'instructor') {
        const instMaster = db.masters.find(
          (m) =>
            m.kind === 'instructor' &&
            (m.name.trim().toLowerCase() === prevName ||
              m.name.trim().toLowerCase() === user.name.trim().toLowerCase()),
        )
        if (instMaster) {
          instMaster.name = user.name
          instMaster.status = user.status
        }
        const validCourseIdSet = new Set(validCourseIds)
        for (const course of db.courses) {
          if (validCourseIdSet.has(course.id)) {
            course.instructorId = instMaster?.id ?? user.id
            course.instructor = user.name
            course.instructorTitle = instMaster?.subtitle || course.instructorTitle
          }
        }
      }
    } else if (user.role === 'instructor') {
      const instMaster = db.masters.find(
        (m) =>
          m.kind === 'instructor' &&
          (m.name.trim().toLowerCase() === prevName ||
            m.name.trim().toLowerCase() === user.name.trim().toLowerCase()),
      )
      if (instMaster) {
        instMaster.name = user.name
        instMaster.status = user.status
      }
      if (user.name.trim().toLowerCase() !== prevName) {
        for (const course of db.courses) {
          if (course.instructor.trim().toLowerCase() === prevName) {
            course.instructor = user.name
          }
        }
      }
    }
    if (typeof body.bio === 'string') {
      user.bio = body.bio.trim()
      if (user.role === 'instructor') {
        const instMaster = db.masters.find(
          (m) =>
            m.kind === 'instructor' &&
            m.name.trim().toLowerCase() === user.name.trim().toLowerCase(),
        )
        if (instMaster) instMaster.bio = user.bio
      }
    }

    return Response.json({ data: user, mode: 'mock' })
  }

  if (path === 'institutions') {
    if (!adminCtx.isSuperAdmin) {
      return Response.json(
        { error: 'Forbidden: Only Super Admin can modify institutions.' },
        { status: 403 },
      )
    }
    const org = db.institutions.find((item) => item.id === body?.institutionId)
    if (!org) {
      return Response.json({ error: 'Institution not found' }, { status: 404 })
    }

    if (typeof body.domain === 'string') {
      const nextDomain = body.domain.trim().toLowerCase()
      if (!nextDomain) {
        return Response.json({ error: 'Domain cannot be empty.' }, { status: 400 })
      }
      if (
        nextDomain !== org.domain.toLowerCase() &&
        db.institutions.some(
          (item) => item.id !== org.id && item.domain.toLowerCase() === nextDomain,
        )
      ) {
        return Response.json(
          { error: 'Another institution already uses this domain.' },
          { status: 409 },
        )
      }
      org.domain = nextDomain
    }

    if (typeof body.name === 'string' && body.name.trim()) {
      org.name = body.name.trim()
      for (const course of db.courses) {
        if (course.institutionId === org.id) {
          course.institutionName = org.name
        }
      }
    }
    if (typeof body.contactEmail === 'string') {
      org.contactEmail = body.contactEmail.trim()
    }
    if (typeof body.contactPhone === 'string') {
      org.contactPhone = body.contactPhone.trim()
    }
    if (typeof body.location === 'string') {
      org.location = body.location.trim()
    }
    if (
      body.plan === 'Starter' ||
      body.plan === 'Institutional' ||
      body.plan === 'Enterprise'
    ) {
      org.plan = body.plan
    }
    if (body.status === 'Active' || body.status === 'Inactive') {
      org.status = body.status
    }
    if (typeof body.notes === 'string') {
      org.notes = body.notes.trim()
    }

    if (Array.isArray(body.courseIds)) {
      const selectedCourses = new Set(sanitizeCourseIds(body.courseIds, db.courses))
      for (const course of db.courses) {
        if (selectedCourses.has(course.id)) {
          course.institutionId = org.id
          course.institutionName = org.name
        } else if (course.institutionId === org.id) {
          course.institutionId = undefined
          course.institutionName = undefined
        }
      }
    }

    if (Array.isArray(body.userIds)) {
      const selectedUsers = new Set(
        body.userIds.filter((id: unknown): id is string => typeof id === 'string'),
      )
      for (const user of db.adminUsers) {
        if (selectedUsers.has(user.id)) {
          user.institutionId = org.id
        } else if (user.institutionId === org.id) {
          user.institutionId = undefined
        }
      }
    }

    return Response.json({ data: enrichInstitution(db, org), mode: 'mock' })
  }

  if (path === 'masters') {
    if (!adminCtx.isSuperAdmin) {
      return Response.json(
        { error: 'Forbidden: Only Super Admin can manage platform configuration.' },
        { status: 403 },
      )
    }
    const master = db.masters.find((m) => m.id === body?.masterId)
    if (!master) {
      return Response.json({ error: 'Master record not found' }, { status: 404 })
    }

    if (typeof body.name === 'string' && body.name.trim()) {
      const nextName = body.name.trim()
      if (
        nextName.toLowerCase() !== master.name.toLowerCase() &&
        db.masters.some(
          (m) =>
            m.id !== master.id &&
            m.kind === master.kind &&
            m.name.toLowerCase() === nextName.toLowerCase(),
        )
      ) {
        return Response.json(
          { error: `A ${master.kind} master named "${nextName}" already exists.` },
          { status: 409 },
        )
      }
      master.name = nextName
    }
    if (typeof body.subtitle === 'string') {
      master.subtitle = body.subtitle.trim()
    }
    if (typeof body.bio === 'string') {
      master.bio = body.bio.trim()
    }
    if (body.status === 'Active' || body.status === 'Inactive') {
      master.status = body.status
    }

    return Response.json({ data: master, mode: 'mock' })
  }

  if (resource[0] === 'classes' && resource[1]) {
    const classId = decodeURIComponent(resource[1])
    const cls = db.classes.find((item) => item.id === classId)
    if (!cls) {
      return Response.json({ error: 'Class not found.' }, { status: 404 })
    }
    if (scopeInstId && cls.institutionId !== scopeInstId) {
      return Response.json({ error: 'Forbidden: Cross-institution access denied.' }, { status: 403 })
    }
    if (body?.status === 'upcoming' || body?.status === 'completed') {
      cls.status = body.status
    }
    if (typeof body?.title === 'string' && body.title.trim()) cls.title = body.title.trim()
    if (typeof body?.instructor === 'string' && body.instructor.trim()) {
      cls.instructor = body.instructor.trim()
    }
    if (!scopeInstId && typeof body?.institutionId === 'string') {
      const nextOrgId = body.institutionId.trim()
      const matchedOrg = nextOrgId
        ? db.institutions.find((org) => org.id === nextOrgId)
        : undefined
      cls.institutionId = matchedOrg?.id
      cls.institutionName = matchedOrg?.name
    }
    if (typeof body?.meetingUrl === 'string' && body.meetingUrl.trim()) {
      cls.meetingUrl = body.meetingUrl.trim()
    }
    if (typeof body?.description === 'string') cls.description = body.description.trim()
    if (typeof body?.dateLabel === 'string' && body.dateLabel.trim()) {
      cls.dateLabel = body.dateLabel.trim()
    }
    if (typeof body?.timeLabel === 'string' && body.timeLabel.trim()) {
      cls.timeLabel = body.timeLabel.trim()
    }
    if (typeof body?.duration === 'string' && body.duration.trim()) {
      cls.duration = body.duration.trim()
    }
    return Response.json({ data: cls, mode: 'mock' })
  }

  if (resource[0] === 'assignments' && resource[1]) {
    const assignmentId = decodeURIComponent(resource[1])
    if (scopeInstId) {
      const existing = db.assignments.find((a) => a.id === assignmentId)
      const course = existing ? db.courses.find((c) => c.id === existing.courseId) : undefined
      const nextCourse = db.courses.find((c) => c.id === String(body?.courseId ?? ''))
      if (
        !course ||
        course.institutionId !== scopeInstId ||
        (nextCourse && nextCourse.institutionId !== scopeInstId)
      ) {
        return Response.json({ error: 'Forbidden: Cross-institution access denied.' }, { status: 403 })
      }
    }
    if (!body || typeof body.title !== 'string' || !body.title.trim()) {
      return Response.json({ error: 'Assignment title is required.' }, { status: 400 })
    }
    const result = updateAdminAssignment(assignmentId, {
      courseId: String(body.courseId ?? ''),
      title: body.title,
      instructions: String(body.instructions ?? ''),
      dueDate: typeof body.dueDate === 'string' ? body.dueDate : 'TBD',
      maxMarks: Number(body.maxMarks ?? 100),
      studentIds: Array.isArray(body.studentIds) ? body.studentIds : [],
    })
    if ('error' in result) {
      return Response.json({ error: result.error }, { status: result.status })
    }
    return Response.json({ data: result, mode: 'mock' })
  }

  if (resource[0] === 'assessments' && resource[1]) {
    const assessmentId = decodeURIComponent(resource[1])
    if (scopeInstId) {
      const existing = db.assessments.find((q) => q.id === assessmentId)
      const course = existing ? db.courses.find((c) => c.id === existing.courseId) : undefined
      const nextCourse = db.courses.find((c) => c.id === String(body?.courseId ?? ''))
      if (
        !course ||
        course.institutionId !== scopeInstId ||
        (nextCourse && nextCourse.institutionId !== scopeInstId)
      ) {
        return Response.json({ error: 'Forbidden: Cross-institution access denied.' }, { status: 403 })
      }
    }
    if (!body || typeof body.title !== 'string' || !body.title.trim()) {
      return Response.json({ error: 'Assessment title is required.' }, { status: 400 })
    }
    const result = updateInstructorAssessment(assessmentId, {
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

  if (resource[0] === 'certificates' && resource[1]) {
    const certId = decodeURIComponent(resource[1])
    if (scopeInstId) {
      const existing = db.certificates.find((c) => c.id === certId)
      const course = existing ? db.courses.find((c) => c.id === existing.courseId) : undefined
      const nextCourse =
        typeof body?.courseId === 'string'
          ? db.courses.find((c) => c.id === body.courseId)
          : undefined
      if (
        !course ||
        course.institutionId !== scopeInstId ||
        (nextCourse && nextCourse.institutionId !== scopeInstId)
      ) {
        return Response.json({ error: 'Forbidden: Cross-institution access denied.' }, { status: 403 })
      }
    }
    const result = updateAdminCertificate(certId, {
      courseId: typeof body?.courseId === 'string' ? body.courseId : undefined,
      studentName: typeof body?.studentName === 'string' ? body.studentName : undefined,
      gradeLabel: typeof body?.gradeLabel === 'string' ? body.gradeLabel : undefined,
      issuedDate: typeof body?.issuedDate === 'string' ? body.issuedDate : undefined,
    })
    if ('error' in result) {
      return Response.json({ error: result.error }, { status: result.status })
    }
    return Response.json({ data: result, mode: 'mock' })
  }

  return Response.json({ error: 'Admin mock endpoint not found' }, { status: 404 })
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ resource: string[] }> },
) {
  const { resource } = await params
  const db = getMockDb()
  const adminCtx = getCurrentAdminContext()
  const scopeInstId = adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId

  if (resource[0] === 'classes' && resource[1]) {
    const classId = decodeURIComponent(resource[1])
    const idx = db.classes.findIndex((item) => item.id === classId)
    if (idx === -1) {
      return Response.json({ error: 'Class not found.' }, { status: 404 })
    }
    if (scopeInstId && db.classes[idx].institutionId !== scopeInstId) {
      return Response.json({ error: 'Forbidden: Cross-institution access denied.' }, { status: 403 })
    }
    db.classes.splice(idx, 1)
    return Response.json({ data: { deleted: true }, mode: 'mock' })
  }

  if (resource[0] === 'assignments' && resource[1]) {
    const assignmentId = decodeURIComponent(resource[1])
    if (scopeInstId) {
      const existing = db.assignments.find((a) => a.id === assignmentId)
      const course = existing ? db.courses.find((c) => c.id === existing.courseId) : undefined
      if (existing && (!course || course.institutionId !== scopeInstId)) {
        return Response.json({ error: 'Forbidden: Cross-institution access denied.' }, { status: 403 })
      }
    }
    const deleted = deleteInstructorAssignment(assignmentId)
    if (!deleted) {
      return Response.json({ error: 'Assignment not found.' }, { status: 404 })
    }
    return Response.json({ data: { deleted: true }, mode: 'mock' })
  }

  if (resource[0] === 'assessments' && resource[1]) {
    const assessmentId = decodeURIComponent(resource[1])
    if (scopeInstId) {
      const existing = db.assessments.find((q) => q.id === assessmentId)
      const course = existing ? db.courses.find((c) => c.id === existing.courseId) : undefined
      if (existing && (!course || course.institutionId !== scopeInstId)) {
        return Response.json({ error: 'Forbidden: Cross-institution access denied.' }, { status: 403 })
      }
    }
    const deleted = deleteInstructorAssessment(assessmentId)
    if (!deleted) {
      return Response.json({ error: 'Assessment not found.' }, { status: 404 })
    }
    return Response.json({ data: { deleted: true }, mode: 'mock' })
  }

  if (resource[0] === 'certificates' && resource[1]) {
    const certId = decodeURIComponent(resource[1])
    if (scopeInstId) {
      const existing = db.certificates.find((c) => c.id === certId)
      const course = existing ? db.courses.find((c) => c.id === existing.courseId) : undefined
      if (existing && (!course || course.institutionId !== scopeInstId)) {
        return Response.json({ error: 'Forbidden: Cross-institution access denied.' }, { status: 403 })
      }
    }
    const deleted = deleteAdminCertificate(certId)
    if (!deleted) {
      return Response.json({ error: 'Certificate not found.' }, { status: 404 })
    }
    return Response.json({ data: { deleted: true }, mode: 'mock' })
  }

  return Response.json({ error: 'Admin mock endpoint not found' }, { status: 404 })
}
