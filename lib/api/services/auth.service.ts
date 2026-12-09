import { apiClient } from '../client'
import { API_ENDPOINTS } from '../config'
import type { AuthUser, UserRole } from '../types'

export const authService = {
  login: (payload: { email: string; password: string; role?: UserRole }) =>
    apiClient.post<{ user: AuthUser; token: string }>(API_ENDPOINTS.auth.login, payload),

  register: (payload: { name: string; email: string; password: string; role?: UserRole }) =>
    apiClient.post<{ user: AuthUser; token: string }>(API_ENDPOINTS.auth.register, payload),

  forgotPassword: (payload: { email: string }) =>
    apiClient.post<{ sent: boolean; message: string; resetTokenPreview: string }>(
      API_ENDPOINTS.auth.forgotPassword,
      payload,
    ),

  resetPassword: (payload: { token: string; newPassword: string }) =>
    apiClient.post<{ reset: boolean; message: string }>(
      API_ENDPOINTS.auth.resetPassword,
      payload,
    ),

  getSession: () => apiClient.get<{ user: AuthUser }>(API_ENDPOINTS.auth.session),

  logout: () => apiClient.post<{ loggedOut: boolean }>(API_ENDPOINTS.auth.logout, {}),
}
