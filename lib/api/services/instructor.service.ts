import { apiClient } from '../client'
import { API_ENDPOINTS } from '../config'
import type {
  Assessment,
  AssessmentAttempt,
  Assignment,
  InstructorOverview,
  OnlineClass,
  QuizQuestion,
} from '../types'

export type SaveAssessmentPayload = {
  courseId: string
  title: string
  description: string
  durationMinutes: number
  passingScore: number
  studentIds: string[]
  questions: Array<Omit<QuizQuestion, 'id'> & { id?: string }>
}

export const instructorService = {
  getOverview: () =>
    apiClient.get<InstructorOverview>(API_ENDPOINTS.instructor.overview),

  getAssignments: () =>
    apiClient.get<Assignment[]>(API_ENDPOINTS.instructor.assignments),

  createAssignment: (payload: {
    courseId: string
    title: string
    instructions: string
    dueDate: string
    maxMarks: number
    studentIds: string[]
  }) => apiClient.post<Assignment>(API_ENDPOINTS.instructor.assignments, payload),

  deleteAssignment: (assignmentId: string) =>
    apiClient.delete<{ deleted: boolean }>(
      API_ENDPOINTS.instructor.deleteAssignment(assignmentId),
    ),

  getAssessments: () =>
    apiClient.get<{ assessments: Assessment[]; history: AssessmentAttempt[] }>(
      API_ENDPOINTS.instructor.assessments,
    ),

  createAssessment: (payload: SaveAssessmentPayload) =>
    apiClient.post<Assessment>(API_ENDPOINTS.instructor.assessments, payload),

  updateAssessment: (assessmentId: string, payload: SaveAssessmentPayload) =>
    apiClient.patch<Assessment>(
      API_ENDPOINTS.instructor.assessmentById(assessmentId),
      payload,
    ),

  deleteAssessment: (assessmentId: string) =>
    apiClient.delete<{ deleted: boolean }>(
      API_ENDPOINTS.instructor.assessmentById(assessmentId),
    ),

  scheduleClass: (payload: {
    courseId: string
    title: string
    dateLabel: string
    timeLabel: string
    duration: string
    meetingUrl: string
    description: string
  }) => apiClient.post<OnlineClass>(API_ENDPOINTS.instructor.classes, payload),

  gradeAssignment: (payload: {
    assignmentId: string
    submissionId?: string
    marksAwarded: number
    instructorFeedback: string
  }) => apiClient.post<Assignment>(API_ENDPOINTS.instructor.gradeAssignment, payload),
}
