import { apiClient } from '../client'
import { API_ENDPOINTS } from '../config'
import type {
  AppNotification,
  Assessment,
  AssessmentAttempt,
  Assignment,
  Certificate,
  Course,
  CourseEnrollment,
  OnlineClass,
  StudentDashboardSummary,
  StudentProfile,
} from '../types'

export const studentService = {
  getDashboard: () =>
    apiClient.get<StudentDashboardSummary>(API_ENDPOINTS.student.dashboard),

  getEnrolledCourses: () =>
    apiClient.get<Array<{ course: Course; enrollment: CourseEnrollment }>>(
      API_ENDPOINTS.student.courses,
    ),

  getCourseWorkspace: (slug: string) =>
    apiClient.get<{
      course: Course
      enrollment: CourseEnrollment | null
      isEnrolled: boolean
    }>(API_ENDPOINTS.student.courseBySlug(slug)),

  enrollInCourse: (courseId: string) =>
    apiClient.post<{ enrollment: CourseEnrollment; alreadyEnrolled: boolean }>(
      API_ENDPOINTS.student.enroll,
      { courseId },
    ),

  updateLessonProgress: (payload: {
    courseId: string
    lessonId: string
    completed?: boolean
  }) =>
    apiClient.post<{
      enrollment: CourseEnrollment
      newCertificate?: Certificate | null
    }>(API_ENDPOINTS.student.lessonProgress, payload),

  getAssessments: () =>
    apiClient.get<{ assessments: Assessment[]; history: AssessmentAttempt[] }>(
      API_ENDPOINTS.student.assessments,
    ),

  submitAssessment: (payload: {
    assessmentId: string
    answers: Record<string, number>
  }) =>
    apiClient.post<{ attempt: AssessmentAttempt }>(
      API_ENDPOINTS.student.submitAssessment,
      payload,
    ),

  getAssignments: () =>
    apiClient.get<Assignment[]>(API_ENDPOINTS.student.assignments),

  submitAssignment: (payload: {
    assignmentId: string
    fileName: string
    note?: string
  }) =>
    apiClient.post<{ assignment: Assignment }>(
      API_ENDPOINTS.student.submitAssignment,
      payload,
    ),

  getClasses: () =>
    apiClient.get<OnlineClass[]>(API_ENDPOINTS.student.classes),

  getCertificates: () =>
    apiClient.get<Certificate[]>(API_ENDPOINTS.student.certificates),

  getNotifications: () =>
    apiClient.get<AppNotification[]>(API_ENDPOINTS.student.notifications),

  updateNotifications: (payload: { notificationId?: string; markAllRead?: boolean }) =>
    apiClient.patch<AppNotification[]>(API_ENDPOINTS.student.notifications, payload),

  getProfile: () => apiClient.get<StudentProfile>(API_ENDPOINTS.student.profile),

  updateProfile: (payload: Partial<StudentProfile>) =>
    apiClient.patch<StudentProfile>(API_ENDPOINTS.student.profile, payload),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    apiClient.post<{ updated: boolean; message: string }>(
      API_ENDPOINTS.student.changePassword,
      payload,
    ),
}
