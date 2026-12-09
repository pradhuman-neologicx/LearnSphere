import { apiClient } from '../client'
import { API_ENDPOINTS } from '../config'
import type {
  AdminOverview,
  AdminUserRow,
  AdminUserStatus,
  Course,
  CourseMastersBundle,
  CourseModule,
  Institution,
  InstitutionStatus,
  MasterKind,
  MasterRecord,
  PaginatedList,
} from '../types'

export type CreateAdminUserPayload = {
  name: string
  email: string
  phone: string
  role: 'student' | 'instructor'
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
}

export type UpdateInstitutionPayload = Partial<CreateInstitutionPayload> & {
  institutionId: string
  status?: InstitutionStatus
}

export type AdminInstitutionsStats = {
  total: number
  active: number
  inactive: number
  totalSeats: number
}

export type CreateCoursePayload = {
  title: string
  subtitle: string
  category: string
  level: string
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
}
