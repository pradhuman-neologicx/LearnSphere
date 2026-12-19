import type {
  AdminOverview,
  AdminSessionContext,
  AdminUserRow,
  AppNotification,
  Assessment,
  AssessmentAttempt,
  Assignment,
  AssignmentStatus,
  AssignmentSubmission,
  AuthUser,
  Certificate,
  Course,
  CourseEnrollment,
  CourseMastersBundle,
  Institution,
  InstructorOverview,
  InstructorStudentRow,
  InstructorSummary,
  MasterRecord,
  OnlineClass,
  QuizQuestion,
  StudentAssignmentItem,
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

const MOCK_DB_VERSION = 'v8-super-admin-rbac'

export type StoredAssignmentFile = {
  id: string
  fileName: string
  mimeType: string
  sizeBytes: number
  data: Uint8Array
}

const globalForMock = globalThis as typeof globalThis & {
  __learnSphereMockDb?: MockDatabase
  __learnSphereMockDbVersion?: string
  __learnSphereAssignmentFiles?: Map<string, StoredAssignmentFile>
}

export function getAssignmentFileStore(): Map<string, StoredAssignmentFile> {
  if (!globalForMock.__learnSphereAssignmentFiles) {
    globalForMock.__learnSphereAssignmentFiles = new Map()
  }
  return globalForMock.__learnSphereAssignmentFiles
}

function escapePdfText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
}

function buildSamplePdfBytes(title: string, lines: string[]): Uint8Array {
  const textCommands = [
    'BT',
    '/F1 16 Tf',
    '54 740 Td',
    `(${escapePdfText(title)}) Tj`,
    '/F1 11 Tf',
    '0 -28 Td',
    ...lines.flatMap((line) => [`(${escapePdfText(line)}) Tj`, '0 -18 Td']),
    'ET',
  ].join('\n')

  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${Buffer.byteLength(textCommands, 'utf8')} >> stream\n${textCommands}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
  ]

  let pdf = '%PDF-1.4\n'
  const offsets: number[] = [0]
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'))
    pdf += `${obj}\n`
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8')
  pdf += `xref\n0 ${objects.length + 1}\n`
  pdf += '0000000000 65535 f \n'
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  return new Uint8Array(Buffer.from(pdf, 'utf8'))
}

