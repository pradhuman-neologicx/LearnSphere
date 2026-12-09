import type {
  AdminOverview,
  AdminUserRow,
  AppNotification,
  Assessment,
  AssessmentAttempt,
  Assignment,
  AuthUser,
  Certificate,
  Course,
  CourseEnrollment,
  CourseMastersBundle,
  Institution,
  InstructorOverview,
  InstructorStudentRow,
  MasterRecord,
  OnlineClass,
  StudentDashboardSummary,
  StudentProfile,
  UserRole,
} from '@/lib/api/types'
import { API_BASE_URL, IS_MOCK_API } from '@/lib/api/config'
import { coursesSeed, instructorsSeed, mastersSeed } from './seeds/courses'
import {
  adminUsersSeed,
  assessmentHistorySeed,
  assessmentsSeed,
  assignmentsSeed,
  certificatesSeed,
  classesSeed,
  enrollmentsSeed,
  institutionsSeed,
  instructorStudentsSeed,
  notificationsSeed,
  platformStatsSeed,
  studentProfileSeed,
  testimonialsSeed,
} from './seeds/portal'

type MockDatabase = {
  courses: Course[]
  enrollments: CourseEnrollment[]
  assessments: Assessment[]
  assessmentHistory: AssessmentAttempt[]
  assignments: Assignment[]
  classes: OnlineClass[]
  certificates: Certificate[]
  notifications: AppNotification[]
  studentProfile: StudentProfile
  instructorStudents: InstructorStudentRow[]
  adminUsers: AdminUserRow[]
  institutions: Institution[]
  masters: MasterRecord[]
  currentUser: AuthUser
}

function createInitialDb(): MockDatabase {
  return {
    courses: structuredClone(coursesSeed),
    enrollments: structuredClone(enrollmentsSeed),
    assessments: structuredClone(assessmentsSeed),
    assessmentHistory: structuredClone(assessmentHistorySeed),
    assignments: structuredClone(assignmentsSeed),
    classes: structuredClone(classesSeed),
    certificates: structuredClone(certificatesSeed),
    notifications: structuredClone(notificationsSeed),
    studentProfile: structuredClone(studentProfileSeed),
    instructorStudents: structuredClone(instructorStudentsSeed),
    adminUsers: structuredClone(adminUsersSeed),
    institutions: structuredClone(institutionsSeed),
    masters: structuredClone(mastersSeed),
    currentUser: {
      id: studentProfileSeed.id,
      name: studentProfileSeed.name,
      email: studentProfileSeed.email,
      role: 'student',
      initials: 'AM',
    },
  }
}

const MOCK_DB_VERSION = 'v2-inr'

const globalForMock = globalThis as typeof globalThis & {
  __learnSphereMockDb?: MockDatabase
  __learnSphereMockDbVersion?: string
}

export function getMockDb(): MockDatabase {
  if (
    !globalForMock.__learnSphereMockDb ||
    globalForMock.__learnSphereMockDbVersion !== MOCK_DB_VERSION
  ) {
    globalForMock.__learnSphereMockDb = createInitialDb()
    globalForMock.__learnSphereMockDbVersion = MOCK_DB_VERSION
  }
  return globalForMock.__learnSphereMockDb
}

function findLessonTitle(course: Course, lessonId: string): string {
  for (const mod of course.modules) {
    const match = mod.lessons.find((l) => l.id === lessonId)
    if (match) return match.title
  }
  return course.modules[0]?.lessons[0]?.title ?? 'Introduction'
}

export function getWebsiteHomeData() {
  const db = getMockDb()
  const published = db.courses.filter((c) => c.status === 'published')
  const categoryMap = new Map<string, number>()

  for (const course of published) {
    categoryMap.set(course.category, (categoryMap.get(course.category) ?? 0) + 1)
  }

  const descriptions: Record<string, string> = {
    Design: 'User research, wireframing, and product interfaces.',
    'Data & Technology': 'Python analytics, visual clarity, and practical modeling.',
    Business: 'Creative leadership, teamwork, and product strategy.',
    Writing: 'Clear narratives, editorial craft, and persuasive memos.',
    'AI & Productivity': 'Ethical AI tutoring, study workflows, and synthesis.',
  }

  const categories = Array.from(categoryMap.entries()).map(([name, count]) => ({
    name,
    count,
    description: descriptions[name] ?? 'Structured courses with real projects.',
  }))

  return {
    featuredCourses: published.filter((c) => c.featured).slice(0, 4),
    categories,
    stats: platformStatsSeed,
    testimonials: testimonialsSeed,
  }
}

