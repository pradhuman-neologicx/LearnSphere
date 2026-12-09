import { getCourseMastersBundle, getMockDb, getWebsiteHomeData } from '@/lib/mock/store'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ resource: string[] }> },
) {
  const { resource } = await params
  const db = getMockDb()
  const path = resource.join('/')

  if (path === 'home') {
    return Response.json({ data: getWebsiteHomeData(), mode: 'mock' })
  }

  if (path === 'filters') {
    const bundle = getCourseMastersBundle(true)
    return Response.json({
      data: {
        categories: bundle.categories.map((c) => c.name),
        levels: bundle.levels.map((l) => l.name),
      },
      mode: 'mock',
    })
  }

  if (path === 'courses') {
    const url = new URL(request.url)
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase()
    const category = url.searchParams.get('category') ?? 'All'
    const level = url.searchParams.get('level') ?? 'All'
    const pricing = url.searchParams.get('pricing') ?? 'all'

    const filtered = db.courses.filter((course) => {
      if (course.status !== 'published') return false
      const matchesQuery =
        !q ||
        `${course.title} ${course.subtitle} ${course.instructor} ${course.category}`
          .toLowerCase()
          .includes(q)
      const matchesCategory =
        category === 'All' || course.category.toLowerCase() === category.toLowerCase()
      const matchesLevel = level === 'All' || course.level === level
      const matchesPricing =
        pricing === 'all' ||
        (pricing === 'free' && course.isFree) ||
        (pricing === 'paid' && !course.isFree)

      return matchesQuery && matchesCategory && matchesLevel && matchesPricing
    })

    return Response.json({ data: filtered, mode: 'mock' })
  }

  if (resource[0] === 'courses' && resource[1]) {
    const slug = decodeURIComponent(resource[1])
    const course = db.courses.find((c) => c.slug === slug)
    if (!course) {
      return Response.json({ error: 'Course not found' }, { status: 404 })
    }
    const isEnrolled = db.enrollments.some((e) => e.courseId === course.id)
    return Response.json({ data: { course, isEnrolled }, mode: 'mock' })
  }

  return Response.json({ error: 'Website mock endpoint not found' }, { status: 404 })
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ resource: string[] }> },
) {
  const { resource } = await params
  if (resource.join('/') !== 'contact') {
    return Response.json({ error: 'Website mock endpoint not found' }, { status: 404 })
  }

  const body = await request.json().catch(() => null)
  if (
    !body ||
    typeof body.name !== 'string' ||
    typeof body.email !== 'string' ||
    typeof body.message !== 'string'
  ) {
    return Response.json({ error: 'Please complete all required fields.' }, { status: 400 })
  }

  return Response.json(
    {
      data: {
        received: true,
        reference: `LS-ENQ-${Math.floor(1000 + Math.random() * 9000)}`,
        submittedAt: new Date().toISOString(),
      },
      mode: 'mock',
    },
    { status: 201 },
  )
}