export function storeAssignmentFile(input: {
  id?: string
  fileName: string
  mimeType: string
  data: Uint8Array
}): StoredAssignmentFile {
  const store = getAssignmentFileStore()
  const id = input.id ?? `file-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const record: StoredAssignmentFile = {
    id,
    fileName: input.fileName,
    mimeType: input.mimeType || 'application/octet-stream',
    sizeBytes: input.data.byteLength,
    data: input.data,
  }
  store.set(id, record)
  return record
}

export function getAssignmentFile(fileId: string): StoredAssignmentFile | null {
  const store = getAssignmentFileStore()
  const existing = store.get(fileId)
  if (existing) return existing

  // Lazily synthesize a real readable PDF for pre-seeded sample submissions
  const db = getMockDb()
  for (const assignment of db.assignments) {
    const sub = assignment.submissions.find((s) => s.submittedFileId === fileId)
    if (sub && sub.submittedFileName) {
      const data = buildSamplePdfBytes(`LearnSphere Submission - ${assignment.title}`, [
        `Course: ${assignment.courseTitle}`,
        `Student: ${sub.studentName} (${sub.studentEmail})`,
        `File: ${sub.submittedFileName}`,
        `Submitted: ${sub.submittedAt ?? 'Sample submission'}`,
        `Status: ${sub.status}`,
        '',
        sub.submissionNote
          ? `Student Note: ${sub.submissionNote}`
          : 'Sample submission document generated for LearnSphere preview.',
        '',
        'Tip: Upload your own PDF/DOCX/image file from the Student Portal',
        'to see it streamed directly here for instructor review.',
      ])
      return storeAssignmentFile({
        id: fileId,
        fileName: sub.submittedFileName,
        mimeType: sub.submittedFileType || 'application/pdf',
        data,
      })
    }
  }
  return null
}

function formatNowLabel(): string {
  const now = new Date()
  const datePart = now.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  const timePart = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
  return `${datePart} · ${timePart}`
}

function formatDateLabel(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return 'TBD'
  // Convert YYYY-MM-DD from native date input cleanly without TZ shift
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed)
  if (isoMatch) {
    const year = Number(isoMatch[1])
    const month = Number(isoMatch[2]) - 1
    const day = Number(isoMatch[3])
    return new Date(year, month, day).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }
  return trimmed
}

export function computeAssignmentAggregateStatus(
  submissions: AssignmentSubmission[],
): AssignmentStatus {
  if (submissions.length === 0) return 'Pending'
  if (submissions.some((s) => s.status === 'Submitted')) return 'Submitted'
  if (submissions.every((s) => s.status === 'Graded')) return 'Graded'
  return 'Pending'
}

export function isCurrentStudentSubmission(
  sub: AssignmentSubmission,
  db: MockDatabase,
): boolean {
  const profileEmail = db.studentProfile.email.trim().toLowerCase()
  return (
    sub.studentEmail.trim().toLowerCase() === profileEmail ||
    sub.studentId === db.studentProfile.id
  )
}

export function getStudentAssignments(): StudentAssignmentItem[] {
  const db = getMockDb()
  const items: StudentAssignmentItem[] = []
  for (const assignment of db.assignments) {
    const sub = assignment.submissions.find((s) => isCurrentStudentSubmission(s, db))
    if (!sub) continue
    items.push({
      id: assignment.id,
      submissionId: sub.id,
      courseId: assignment.courseId,
      courseTitle: assignment.courseTitle,
      title: assignment.title,
      instructions: assignment.instructions,
      dueDate: assignment.dueDate,
      maxMarks: assignment.maxMarks,
      assignedBy: assignment.assignedBy,
      createdAt: assignment.createdAt,
      status: sub.status,
      submittedFileId: sub.submittedFileId,
      submittedFileName: sub.submittedFileName,
      submittedFileSize: sub.submittedFileSize,
      submittedFileType: sub.submittedFileType,
      submittedAt: sub.submittedAt,
      submissionNote: sub.submissionNote,
      marksAwarded: sub.marksAwarded,
      instructorFeedback: sub.instructorFeedback,
      gradedAt: sub.gradedAt,
    })
  }
  return items
}

export function createInstructorAssignment(input: {
  courseId: string
  title: string
  instructions: string
  dueDate: string
  maxMarks: number
  studentIds: string[]
  assignedBy?: string
}): Assignment | null {
  const db = getMockDb()
  const course = db.courses.find((c) => c.id === input.courseId)
  if (!course) return null

  const uniqueStudentIds = Array.from(new Set(input.studentIds))
  const targetStudents = uniqueStudentIds
    .map(
      (id) =>
        db.instructorStudents.find((s) => s.id === id) ??
        (() => {
          const u = db.adminUsers.find((user) => user.id === id && user.role === 'student')
          if (!u) return undefined
          return {
            id: u.id,
            name: u.name,
            email: u.email,
            courseTitle: course.title,
            progressPercent: 0,
            lastActive: 'Recently enrolled',
            averageScore: 0,
          }
        })(),
    )
    .filter((s): s is InstructorStudentRow => Boolean(s))

  if (targetStudents.length === 0) return null

  const assignmentId = `asg-${Date.now()}`
  const createdAt = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  const submissions: AssignmentSubmission[] = targetStudents.map((student) => ({
    id: `sub-${assignmentId}-${student.id}`,
    assignmentId,
    studentId: student.id,
    studentName: student.name,
    studentEmail: student.email,
    status: 'Pending',
  }))

  const assignment: Assignment = {
    id: assignmentId,
    courseId: course.id,
    courseTitle: course.title,
    title: input.title.trim(),
    instructions: input.instructions.trim(),
    dueDate: formatDateLabel(input.dueDate),
    maxMarks: Math.max(1, Math.round(input.maxMarks || 100)),
    assignedBy: input.assignedBy || course.instructor || 'Nadia Rahman',
    createdAt,
    assignedStudentIds: targetStudents.map((s) => s.id),
    status: 'Pending',
    submissions,
  }

  db.assignments.unshift(assignment)

  // Notify current student if assigned to them
  const isForCurrentStudent = submissions.some((s) => isCurrentStudentSubmission(s, db))
  if (isForCurrentStudent) {
    db.notifications.unshift({
      id: `n-${Date.now()}`,
      category: 'assignment',
      title: `New assignment: ${assignment.title}`,
      message: `${assignment.assignedBy} assigned a new deliverable due ${assignment.dueDate} (${assignment.maxMarks} marks).`,
      courseTitle: assignment.courseTitle,
      timeAgo: 'Just now',
      read: false,
    })
  }

  return assignment
}

export function updateAdminAssignment(
  assignmentId: string,
  input: {
    courseId: string
    title: string
    instructions: string
    dueDate: string
    maxMarks: number
    studentIds: string[]
  },
): Assignment | { error: string; status: number } {
  const db = getMockDb()
  const assignment = db.assignments.find((a) => a.id === assignmentId)
  if (!assignment) {
    return { error: 'Assignment not found.', status: 404 }
  }
  const course = db.courses.find((c) => c.id === input.courseId)
  if (!course) {
    return { error: 'Selected course not found.', status: 400 }
  }
  const uniqueIds = Array.from(new Set(input.studentIds))
  if (uniqueIds.length === 0) {
    return { error: 'Select at least one student.', status: 400 }
  }

  const allStudents = getAllAdminStudents(db)
  const existingByStudentId = new Map(
    assignment.submissions.map((sub) => [sub.studentId, sub]),
  )

  const nextSubmissions: AssignmentSubmission[] = uniqueIds
    .map((sid) => {
      const existing = existingByStudentId.get(sid)
      if (existing) return existing
      const student = allStudents.find((s) => s.id === sid)
      if (!student) return null
      return {
        id: `sub-${Date.now()}-${sid}`,
        assignmentId: assignment.id,
        studentId: student.id,
        studentName: student.name,
        studentEmail: student.email,
        status: 'Pending' as const,
      }
    })
    .filter((item): item is AssignmentSubmission => item !== null)

  assignment.courseId = course.id
  assignment.courseTitle = course.title
  assignment.title = input.title.trim()
  assignment.instructions = input.instructions.trim()
  assignment.dueDate = formatDateLabel(input.dueDate)
  assignment.maxMarks = Math.max(1, Number(input.maxMarks) || 100)
  assignment.assignedStudentIds = nextSubmissions.map((s) => s.studentId)
  assignment.submissions = nextSubmissions
  assignment.status = computeAssignmentAggregateStatus(nextSubmissions)

  return assignment
}

export function deleteInstructorAssignment(assignmentId: string): boolean {
  const db = getMockDb()
  const idx = db.assignments.findIndex((a) => a.id === assignmentId)
  if (idx === -1) return false
  const [removed] = db.assignments.splice(idx, 1)
  const fileStore = getAssignmentFileStore()
  for (const sub of removed.submissions) {
    if (sub.submittedFileId) {
      fileStore.delete(sub.submittedFileId)
    }
  }
  return true
}

export function submitStudentAssignment(input: {
  assignmentId: string
  fileName: string
  fileId?: string
  fileSize?: number
  fileType?: string
  note?: string
}): StudentAssignmentItem | null {
  const db = getMockDb()
  const assignment = db.assignments.find((a) => a.id === input.assignmentId)
  if (!assignment) return null

  const sub = assignment.submissions.find((s) => isCurrentStudentSubmission(s, db))
  if (!sub) return null

  sub.status = 'Submitted'
  sub.submittedFileId = input.fileId ?? sub.submittedFileId
  sub.submittedFileName = input.fileName
  sub.submittedFileSize = input.fileSize
  sub.submittedFileType = input.fileType
  sub.submittedAt = formatNowLabel()
  sub.submissionNote = input.note?.trim() ? input.note.trim() : undefined

  // Clear previous grade only if somehow resubmitted
  sub.marksAwarded = undefined
  sub.instructorFeedback = undefined
  sub.gradedAt = undefined

  assignment.status = computeAssignmentAggregateStatus(assignment.submissions)
  assignment.submittedFileName = sub.submittedFileName
  assignment.submittedAt = sub.submittedAt
  assignment.submissionNote = sub.submissionNote

  return getStudentAssignments().find((item) => item.id === assignment.id) ?? null
}

export function gradeAssignmentSubmission(input: {
  assignmentId: string
  submissionId?: string
  marksAwarded: number
  instructorFeedback: string
}): { assignment: Assignment; submission: AssignmentSubmission } | { error: string; status: number } {
  const db = getMockDb()
  const assignment = db.assignments.find((a) => a.id === input.assignmentId)
  if (!assignment) {
    return { error: 'Assignment not found.', status: 404 }
  }

  const sub = input.submissionId
    ? assignment.submissions.find((s) => s.id === input.submissionId)
    : assignment.submissions.find((s) => s.status === 'Submitted') ??
      assignment.submissions.find((s) => s.status === 'Graded')

  if (!sub) {
    return { error: 'Student submission not found.', status: 404 }
  }
  if (sub.status === 'Pending' || !sub.submittedFileName) {
    return {
      error: 'Cannot publish grade until the student uploads their assignment file.',
      status: 400,
    }
  }

  const numericMarks = Number(input.marksAwarded)
  if (Number.isNaN(numericMarks) || numericMarks < 0 || numericMarks > assignment.maxMarks) {
    return {
      error: `Marks must be between 0 and ${assignment.maxMarks}.`,
      status: 400,
    }
  }

  sub.status = 'Graded'
  sub.marksAwarded = Math.round(numericMarks * 100) / 100
  sub.instructorFeedback = input.instructorFeedback.trim()
    ? input.instructorFeedback.trim()
    : 'Well done—submission reviewed and evaluated.'
  sub.gradedAt = formatNowLabel()

  assignment.status = computeAssignmentAggregateStatus(assignment.submissions)
  if (isCurrentStudentSubmission(sub, db)) {
    assignment.marksAwarded = sub.marksAwarded
    assignment.instructorFeedback = sub.instructorFeedback
    db.notifications.unshift({
      id: `n-${Date.now()}`,
      category: 'assignment',
      title: `Grade published: ${assignment.title}`,
      message: `You scored ${sub.marksAwarded}/${assignment.maxMarks}. Check instructor feedback in Assignments.`,
      courseTitle: assignment.courseTitle,
      timeAgo: 'Just now',
      read: false,
    })
  }

  return { assignment, submission: sub }
}

export function getMockDb(): MockDatabase {
  const existing = globalForMock.__learnSphereMockDb
  const hasValidAssignments =
    existing &&
    Array.isArray(existing.assignments) &&
    existing.assignments.every((a) => Array.isArray(a.submissions))
  const hasValidAssessments =
    existing &&
    Array.isArray(existing.assessments) &&
    existing.assessments.every((q) => Array.isArray(q.assignedStudentIds)) &&
    Array.isArray(existing.assessmentHistory) &&
    existing.assessmentHistory.every((h) => typeof h.studentEmail === 'string')
  const hasValidInstitutions =
    existing &&
    Array.isArray(existing.institutions) &&
    existing.institutions.every((org) => typeof org.activeInstructors === 'number') &&
    Array.isArray(existing.courses) &&
    existing.courses.every((c) => typeof c.institutionId === 'string') &&
    Array.isArray(existing.adminUsers) &&
    existing.adminUsers.every((u) => 'institutionId' in u) &&
    existing.adminUsers.some((u) => u.role === 'admin') &&
    Array.isArray(existing.classes) &&
    existing.classes.every((cls) => 'institutionId' in cls)

  if (
    !existing ||
    globalForMock.__learnSphereMockDbVersion !== MOCK_DB_VERSION ||
    !hasValidAssignments ||
    !hasValidAssessments ||
    !hasValidInstitutions
  ) {
    globalForMock.__learnSphereMockDb = createInitialDb()
    globalForMock.__learnSphereMockDbVersion = MOCK_DB_VERSION
  }
  return globalForMock.__learnSphereMockDb!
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
    stats: {
      ...platformStatsSeed,
      partnerInstitutions: String(
        db.institutions.filter((org) => org.status === 'Active').length,
      ),
    },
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
    pendingAssignments: getStudentAssignments().filter((a) => a.status === 'Pending'),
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

export function isCurrentStudentEmail(email: string, studentId: string, db: MockDatabase): boolean {
  const profileEmail = db.studentProfile.email.trim().toLowerCase()
  const matchedRoster = db.instructorStudents.find(
    (s) => s.email.trim().toLowerCase() === profileEmail,
  )
  return (
    email.trim().toLowerCase() === profileEmail ||
    studentId === db.studentProfile.id ||
    (matchedRoster ? studentId === matchedRoster.id : false)
  )
}

export function getStudentAssessmentsData(): {
  assessments: Assessment[]
  history: AssessmentAttempt[]
} {
  const db = getMockDb()
  const profileEmail = db.studentProfile.email.trim().toLowerCase()
  const matchedRoster = db.instructorStudents.find(
    (s) => s.email.trim().toLowerCase() === profileEmail,
  )
  const studentRosterIds = new Set<string>([db.studentProfile.id])
  if (matchedRoster) studentRosterIds.add(matchedRoster.id)

  const assessments = db.assessments.filter((q) => {
    const ids = q.assignedStudentIds ?? []
    return ids.some((id) => studentRosterIds.has(id))
  })
  const history = db.assessmentHistory.filter((h) =>
    isCurrentStudentEmail(h.studentEmail, h.studentId, db),
  )

  return { assessments, history }
}

export function createInstructorAssessment(input: {
  courseId: string
  title: string
  description: string
  durationMinutes: number
  passingScore: number
  studentIds: string[]
  questions: Array<{
    type: 'mcq' | 'true-false'
    prompt: string
    options: string[]
    correctIndex: number
    explanation: string
    points: number
  }>
}): Assessment | { error: string; status: number } {
  const db = getMockDb()
  const course = db.courses.find((c) => c.id === input.courseId)
  if (!course) {
    return { error: 'Selected course not found.', status: 400 }
  }
  const uniqueIds = Array.from(new Set(input.studentIds)).filter(
    (id) =>
      db.instructorStudents.some((s) => s.id === id) ||
      db.adminUsers.some((u) => u.id === id && u.role === 'student'),
  )
  if (uniqueIds.length === 0) {
    return { error: 'Select at least one student to assign this assessment.', status: 400 }
  }
  if (!input.questions || input.questions.length === 0) {
    return { error: 'Add at least one question to the assessment.', status: 400 }
  }

  const assessmentId = `quiz-${Date.now()}`
  const questions: QuizQuestion[] = input.questions.map((q, idx) => ({
    id: `${assessmentId}-q${idx + 1}`,
    type: q.type === 'true-false' ? 'true-false' : 'mcq',
    prompt: q.prompt.trim(),
    options:
      q.type === 'true-false'
        ? ['True', 'False']
        : q.options.map((o) => o.trim()).filter(Boolean),
    correctIndex: Math.max(0, Math.min(q.correctIndex, Math.max(0, q.options.length - 1))),
    explanation: q.explanation.trim() || 'Review the corresponding lesson for a deeper explanation.',
    points: Math.max(1, Math.round(Number(q.points) || 10)),
  }))

  const createdAt = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  const assessment: Assessment = {
    id: assessmentId,
    courseId: course.id,
    courseTitle: course.title,
    title: input.title.trim(),
    description: input.description.trim(),
    durationMinutes: Math.max(1, Math.round(Number(input.durationMinutes) || 10)),
    passingScore: Math.max(1, Math.min(100, Math.round(Number(input.passingScore) || 70))),
    assignedBy: course.instructor || 'Nadia Rahman',
    createdAt,
    assignedStudentIds: uniqueIds,
    questions,
  }

  db.assessments.unshift(assessment)

  const profileEmail = db.studentProfile.email.trim().toLowerCase()
  const matchedRoster = db.instructorStudents.find(
    (s) => s.email.trim().toLowerCase() === profileEmail,
  )
  const isForCurrentStudent =
    uniqueIds.includes(db.studentProfile.id) ||
    (matchedRoster ? uniqueIds.includes(matchedRoster.id) : false)

  if (isForCurrentStudent) {
    db.notifications.unshift({
      id: `n-${Date.now()}`,
      category: 'assessment',
      title: `New assessment: ${assessment.title}`,
      message: `${assessment.assignedBy} assigned a ${assessment.questions.length}-question quiz (${assessment.durationMinutes} min, pass ${assessment.passingScore}%).`,
      courseTitle: assessment.courseTitle,
      timeAgo: 'Just now',
      read: false,
    })
  }

  return assessment
}

export function updateInstructorAssessment(
  assessmentId: string,
  input: {
    courseId: string
    title: string
    description: string
    durationMinutes: number
    passingScore: number
    studentIds: string[]
    questions: Array<{
      id?: string
      type: 'mcq' | 'true-false'
      prompt: string
      options: string[]
      correctIndex: number
      explanation: string
      points: number
    }>
  },
): Assessment | { error: string; status: number } {
  const db = getMockDb()
  const target = db.assessments.find((a) => a.id === assessmentId)
  if (!target) {
    return { error: 'Assessment not found.', status: 404 }
  }
  const course = db.courses.find((c) => c.id === input.courseId)
  if (!course) {
    return { error: 'Selected course not found.', status: 400 }
  }
  const uniqueIds = Array.from(new Set(input.studentIds)).filter(
    (id) =>
      db.instructorStudents.some((s) => s.id === id) ||
      db.adminUsers.some((u) => u.id === id && u.role === 'student'),
  )
  if (uniqueIds.length === 0) {
    return { error: 'Select at least one student.', status: 400 }
  }
  if (!input.questions || input.questions.length === 0) {
    return { error: 'Add at least one question.', status: 400 }
  }

  target.courseId = course.id
  target.courseTitle = course.title
  target.title = input.title.trim()
  target.description = input.description.trim()
  target.durationMinutes = Math.max(1, Math.round(Number(input.durationMinutes) || 10))
  target.passingScore = Math.max(1, Math.min(100, Math.round(Number(input.passingScore) || 70)))
  target.assignedStudentIds = uniqueIds
  target.questions = input.questions.map((q, idx) => ({
    id: q.id || `${target.id}-q${Date.now()}-${idx + 1}`,
    type: q.type === 'true-false' ? 'true-false' : 'mcq',
    prompt: q.prompt.trim(),
    options:
      q.type === 'true-false'
        ? ['True', 'False']
        : q.options.map((o) => o.trim()).filter(Boolean),
    correctIndex: Math.max(0, Math.min(q.correctIndex, Math.max(0, q.options.length - 1))),
    explanation: q.explanation.trim() || 'Review the corresponding lesson for a deeper explanation.',
    points: Math.max(1, Math.round(Number(q.points) || 10)),
  }))

  return target
}

export function deleteInstructorAssessment(assessmentId: string): boolean {
  const db = getMockDb()
  const idx = db.assessments.findIndex((a) => a.id === assessmentId)
  if (idx === -1) return false
  db.assessments.splice(idx, 1)
  db.assessmentHistory = db.assessmentHistory.filter((h) => h.assessmentId !== assessmentId)
  return true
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

  const profileEmail = db.studentProfile.email.trim().toLowerCase()
  const matchedRoster = db.instructorStudents.find(
    (s) => s.email.trim().toLowerCase() === profileEmail,
  )

  const percentage = totalPoints > 0 ? Math.round((score / totalPoints) * 100) : 0
  const passed = percentage >= assessment.passingScore
  const attempt: AssessmentAttempt = {
    id: `att-${Date.now()}`,
    assessmentId: assessment.id,
    assessmentTitle: assessment.title,
    courseTitle: assessment.courseTitle,
    studentId: matchedRoster?.id ?? db.studentProfile.id,
    studentName: db.studentProfile.name,
    studentEmail: db.studentProfile.email,
    submittedAt: formatNowLabel(),
    score,
    totalPoints,
    percentage,
    passed,
    answers,
  }

  db.assessmentHistory.unshift(attempt)
  db.notifications.unshift({
    id: `n-${Date.now()}`,
    category: 'assessment',
    title: passed
      ? `Assessment passed: ${assessment.title}`
      : `Assessment completed: ${assessment.title}`,
    message: `You scored ${score}/${totalPoints} (${percentage}%). ${passed ? 'Passing score achieved!' : `Passing score is ${assessment.passingScore}%. You can retake anytime.`}`,
    courseTitle: assessment.courseTitle,
    timeAgo: 'Just now',
    read: false,
  })
  return attempt
}

function getActiveInstructorSummary(db: MockDatabase): InstructorSummary {
  const activeEmail =
    db.currentUser.role === 'instructor' ? db.currentUser.email.trim().toLowerCase() : ''
  const activeName =
    db.currentUser.role === 'instructor' ? db.currentUser.name.trim().toLowerCase() : ''

  if (activeEmail || activeName) {
    const adminInst = db.adminUsers.find(
      (u) =>
        u.role === 'instructor' &&
        (u.email.trim().toLowerCase() === activeEmail ||
          u.name.trim().toLowerCase() === activeName),
    )
    const masterInst = db.masters.find(
      (m) =>
        m.kind === 'instructor' &&
        m.name.trim().toLowerCase() === (adminInst?.name.toLowerCase() ?? activeName),
    )
    const seedInst = instructorsSeed.find(
      (i) => i.name.trim().toLowerCase() === (adminInst?.name.toLowerCase() ?? activeName),
    )

    if (seedInst) {
      return seedInst
    }
    if (masterInst || adminInst) {
      const displayName = masterInst?.name ?? adminInst?.name ?? 'Instructor'
      const initials = displayName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? '')
        .join('')
      return {
        id: masterInst?.id ?? adminInst?.id ?? 'inst-1',
        name: displayName,
        title: masterInst?.subtitle || 'Course Instructor',
        bio: masterInst?.bio || adminInst?.bio || '',
        avatarInitials: initials || 'IN',
        studentsCount: '0',
        coursesCount: adminInst?.courseIds.length ?? 0,
      }
    }
  }

  return instructorsSeed[0]
}

export function getInstructorAssignedCourses(
  db: MockDatabase,
  instructor: InstructorSummary,
): Course[] {
  const instName = instructor.name.trim().toLowerCase()
  const adminRecord = db.adminUsers.find(
    (u) => u.role === 'instructor' && u.name.trim().toLowerCase() === instName,
  )

  if (adminRecord) {
    const assignedIds = new Set(adminRecord.courseIds)
    return db.courses.filter((c) => assignedIds.has(c.id))
  }

  return db.courses.filter(
    (c) =>
      c.instructorId === instructor.id ||
      c.instructor.trim().toLowerCase() === instName,
  )
}

export function getInstructorAssignedStudents(
  db: MockDatabase,
  assignedCourses: Course[],
): InstructorStudentRow[] {
  if (assignedCourses.length === 0) return []

  const assignedCourseIds = new Set(assignedCourses.map((c) => c.id))
  const assignedCourseTitles = new Set(assignedCourses.map((c) => c.title.toLowerCase()))
  const courseById = new Map(assignedCourses.map((c) => [c.id, c]))
  const currentStudentEmail = db.studentProfile.email.trim().toLowerCase()

  const results: InstructorStudentRow[] = []
  const seenEmails = new Set<string>()

  // 1. Pull active students assigned to any of this instructor's courses in Admin Users
  for (const user of db.adminUsers) {
    if (user.role !== 'student' || user.status !== 'Active') continue
    const userEmail = user.email.trim().toLowerCase()

    const matchedCourseIds = new Set(
      user.courseIds.filter((cid) => assignedCourseIds.has(cid)),
    )

    // Include live enrollments for the demo student profile as well
    if (userEmail === currentStudentEmail) {
      for (const enrollment of db.enrollments) {
        if (assignedCourseIds.has(enrollment.courseId)) {
          matchedCourseIds.add(enrollment.courseId)
        }
      }
    }

    if (matchedCourseIds.size === 0) continue

    const existingRoster = db.instructorStudents.find(
      (s) => s.email.trim().toLowerCase() === userEmail,
    )
    const courseLabels = Array.from(matchedCourseIds)
      .map((cid) => courseById.get(cid)?.title)
      .filter((t): t is string => Boolean(t))

    seenEmails.add(userEmail)
    results.push({
      id: existingRoster?.id ?? user.id,
      name: user.name,
      email: user.email,
      courseTitle: courseLabels.join(', '),
      progressPercent: existingRoster?.progressPercent ?? 0,
      lastActive: existingRoster?.lastActive ?? 'Recently enrolled',
      averageScore: existingRoster?.averageScore ?? 0,
    })
  }

  // 2. Include seeded roster students whose course belongs to this instructor (e.g. Maya Lin)
  for (const row of db.instructorStudents) {
    const rowEmail = row.email.trim().toLowerCase()
    if (seenEmails.has(rowEmail)) continue

    // Respect Inactive status if managed in Admin Users
    const adminUser = db.adminUsers.find(
      (u) => u.email.trim().toLowerCase() === rowEmail,
    )
    if (adminUser && adminUser.status !== 'Active') continue

    if (assignedCourseTitles.has(row.courseTitle.trim().toLowerCase())) {
      seenEmails.add(rowEmail)
      results.push(row)
    }
  }

  return results
}

export function getInstructorOverviewData(): InstructorOverview {
  const db = getMockDb()
  const instructor = getActiveInstructorSummary(db)
  const assignedCourses = getInstructorAssignedCourses(db, instructor)
  const assignedCourseIds = new Set(assignedCourses.map((c) => c.id))
  const assignedStudents = getInstructorAssignedStudents(db, assignedCourses)

  const scopedClasses = db.classes.filter((c) => assignedCourseIds.has(c.courseId))
  const scopedAssignments = db.assignments.filter((a) => assignedCourseIds.has(a.courseId))
  const scopedAssessments = db.assessments.filter((q) => assignedCourseIds.has(q.courseId))
  const scopedAssessmentIds = new Set(scopedAssessments.map((q) => q.id))
  const scopedHistory = db.assessmentHistory.filter((h) =>
    scopedAssessmentIds.has(h.assessmentId),
  )

  const pendingReviews = scopedAssignments.reduce(
    (sum, a) => sum + (a.submissions ?? []).filter((s) => s.status === 'Submitted').length,
    0,
  )

  return {
    instructor: {
      ...instructor,
      coursesCount: assignedCourses.length,
      studentsCount: String(assignedStudents.length),
    },
    metrics: {
      activeCourses: assignedCourses.filter((c) => c.status === 'published').length,
      totalStudents: assignedStudents.length,
      pendingReviews,
      upcomingSessions: scopedClasses.filter((c) => c.status === 'upcoming').length,
    },
    courses: assignedCourses,
    classes: scopedClasses,
    assignments: scopedAssignments,
    assessments: scopedAssessments,
    assessmentHistory: scopedHistory,
    students: assignedStudents,
  }
}

export function getUnifiedInstructorOptions(
  db: MockDatabase,
  activeOnly = true,
): MasterRecord[] {
  const adminInstructors = db.adminUsers.filter(
    (u) => u.role === 'instructor' && (!activeOnly || u.status === 'Active'),
  )

  return adminInstructors.map((user) => {
    const matchedMaster = db.masters.find(
      (m) =>
        m.kind === 'instructor' &&
        m.name.trim().toLowerCase() === user.name.trim().toLowerCase(),
    )
    return {
      id: matchedMaster?.id ?? user.id,
      kind: 'instructor' as const,
      name: user.name,
      subtitle: matchedMaster?.subtitle || 'Course Instructor',
      bio: user.bio || matchedMaster?.bio || '',
      status: user.status,
      createdAt: user.joinedAt,
    }
  })
}

export function resolveInstructorOptionById(
  db: MockDatabase,
  instructorId: string,
): MasterRecord | undefined {
  const all = getUnifiedInstructorOptions(db, false)
  const fromUsers = all.find((item) => item.id === instructorId)
  if (fromUsers) return fromUsers

  return db.masters.find(
    (m) => m.kind === 'instructor' && m.id === instructorId,
  )
}

export function getCourseMastersBundle(activeOnly = true): CourseMastersBundle {
  const db = getMockDb()
  const source = activeOnly ? db.masters.filter((m) => m.status === 'Active') : db.masters
  return {
    categories: source.filter((m) => m.kind === 'category'),
    levels: source.filter((m) => m.kind === 'level'),
    durations: source.filter((m) => m.kind === 'duration'),
    instructors: getUnifiedInstructorOptions(db, activeOnly),
  }
}

export function enrichInstitution(db: MockDatabase, org: Institution): Institution {
  const activeStudents = db.adminUsers.filter(
    (u) => u.role === 'student' && u.institutionId === org.id && u.status === 'Active',
  ).length
  const activeInstructors = db.adminUsers.filter(
    (u) => u.role === 'instructor' && u.institutionId === org.id && u.status === 'Active',
  ).length
  const activeCourses = db.courses.filter((c) => c.institutionId === org.id).length

  return {
    ...org,
    activeStudents,
    activeInstructors,
    activeCourses,
  }
}

export function enrichInstitutions(db: MockDatabase): Institution[] {
  return db.institutions.map((org) => enrichInstitution(db, org))
}

export function getAllAdminStudents(db: MockDatabase): InstructorStudentRow[] {
  const seenEmails = new Set<string>()
  const result: InstructorStudentRow[] = []

  for (const row of db.instructorStudents) {
    const emailKey = row.email.trim().toLowerCase()
    seenEmails.add(emailKey)
    result.push(row)
  }

  for (const user of db.adminUsers) {
    if (user.role !== 'student') continue
    const emailKey = user.email.trim().toLowerCase()
    if (seenEmails.has(emailKey)) continue
    seenEmails.add(emailKey)
    const courseLabels = user.courseIds
      .map((cid) => db.courses.find((c) => c.id === cid)?.title)
      .filter((t): t is string => Boolean(t))
    result.push({
      id: user.id,
      name: user.name,
      email: user.email,
      courseTitle: courseLabels.join(', ') || 'No courses yet',
      progressPercent: 0,
      lastActive: user.status === 'Active' ? 'Active' : 'Inactive',
      averageScore: 0,
    })
  }

  return result
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return 'AD'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function getCurrentAdminContext(): AdminSessionContext {
  const db = getMockDb()
  if (db.currentUser.role === 'admin' && db.currentUser.institutionId) {
    const org = db.institutions.find((item) => item.id === db.currentUser.institutionId)
    return {
      isSuperAdmin: false,
      role: 'admin',
      roleLabel: 'Admin',
      user: {
        ...db.currentUser,
        institutionName: org?.name ?? db.currentUser.institutionName,
      },
      institutionId: db.currentUser.institutionId,
      institutionName: org?.name ?? db.currentUser.institutionName ?? 'Partner Institution',
    }
  }

  return {
    isSuperAdmin: true,
    role: 'super_admin',
    roleLabel: 'Super Admin',
    user: {
      id: 'adm-super',
      name:
        db.currentUser.role === 'super_admin' ? db.currentUser.name : 'Super Admin',
      email:
        db.currentUser.role === 'super_admin'
          ? db.currentUser.email
          : 'admin@learnsphere.edu',
      role: 'super_admin',
      initials:
        db.currentUser.role === 'super_admin' ? db.currentUser.initials : 'SA',
    },
  }
}

export function getAdminOperationsData(scopeInstitutionId?: string): {
  courses: Course[]
  students: InstructorStudentRow[]
  instructors: AdminUserRow[]
  institutions: Institution[]
  classes: OnlineClass[]
  assignments: Assignment[]
  assessments: Assessment[]
  assessmentHistory: AssessmentAttempt[]
  certificates: Certificate[]
} {
  const db = getMockDb()
  const allInstitutions = enrichInstitutions(db)
  const allStudents = getAllAdminStudents(db)

  if (!scopeInstitutionId) {
    return {
      courses: db.courses,
      students: allStudents,
      instructors: db.adminUsers.filter((u) => u.role === 'instructor'),
      institutions: allInstitutions,
      classes: db.classes,
      assignments: db.assignments,
      assessments: db.assessments,
      assessmentHistory: db.assessmentHistory,
      certificates: db.certificates,
    }
  }

  const scopedCourses = db.courses.filter((c) => c.institutionId === scopeInstitutionId)
  const courseIdSet = new Set(scopedCourses.map((c) => c.id))
  const scopedStudentEmails = new Set(
    db.adminUsers
      .filter((u) => u.role === 'student' && u.institutionId === scopeInstitutionId)
      .map((u) => u.email.trim().toLowerCase()),
  )
  const scopedAssessments = db.assessments.filter((q) => courseIdSet.has(q.courseId))
  const scopedAssessmentIds = new Set(scopedAssessments.map((q) => q.id))

  return {
    courses: scopedCourses,
    students: allStudents.filter((s) =>
      scopedStudentEmails.has(s.email.trim().toLowerCase()),
    ),
    instructors: db.adminUsers.filter(
      (u) => u.role === 'instructor' && u.institutionId === scopeInstitutionId,
    ),
    institutions: allInstitutions.filter((org) => org.id === scopeInstitutionId),
    classes: db.classes.filter(
      (cls) =>
        cls.institutionId === scopeInstitutionId ||
        (!cls.institutionId && courseIdSet.has(cls.courseId)),
    ),
    assignments: db.assignments.filter((a) => courseIdSet.has(a.courseId)),
    assessments: scopedAssessments,
    assessmentHistory: db.assessmentHistory.filter((h) =>
      scopedAssessmentIds.has(h.assessmentId),
    ),
    certificates: db.certificates.filter((cert) => courseIdSet.has(cert.courseId)),
  }
}

export function issueAdminCertificate(input: {
  courseId: string
  studentName: string
  gradeLabel: string
  issuedDate?: string
}): Certificate | { error: string; status: number } {
  const db = getMockDb()
  const course = db.courses.find((c) => c.id === input.courseId)
  if (!course) {
    return { error: 'Selected course not found.', status: 400 }
  }
  const cleanName = input.studentName.trim()
  if (!cleanName) {
    return { error: 'Student name is required.', status: 400 }
  }

  const nowDate = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  const cert: Certificate = {
    id: `cert-${Date.now()}`,
    certificateNumber: `LS-${new Date().getFullYear()}-${course.id.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
    courseId: course.id,
    courseTitle: course.title,
    studentName: cleanName,
    instructor: course.instructor,
    issuedDate: input.issuedDate?.trim() || nowDate,
    gradeLabel: input.gradeLabel.trim() || 'Completed',
  }

  db.certificates.unshift(cert)

  if (cleanName.toLowerCase() === db.studentProfile.name.trim().toLowerCase()) {
    db.notifications.unshift({
      id: `n-${Date.now()}`,
      category: 'completion',
      title: 'Certificate Issued',
      message: `Your verified certificate for ${course.title} (${cert.gradeLabel}) is ready to download.`,
      courseTitle: course.title,
      timeAgo: 'Just now',
      read: false,
    })
  }

  return cert
}