export function getStudentDashboardData(): StudentDashboardSummary {
  const db = getMockDb()
  const enrolledCourses = db.enrollments
    .map((enrollment) => {
      const course = db.courses.find((c) => c.id === enrollment.courseId)
      return course ? { course, enrollment } : null
    })
    .filter((item): item is { course: Course; enrollment: CourseEnrollment } => item !== null)

  const totalEnrolled = enrolledCourses.length
  const completed = enrolledCourses.filter((e) => e.enrollment.status === 'Completed').length
  const inProgress = enrolledCourses.filter((e) => e.enrollment.status === 'In Progress').length
  const overallProgress = totalEnrolled
    ? Math.round(
        enrolledCourses.reduce((sum, item) => sum + item.enrollment.progressPercent, 0) /
          totalEnrolled,
      )
    : 0

  const recentlyAccessed = enrolledCourses.slice(0, 3).map(({ course, enrollment }) => ({
    course,
    enrollment,
    lastLessonTitle: findLessonTitle(course, enrollment.lastAccessedLessonId),
  }))

  return {
    profile: db.studentProfile,
    metrics: {
      totalEnrolled,
      inProgress,
      completed,
      overallProgress,
    },
    enrolledCourses,
    recentlyAccessed,
    upcomingClasses: db.classes.filter((c) => c.status === 'upcoming'),
    pendingAssignments: db.assignments.filter((a) => a.status === 'Pending'),
    unreadNotificationsCount: db.notifications.filter((n) => !n.read).length,
  }
}

export function enrollStudentInCourse(courseId: string) {
  const db = getMockDb()
  const existing = db.enrollments.find((e) => e.courseId === courseId)
  if (existing) {
    return { enrollment: existing, alreadyEnrolled: true }
  }

  const course = db.courses.find((c) => c.id === courseId)
  if (!course) return null

  const firstLessonId = course.modules[0]?.lessons[0]?.id ?? ''
  const enrollment: CourseEnrollment = {
    courseId: course.id,
    enrolledAt: new Date().toISOString().slice(0, 10),
    completedLessonIds: [],
    lastAccessedLessonId: firstLessonId,
    lastAccessedAt: 'Just now',
    progressPercent: 0,
    status: 'Not Started',
  }

  db.enrollments.unshift(enrollment)
  db.notifications.unshift({
    id: `n-${Date.now()}`,
    category: 'announcement',
    title: `Enrolled in ${course.title}`,
    message: 'Your curriculum, resources, and progress tracker are ready.',
    courseTitle: course.title,
    timeAgo: 'Just now',
    read: false,
  })

  return { enrollment, alreadyEnrolled: false }
}

