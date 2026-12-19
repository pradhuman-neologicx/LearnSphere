/**
 * Centralized API Configuration & Endpoint Registry.
 *
 * When connecting the real backend later:
 * 1. Set NEXT_PUBLIC_API_BASE_URL in `.env.local` (e.g. https://api.learnsphere.io/v1)
 * 2. Update any path overrides in API_ENDPOINTS below if your backend uses different route names.
 * No UI components need to change.
 */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') || '/api/mock'

export const IS_MOCK_API = API_BASE_URL === '/api/mock'

export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
    session: '/auth/session',
    logout: '/auth/logout',
  },
  website: {
    home: '/website/home',
    courses: '/website/courses',
    filters: '/website/filters',
    courseBySlug: (slug: string) => `/website/courses/${encodeURIComponent(slug)}`,
    contact: '/website/contact',
  },
  student: {
    dashboard: '/student/dashboard',
    courses: '/student/courses',
    courseBySlug: (slug: string) => `/student/courses/${encodeURIComponent(slug)}`,
    enroll: '/student/enroll',
    lessonProgress: '/student/progress',
    assessments: '/student/assessments',
    submitAssessment: '/student/assessments/submit',
    assignments: '/student/assignments',
    submitAssignment: '/student/assignments/submit',
    assignmentFile: (fileId: string, download = false) =>
      `/files/assignments/${encodeURIComponent(fileId)}${download ? '?download=1' : ''}`,
    classes: '/student/classes',
    certificates: '/student/certificates',
    notifications: '/student/notifications',
    profile: '/student/profile',
    changePassword: '/student/profile/password',
  },
  instructor: {
    overview: '/instructor/overview',
    courses: '/instructor/courses',
    classes: '/instructor/classes',
    assignments: '/instructor/assignments',
    deleteAssignment: (assignmentId: string) =>
      `/instructor/assignments/${encodeURIComponent(assignmentId)}`,
    gradeAssignment: '/instructor/assignments/grade',
    assessments: '/instructor/assessments',
    assessmentById: (assessmentId: string) =>
      `/instructor/assessments/${encodeURIComponent(assessmentId)}`,
  },
  admin: {
    overview: '/admin/overview',
    users: '/admin/users',
    courses: '/admin/courses',
    classes: '/admin/classes',
    classById: (classId: string) => `/admin/classes/${encodeURIComponent(classId)}`,
    assignments: '/admin/assignments',
    assignmentById: (assignmentId: string) =>
      `/admin/assignments/${encodeURIComponent(assignmentId)}`,
    gradeAssignment: '/admin/assignments/grade',
    assessments: '/admin/assessments',
    assessmentById: (assessmentId: string) =>
      `/admin/assessments/${encodeURIComponent(assessmentId)}`,
    certificates: '/admin/certificates',
    certificateById: (certId: string) =>
      `/admin/certificates/${encodeURIComponent(certId)}`,
    institutions: '/admin/institutions',
    masters: '/admin/masters',
    settings: '/admin/settings',
  },
} as const