export function updateAdminCertificate(
  certId: string,
  input: {
    courseId?: string
    studentName?: string
    gradeLabel?: string
    issuedDate?: string
  },
): Certificate | { error: string; status: number } {
  const db = getMockDb()
  const cert = db.certificates.find((c) => c.id === certId)
  if (!cert) {
    return { error: 'Certificate not found.', status: 404 }
  }
  if (input.courseId) {
    const course = db.courses.find((c) => c.id === input.courseId)
    if (!course) {
      return { error: 'Selected course not found.', status: 400 }
    }
    cert.courseId = course.id
    cert.courseTitle = course.title
    cert.instructor = course.instructor
  }
  if (typeof input.studentName === 'string' && input.studentName.trim()) {
    cert.studentName = input.studentName.trim()
  }
  if (typeof input.gradeLabel === 'string' && input.gradeLabel.trim()) {
    cert.gradeLabel = input.gradeLabel.trim()
  }
  if (typeof input.issuedDate === 'string' && input.issuedDate.trim()) {
    cert.issuedDate = formatDateLabel(input.issuedDate)
  }
  return cert
}

export function deleteAdminCertificate(certId: string): boolean {
  const db = getMockDb()
  const idx = db.certificates.findIndex((c) => c.id === certId)
  if (idx === -1) return false
  db.certificates.splice(idx, 1)
  return true
}

