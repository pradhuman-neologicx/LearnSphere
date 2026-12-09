export type UserRole = 'student' | 'instructor' | 'admin'

export type CourseLevel = string

export type MasterKind = 'category' | 'level' | 'duration' | 'instructor'

export type MasterRecord = {
  id: string
  kind: MasterKind
  name: string
  subtitle?: string
  bio?: string
  status: 'Active' | 'Inactive'
  createdAt: string
}

export type CourseMastersBundle = {
  categories: MasterRecord[]
  levels: MasterRecord[]
  durations: MasterRecord[]
  instructors: MasterRecord[]
}

export type LessonType = 'video' | 'text' | 'document'

export type LessonResource = {
  id: string
  title: string
  type: 'pdf' | 'doc' | 'slides' | 'link'
  size: string
  url: string
}

export type Lesson = {
  id: string
  title: string
  duration: string
  type: LessonType
  summary: string
  content: string[]
  videoTitle?: string
  videoUrl?: string
  videoFileName?: string
  resources: LessonResource[]
}

export type CourseModule = {
  id: string
  title: string
  description: string
  lessons: Lesson[]
}

export type InstructorSummary = {
  id: string
  name: string
  title: string
  bio: string
  avatarInitials: string
  studentsCount: string
  coursesCount: number
}

export type Course = {
  id: string
  slug: string
  title: string
  subtitle: string
  category: string
  instructorId: string
  instructor: string
  instructorTitle: string
  duration: string
  level: CourseLevel
  isFree: boolean
  price: number
  priceLabel: string
  rating: number
  reviewsCount: number
  students: string
  image: string
  description: string
  objectives: string[]
  totalLessons: number
  featured: boolean
  status: 'published' | 'draft' | 'review'
  modules: CourseModule[]
}

export type CourseEnrollment = {
  courseId: string
  enrolledAt: string
  completedLessonIds: string[]
  lastAccessedLessonId: string
  lastAccessedAt: string
  progressPercent: number
  status: 'Not Started' | 'In Progress' | 'Completed'
}

export type QuizQuestion = {
  id: string
  type: 'mcq' | 'true-false'
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
  points: number
}

export type Assessment = {
  id: string
  courseId: string
  courseTitle: string
  title: string
  description: string
  durationMinutes: number
  passingScore: number
  questions: QuizQuestion[]
}

export type AssessmentAttempt = {
  id: string
  assessmentId: string
  assessmentTitle: string
  courseTitle: string
  submittedAt: string
  score: number
  totalPoints: number
  percentage: number
  passed: boolean
  answers: Record<string, number>
}

export type AssignmentStatus = 'Pending' | 'Submitted' | 'Graded'

export type Assignment = {
  id: string
  courseId: string
  courseTitle: string
  title: string
  instructions: string
  dueDate: string
  maxMarks: number
  status: AssignmentStatus
  submittedFileName?: string
  submittedAt?: string
  submissionNote?: string
  marksAwarded?: number
  instructorFeedback?: string
}

export type OnlineClass = {
  id: string
  courseId: string
  courseTitle: string
  title: string
  instructor: string
  dateLabel: string
  timeLabel: string
  duration: string
  status: 'upcoming' | 'completed'
  meetingUrl: string
  description: string
}

export type Certificate = {
  id: string
  certificateNumber: string
  courseId: string
  courseTitle: string
  studentName: string
  instructor: string
  issuedDate: string
  gradeLabel: string
}

export type NotificationCategory =
  | 'announcement'
  | 'assignment'
  | 'class'
  | 'assessment'
  | 'completion'

export type AppNotification = {
  id: string
  category: NotificationCategory
  title: string
  message: string
  courseTitle: string
  timeAgo: string
  read: boolean
}

export type StudentProfile = {
  id: string
  name: string
  email: string
  phone: string
  bio: string
  roleTitle: string
  location: string
  avatarColor: string
  avatarUrl?: string
  joinedDate: string
  streakDays: number
  bestStreakDays: number
}

export type PlatformStats = {
  activeLearners: string
  expertCourses: string
  partnerInstitutions: string
  completionSatisfaction: string
}

export type Testimonial = {
  id: string
  quote: string
  author: string
  role: string
  courseTitle: string
}

export type ContactEnquiryPayload = {
  name: string
  email: string
  phone?: string
  organization?: string
  message: string
}

export type ContactEnquiryResponse = {
  received: boolean
  reference: string
  submittedAt: string
}

export type AuthUser = {
  id: string
  name: string
  email: string
  role: UserRole
  initials: string
}

export type StudentDashboardSummary = {
  profile: StudentProfile
  metrics: {
    totalEnrolled: number
    inProgress: number
    completed: number
    overallProgress: number
  }
  enrolledCourses: Array<{
    course: Course
    enrollment: CourseEnrollment
  }>
  recentlyAccessed: Array<{
    course: Course
    enrollment: CourseEnrollment
    lastLessonTitle: string
  }>
  upcomingClasses: OnlineClass[]
  pendingAssignments: Assignment[]
  unreadNotificationsCount: number
}

export type InstructorStudentRow = {
  id: string
  name: string
  email: string
  courseTitle: string
  progressPercent: number
  lastActive: string
  averageScore: number
}

export type InstructorOverview = {
  instructor: InstructorSummary
  metrics: {
    activeCourses: number
    totalStudents: number
    pendingReviews: number
    upcomingSessions: number
  }
  courses: Course[]
  classes: OnlineClass[]
  assignments: Assignment[]
  assessments: Assessment[]
  students: InstructorStudentRow[]
}

export type AdminUserStatus = 'Active' | 'Inactive'

export type AdminUserRow = {
  id: string
  name: string
  email: string
  phone: string
  role: 'student' | 'instructor'
  status: AdminUserStatus
  courseIds: string[]
  enrolledOrAssigned: number
  joinedAt: string
  bio?: string
}

export type InstitutionStatus = 'Active' | 'Inactive'

export type Institution = {
  id: string
  name: string
  domain: string
  contactEmail: string
  contactPhone: string
  location: string
  plan: 'Starter' | 'Institutional' | 'Enterprise'
  activeStudents: number
  activeCourses: number
  status: InstitutionStatus
  joinedAt: string
  notes?: string
}

export type AdminOverview = {
  metrics: {
    totalUsers: number
    totalCourses: number
    activeEnrollments: number
    partnerInstitutions: number
  }
  users: AdminUserRow[]
  courses: Course[]
  institutions: Institution[]
  masters: MasterRecord[]
  apiMode: 'mock' | 'production'
  apiBaseUrl: string
}

export type ApiResponse<T> = {
  data: T
  mode: 'mock' | 'production'
  message?: string
}

export type PaginatedList<T, S = Record<string, number>> = {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
  stats: S
}
