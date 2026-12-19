import { apiClient } from '../client'
import { API_ENDPOINTS } from '../config'
import type {
  AdminOverview,
  AdminUserRow,
  AdminUserStatus,
  Assessment,
  AssessmentAttempt,
  Assignment,
  Certificate,
  Course,
  CourseMastersBundle,
  CourseModule,
  Institution,
  InstitutionStatus,
  MasterKind,
  MasterRecord,
  OnlineClass,
  PaginatedList,
} from '../types'

export type CreateAdminUserPayload = {
  name: string
  email: string
  phone: string
  role: 'student' | 'instructor' | 'admin'
  institutionId?: string
  courseIds?: string[]
  bio?: string
}

export type UpdateAdminUserPayload = Partial<CreateAdminUserPayload> & {
  userId: string
  status?: AdminUserStatus
}

export type AdminUsersStats = {
  total: number
  active: number
  inactive: number
  instructors: number
}

export type CreateInstitutionPayload = {
  name: string
  domain: string
  contactEmail: string
  contactPhone: string
  location: string
  plan: Institution['plan']
  notes?: string
  courseIds?: string[]
  userIds?: string[]
}

export type UpdateInstitutionPayload = Partial<CreateInstitutionPayload> & {
  institutionId: string
  status?: InstitutionStatus
}

export type AdminInstitutionsStats = {
  total: number
  active: number
  inactive: number
  mappedStudents: number
  mappedInstructors: number
  mappedCourses: number
}

export type CreateCoursePayload = {
  title: string
  subtitle: string
  category: string
  level: string
  institutionId?: string
  instructorId: string
  duration: string
  isFree: boolean
  price: number
  image: string
  description: string
  objectives: string[]
  modules: CourseModule[]
  status?: Course['status']
}

export type UpdateCoursePayload = Partial<CreateCoursePayload> & {
  courseId: string
}

export type AdminCoursesStats = {
  total: number
  published: number
  freeCount: number
  paidCount: number
}

export type AdminMastersStats = {
  total: number
  active: number
  inactive: number
}

export type CreateMasterPayload = {
  kind: MasterKind
  name: string
  subtitle?: string
  bio?: string
}

export type UpdateMasterPayload = Partial<CreateMasterPayload> & {
  masterId: string
  status?: 'Active' | 'Inactive'
}