export function getAdminOverviewData(scopeInstitutionId?: string): AdminOverview {
  const db = getMockDb()
  const institutions = enrichInstitutions(db)

  if (scopeInstitutionId) {
    const scopedInstitutions = institutions.filter((o) => o.id === scopeInstitutionId)
    const scopedUsers = db.adminUsers.filter(
      (u) => u.institutionId === scopeInstitutionId && u.role !== 'admin',
    )
    const scopedCourses = db.courses.filter((c) => c.institutionId === scopeInstitutionId)
    const courseIdSet = new Set(scopedCourses.map((c) => c.id))
    const scopedEnrollments = db.enrollments.filter((e) => courseIdSet.has(e.courseId))

    return {
      metrics: {
        totalUsers: scopedUsers.length,
        totalCourses: scopedCourses.length,
        activeEnrollments: scopedEnrollments.length,
        partnerInstitutions: scopedInstitutions.length,
      },
      users: scopedUsers,
      courses: scopedCourses,
      institutions: scopedInstitutions,
      masters: db.masters,
      apiMode: IS_MOCK_API ? 'mock' : 'production',
      apiBaseUrl: API_BASE_URL,
    }
  }

  return {
    metrics: {
      totalUsers: db.adminUsers.length,
      totalCourses: db.courses.length,
      activeEnrollments: db.enrollments.length,
      partnerInstitutions: institutions.length,
    },
    users: db.adminUsers,
    courses: db.courses,
    institutions,
    masters: db.masters,
    apiMode: IS_MOCK_API ? 'mock' : 'production',
    apiBaseUrl: API_BASE_URL,
  }
}

