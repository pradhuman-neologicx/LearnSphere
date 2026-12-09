import type { AdminUserRow, Course, CourseModule, Institution, MasterKind, MasterRecord } from '@/lib/api/types'
import { getAdminOverviewData, getCourseMastersBundle, getMockDb } from '@/lib/mock/store'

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

  if (path === 'overview') {
    return Response.json({ data: getAdminOverviewData(), mode: 'mock' })
  }

  if (path === 'users') {
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase()
    const role = url.searchParams.get('role') ?? 'all'
    const status = url.searchParams.get('status') ?? 'all'

    const filtered = db.adminUsers.filter((user) => {
      const matchesQ = !q || `${user.name} ${user.email}`.toLowerCase().includes(q)
      const matchesRole = role === 'all' || user.role === role
      const matchesStatus = status === 'all' || user.status === status
      return matchesQ && matchesRole && matchesStatus
    })

    const paginated = paginateList(
      filtered,
      url.searchParams.get('page'),
      url.searchParams.get('limit'),
      5,
    )

    const stats = {
      total: db.adminUsers.length,
      active: db.adminUsers.filter((u) => u.status === 'Active').length,
      inactive: db.adminUsers.filter((u) => u.status === 'Inactive').length,
      instructors: db.adminUsers.filter((u) => u.role === 'instructor').length,
    }

    return Response.json({ data: { ...paginated, stats }, mode: 'mock' })
  }

  if (path === 'institutions') {
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase()
    const plan = url.searchParams.get('plan') ?? 'all'
    const status = url.searchParams.get('status') ?? 'all'

    const filtered = db.institutions.filter((org) => {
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
      total: db.institutions.length,
      active: db.institutions.filter((o) => o.status === 'Active').length,
      inactive: db.institutions.filter((o) => o.status === 'Inactive').length,
      totalSeats: db.institutions.reduce((sum, o) => sum + o.activeStudents, 0),
    }

    return Response.json({ data: { ...paginated, stats }, mode: 'mock' })
  }

  if (path === 'courses') {
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase()
    const category = url.searchParams.get('category') ?? 'all'
    const level = url.searchParams.get('level') ?? 'all'
    const pricing = url.searchParams.get('pricing') ?? 'all'
    const status = url.searchParams.get('status') ?? 'all'

    const filtered = db.courses.filter((course) => {
      const matchesQ =
        !q ||
        `${course.title} ${course.subtitle} ${course.instructor} ${course.category}`
          .toLowerCase()
          .includes(q)
      const matchesCategory = category === 'all' || course.category === category
      const matchesLevel = level === 'all' || course.level === level
      const matchesPricing =
        pricing === 'all' ||
        (pricing === 'free' && course.isFree) ||
        (pricing === 'paid' && !course.isFree)
      const matchesStatus = status === 'all' || course.status === status
      return matchesQ && matchesCategory && matchesLevel && matchesPricing && matchesStatus
    })

    const paginated = paginateList(
      filtered,
      url.searchParams.get('page'),
      url.searchParams.get('limit'),
      5,
    )

    const stats = {
      total: db.courses.length,
      published: db.courses.filter((c) => c.status === 'published').length,
      freeCount: db.courses.filter((c) => c.isFree).length,
      paidCount: db.courses.filter((c) => !c.isFree).length,
    }

    return Response.json({ data: { ...paginated, stats }, mode: 'mock' })
  }

  if (path === 'masters') {
    if (url.searchParams.get('bundle') === 'true') {
      return Response.json({ data: getCourseMastersBundle(true), mode: 'mock' })
    }

    const kindParam = url.searchParams.get('kind')
    const kind: MasterKind =
      kindParam === 'level' || kindParam === 'duration' || kindParam === 'instructor'
        ? kindParam
        : 'category'
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase()
    const status = url.searchParams.get('status') ?? 'all'

    const byKind = db.masters.filter((m) => m.kind === kind)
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

    const validCourseIds = sanitizeCourseIds(body?.courseIds, db.courses)

    const newUser: AdminUserRow = {
      id: `u-${Date.now()}`,
      name,
      email,
      phone: typeof body?.phone === 'string' ? body.phone.trim() : '',
      role: body?.role === 'instructor' ? 'instructor' : 'student',
      status: 'Active',
      courseIds: validCourseIds,
      enrolledOrAssigned: validCourseIds.length,
      joinedAt: 'Dec 2026',
      bio: typeof body?.bio === 'string' ? body.bio.trim() : '',
    }

    db.adminUsers.unshift(newUser)
    return Response.json({ data: newUser, mode: 'mock' }, { status: 201 })
  }

  if (path === 'institutions') {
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
      activeCourses: 0,
      status: 'Active',
      joinedAt: 'Dec 2026',
      notes: typeof body?.notes === 'string' ? body.notes.trim() : '',
    }

    db.institutions.unshift(newOrg)
    return Response.json({ data: newOrg, mode: 'mock' }, { status: 201 })
  }

  if (path === 'courses') {
    const title = typeof body?.title === 'string' ? body.title.trim() : ''
    if (!title) {
      return Response.json({ error: 'Course title is required.' }, { status: 400 })
    }

    const instructorMaster = db.masters.find(
      (m) => m.kind === 'instructor' && m.id === body?.instructorId,
    )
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
      instructorId: instructorMaster?.id ?? 'inst-1',
      instructor: instructorMaster?.name ?? 'Nadia Rahman',
      instructorTitle: instructorMaster?.subtitle ?? 'Course Instructor',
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
    return Response.json({ data: newCourse, mode: 'mock' }, { status: 201 })
  }

  if (path === 'masters') {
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

  if (path === 'courses') {
    const course = db.courses.find((c) => c.id === body?.courseId)
    if (!course) {
      return Response.json({ error: 'Course not found' }, { status: 404 })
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
      const inst = db.masters.find(
        (m) => m.kind === 'instructor' && m.id === body.instructorId,
      )
      if (inst) {
        course.instructorId = inst.id
        course.instructor = inst.name
        course.instructorTitle = inst.subtitle || 'Course Instructor'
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

    if (typeof body.name === 'string' && body.name.trim()) {
      user.name = body.name.trim()
    }
    if (typeof body.phone === 'string') {
      user.phone = body.phone.trim()
    }
    if (body.role === 'student' || body.role === 'instructor') {
      user.role = body.role
    }
    if (body.status === 'Active' || body.status === 'Inactive') {
      user.status = body.status
    }
    if (Array.isArray(body.courseIds)) {
      const validCourseIds = sanitizeCourseIds(body.courseIds, db.courses)
      user.courseIds = validCourseIds
      user.enrolledOrAssigned = validCourseIds.length
    }
    if (typeof body.bio === 'string') {
      user.bio = body.bio.trim()
    }

    return Response.json({ data: user, mode: 'mock' })
  }

  if (path === 'institutions') {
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

    return Response.json({ data: org, mode: 'mock' })
  }

  if (path === 'masters') {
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

  return Response.json({ error: 'Admin mock endpoint not found' }, { status: 404 })
}