export const adminService = {
  getOverview: () => apiClient.get<AdminOverview>(API_ENDPOINTS.admin.overview),

  getUsers: (params?: {
    page?: number
    limit?: number
    q?: string
    role?: string
    institutionId?: string
    status?: string
  }) =>
    apiClient.get<PaginatedList<AdminUserRow, AdminUsersStats>>(API_ENDPOINTS.admin.users, {
      params,
    }),

  createUser: (payload: CreateAdminUserPayload) =>
    apiClient.post<AdminUserRow>(API_ENDPOINTS.admin.users, payload),

  updateUser: (payload: UpdateAdminUserPayload) =>
    apiClient.patch<AdminUserRow>(API_ENDPOINTS.admin.users, payload),

  updateUserStatus: (payload: { userId: string; status: AdminUserStatus }) =>
    apiClient.patch<AdminUserRow>(API_ENDPOINTS.admin.users, payload),

  getInstitutions: (params?: {
    page?: number
    limit?: number
    q?: string
    plan?: string
    status?: string
  }) =>
    apiClient.get<PaginatedList<Institution, AdminInstitutionsStats>>(
      API_ENDPOINTS.admin.institutions,
      { params },
    ),

  createInstitution: (payload: CreateInstitutionPayload) =>
    apiClient.post<Institution>(API_ENDPOINTS.admin.institutions, payload),

  updateInstitution: (payload: UpdateInstitutionPayload) =>
    apiClient.patch<Institution>(API_ENDPOINTS.admin.institutions, payload),

  updateInstitutionStatus: (payload: { institutionId: string; status: InstitutionStatus }) =>
    apiClient.patch<Institution>(API_ENDPOINTS.admin.institutions, payload),

  getCourses: (params?: {
    page?: number
    limit?: number
    q?: string
    category?: string
    level?: string
    institutionId?: string
    pricing?: 'all' | 'free' | 'paid'
    status?: string
  }) =>
    apiClient.get<PaginatedList<Course, AdminCoursesStats>>(API_ENDPOINTS.admin.courses, {
      params,
    }),

  createCourse: (payload: CreateCoursePayload) =>
    apiClient.post<Course>(API_ENDPOINTS.admin.courses, payload),

  updateCourse: (payload: UpdateCoursePayload) =>
    apiClient.patch<Course>(API_ENDPOINTS.admin.courses, payload),

  updateCourseStatus: (payload: { courseId: string; status: Course['status'] }) =>
    apiClient.patch<Course>(API_ENDPOINTS.admin.courses, payload),

  getMasters: (params: {
    kind: MasterKind
    page?: number
    limit?: number
    q?: string
    status?: string
  }) =>
    apiClient.get<PaginatedList<MasterRecord, AdminMastersStats>>(API_ENDPOINTS.admin.masters, {
      params,
    }),

  getMastersBundle: () =>
    apiClient.get<CourseMastersBundle>(API_ENDPOINTS.admin.masters, {
      params: { bundle: 'true' },
    }),

  createMaster: (payload: CreateMasterPayload) =>
    apiClient.post<MasterRecord>(API_ENDPOINTS.admin.masters, payload),

  updateMaster: (payload: UpdateMasterPayload) =>
    apiClient.patch<MasterRecord>(API_ENDPOINTS.admin.masters, payload),

  getClasses: () => apiClient.get<OnlineClass[]>(API_ENDPOINTS.admin.classes),

  createClass: (payload: {
    courseId: string
    institutionId?: string
    instructor?: string
    title: string
    dateLabel: string
    timeLabel: string
    duration: string
    meetingUrl: string
    description: string
  }) => apiClient.post<OnlineClass>(API_ENDPOINTS.admin.classes, payload),

  updateClass: (
    classId: string,
    payload: Partial<
      Pick<
        OnlineClass,
        | 'status'
        | 'title'
        | 'institutionId'
        | 'institutionName'
        | 'instructor'
        | 'meetingUrl'
        | 'description'
        | 'dateLabel'
        | 'timeLabel'
        | 'duration'
      >
    >,
  ) =>
    apiClient.patch<OnlineClass>(API_ENDPOINTS.admin.classById(classId), payload),

  deleteClass: (classId: string) =>
    apiClient.delete<{ deleted: boolean }>(API_ENDPOINTS.admin.classById(classId)),

  getAssignments: () => apiClient.get<Assignment[]>(API_ENDPOINTS.admin.assignments),

  createAssignment: (payload: {
    courseId: string
    title: string
    instructions: string
    dueDate: string
    maxMarks: number
    studentIds: string[]
  }) => apiClient.post<Assignment>(API_ENDPOINTS.admin.assignments, payload),

  updateAssignment: (
    assignmentId: string,
    payload: {
      courseId: string
      title: string
      instructions: string
      dueDate: string
      maxMarks: number
      studentIds: string[]
    },
  ) =>
    apiClient.patch<Assignment>(
      API_ENDPOINTS.admin.assignmentById(assignmentId),
      payload,
    ),

  gradeAssignment: (payload: {
    assignmentId: string
    submissionId?: string
    marksAwarded: number
    instructorFeedback: string
  }) => apiClient.post<Assignment>(API_ENDPOINTS.admin.gradeAssignment, payload),

  deleteAssignment: (assignmentId: string) =>
    apiClient.delete<{ deleted: boolean }>(
      API_ENDPOINTS.admin.assignmentById(assignmentId),
    ),

  getAssessments: () =>
    apiClient.get<{ assessments: Assessment[]; history: AssessmentAttempt[] }>(
      API_ENDPOINTS.admin.assessments,
    ),

  createAssessment: (payload: {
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
  }) => apiClient.post<Assessment>(API_ENDPOINTS.admin.assessments, payload),

  updateAssessment: (
    assessmentId: string,
    payload: {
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
    },
  ) =>
    apiClient.patch<Assessment>(
      API_ENDPOINTS.admin.assessmentById(assessmentId),
      payload,
    ),

  deleteAssessment: (assessmentId: string) =>
    apiClient.delete<{ deleted: boolean }>(
      API_ENDPOINTS.admin.assessmentById(assessmentId),
    ),

  getCertificates: () => apiClient.get<Certificate[]>(API_ENDPOINTS.admin.certificates),

  issueCertificate: (payload: {
    courseId: string
    studentName: string
    gradeLabel: string
    issuedDate?: string
  }) => apiClient.post<Certificate>(API_ENDPOINTS.admin.certificates, payload),

  updateCertificate: (
    certId: string,
    payload: {
      courseId?: string
      studentName?: string
      gradeLabel?: string
      issuedDate?: string
    },
  ) =>
    apiClient.patch<Certificate>(
      API_ENDPOINTS.admin.certificateById(certId),
      payload,
    ),

  deleteCertificate: (certId: string) =>
    apiClient.delete<{ deleted: boolean }>(
      API_ENDPOINTS.admin.certificateById(certId),
    ),
}