export function updateStudentLessonProgress(
  courseId: string,
  lessonId: string,
  completed?: boolean,
) {
  const db = getMockDb()
  const enrollment = db.enrollments.find((e) => e.courseId === courseId)
  const course = db.courses.find((c) => c.id === courseId)
  if (!enrollment || !course) return null

  enrollment.lastAccessedLessonId = lessonId
  enrollment.lastAccessedAt = 'Just now'

  if (completed && !enrollment.completedLessonIds.includes(lessonId)) {
    enrollment.completedLessonIds.push(lessonId)
  }

  const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0) || 1
  const percent = Math.min(
    100,
    Math.round((enrollment.completedLessonIds.length / totalLessons) * 100),
  )
  enrollment.progressPercent = percent
  enrollment.status =
    percent === 100 ? 'Completed' : percent > 0 ? 'In Progress' : 'Not Started'

  let newCertificate: Certificate | null = null
  if (percent === 100 && !db.certificates.some((c) => c.courseId === course.id)) {
    newCertificate = {
      id: `cert-${Date.now()}`,
      certificateNumber: `LS-2026-${course.id.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
      courseId: course.id,
      courseTitle: course.title,
      studentName: db.studentProfile.name,
      instructor: course.instructor,
      issuedDate: 'December 5, 2026',
      gradeLabel: 'Completed · 100%',
    }
    db.certificates.unshift(newCertificate)
    db.notifications.unshift({
      id: `n-${Date.now() + 1}`,
      category: 'completion',
      title: `Course completed: ${course.title}`,
      message: `Certificate ${newCertificate.certificateNumber} is now available to download.`,
      courseTitle: course.title,
      timeAgo: 'Just now',
      read: false,
    })
  }

  return { enrollment, newCertificate }
}

export function submitStudentAssessment(
  assessmentId: string,
  answers: Record<string, number>,
): AssessmentAttempt | null {
  const db = getMockDb()
  const assessment = db.assessments.find((a) => a.id === assessmentId)
  if (!assessment) return null

  let score = 0
  let totalPoints = 0
  for (const question of assessment.questions) {
    totalPoints += question.points
    if (answers[question.id] === question.correctIndex) {
      score += question.points
    }
  }

  const percentage = totalPoints > 0 ? Math.round((score / totalPoints) * 100) : 0
  const attempt: AssessmentAttempt = {
    id: `att-${Date.now()}`,
    assessmentId: assessment.id,
    assessmentTitle: assessment.title,
    courseTitle: assessment.courseTitle,
    submittedAt: 'Just now',
    score,
    totalPoints,
    percentage,
    passed: percentage >= assessment.passingScore,
    answers,
  }

  db.assessmentHistory.unshift(attempt)
  return attempt
}

export function getInstructorOverviewData(): InstructorOverview {
  const db = getMockDb()
  const instructor = instructorsSeed[0]
  return {
    instructor,
    metrics: {
      activeCourses: db.courses.filter((c) => c.status === 'published').length,
      totalStudents: db.instructorStudents.length,
      pendingReviews: db.assignments.filter((a) => a.status === 'Submitted').length,
      upcomingSessions: db.classes.filter((c) => c.status === 'upcoming').length,
    },
    courses: db.courses,
    classes: db.classes,
    assignments: db.assignments,
    assessments: db.assessments,
    students: db.instructorStudents,
  }
}

export function getCourseMastersBundle(activeOnly = true): CourseMastersBundle {
  const db = getMockDb()
  const source = activeOnly ? db.masters.filter((m) => m.status === 'Active') : db.masters
  return {
    categories: source.filter((m) => m.kind === 'category'),
    levels: source.filter((m) => m.kind === 'level'),
    durations: source.filter((m) => m.kind === 'duration'),
    instructors: source.filter((m) => m.kind === 'instructor'),
  }
}

export function getAdminOverviewData(): AdminOverview {
  const db = getMockDb()
  return {
    metrics: {
      totalUsers: db.adminUsers.length,
      totalCourses: db.courses.length,
      activeEnrollments: db.enrollments.length,
      partnerInstitutions: db.institutions.length,
    },
    users: db.adminUsers,
    courses: db.courses,
    institutions: db.institutions,
    masters: db.masters,
    apiMode: IS_MOCK_API ? 'mock' : 'production',
    apiBaseUrl: API_BASE_URL,
  }
}

export function setCurrentRoleUser(role: UserRole, email?: string, name?: string) {
  const db = getMockDb()
  const presets: Record<UserRole, AuthUser> = {
    student: {
      id: db.studentProfile.id,
      name: name || db.studentProfile.name,
      email: email || db.studentProfile.email,
      role: 'student',
      initials: 'AM',
    },
    instructor: {
      id: 'inst-1',
      name: name || 'Nadia Rahman',
      email: email || 'nadia.rahman@learnsphere.edu',
      role: 'instructor',
      initials: 'NR',
    },
    admin: {
      id: 'adm-1',
      name: name || 'Platform Admin',
      email: email || 'admin@learnsphere.edu',
      role: 'admin',
      initials: 'PA',
    },
  }
  db.currentUser = presets[role]
  return db.currentUser
}
