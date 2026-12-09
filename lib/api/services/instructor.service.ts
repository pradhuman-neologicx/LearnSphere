import { apiClient } from '../client'
import { API_ENDPOINTS } from '../config'
import type { Assignment, InstructorOverview, OnlineClass } from '../types'

export const instructorService = {
  getOverview: () =>
    apiClient.get<InstructorOverview>(API_ENDPOINTS.instructor.overview),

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
    marksAwarded: number
    instructorFeedback: string
  }) => apiClient.post<Assignment>(API_ENDPOINTS.instructor.gradeAssignment, payload),
}