export function setCurrentRoleUser(
  role: UserRole,
  email?: string,
  name?: string,
  institutionId?: string,
) {
  const db = getMockDb()
  const cleanEmail = email?.trim().toLowerCase()

  if (role === 'super_admin') {
    db.currentUser = {
      id: 'adm-super',
      name: name || 'Super Admin',
      email: email || 'admin@learnsphere.edu',
      role: 'super_admin',
      initials: name ? getInitials(name) : 'SA',
    }
    return db.currentUser
  }

  if (role === 'admin') {
    const matched = cleanEmail
      ? db.adminUsers.find(
          (u) => u.role === 'admin' && u.email.trim().toLowerCase() === cleanEmail,
        )
      : undefined
    const targetOrgId = matched?.institutionId ?? institutionId ?? 'org-1'
    const matchedOrg = db.institutions.find((org) => org.id === targetOrgId)
    const displayName = matched?.name ?? name ?? 'Institution Admin'
    db.currentUser = {
      id: matched?.id ?? 'adm-inst',
      name: displayName,
      email: matched?.email ?? email ?? 'horizon.admin@learnsphere.edu',
      role: 'admin',
      initials: getInitials(displayName),
      institutionId: matchedOrg?.id ?? targetOrgId,
      institutionName: matchedOrg?.name ?? 'Partner Institution',
    }
    return db.currentUser
  }

  const presets: Record<'student' | 'instructor', AuthUser> = {
    student: {
      id: db.studentProfile.id,
      name: name || db.studentProfile.name,
      email: email || db.studentProfile.email,
      role: 'student',
      initials: getInitials(name || db.studentProfile.name),
    },
    instructor: {
      id: 'inst-1',
      name: name || 'Nadia Rahman',
      email: email || 'nadia.rahman@learnsphere.edu',
      role: 'instructor',
      initials: getInitials(name || 'Nadia Rahman'),
    },
  }
  db.currentUser = presets[role]
  return db.currentUser
}
