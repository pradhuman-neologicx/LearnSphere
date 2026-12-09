import { apiClient } from '../client'
import { API_ENDPOINTS } from '../config'
import type {
  ContactEnquiryPayload,
  ContactEnquiryResponse,
  Course,
  PlatformStats,
  Testimonial,
} from '../types'

export type WebsiteHomePayload = {
  featuredCourses: Course[]
  categories: Array<{ name: string; count: number; description: string }>
  stats: PlatformStats
  testimonials: Testimonial[]
}

export const websiteService = {
  getHomeData: () => apiClient.get<WebsiteHomePayload>(API_ENDPOINTS.website.home),

  getCourseFilters: () =>
    apiClient.get<{ categories: string[]; levels: string[] }>(API_ENDPOINTS.website.filters),

  getCourses: (filters?: {
    q?: string
    category?: string
    level?: string
    pricing?: 'all' | 'free' | 'paid'
  }) =>
    apiClient.get<Course[]>(API_ENDPOINTS.website.courses, {
      params: filters,
    }),

  getCourseBySlug: (slug: string) =>
    apiClient.get<{ course: Course; isEnrolled: boolean }>(
      API_ENDPOINTS.website.courseBySlug(slug),
    ),

  submitContactEnquiry: (payload: ContactEnquiryPayload) =>
    apiClient.post<ContactEnquiryResponse>(API_ENDPOINTS.website.contact, payload),
}
