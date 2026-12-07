import axios from 'axios'
import type {
  Assignment,
  AssignmentInput,
  DashboardStats,
  ResourceInput,
  StudyResource,
} from './types'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
})

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail: unknown = error.response?.data?.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) {
      return detail.map((item: { msg?: string }) => item.msg).filter(Boolean).join(', ')
    }
    if (error.message === 'Network Error') {
      return 'Unable to reach CampusHub. Check that the backend is running.'
    }
    return error.message
  }
  return error instanceof Error ? error.message : 'Something went wrong.'
}

export const dashboardApi = {
  get: async () => (await api.get<DashboardStats>('/dashboard')).data,
}

export const assignmentsApi = {
  list: async (params?: Record<string, string>) =>
    (await api.get<Assignment[]>('/assignments', { params })).data,
  create: async (payload: AssignmentInput) =>
    (await api.post<Assignment>('/assignments', payload)).data,
  update: async (id: number, payload: AssignmentInput) =>
    (await api.put<Assignment>(`/assignments/${id}`, payload)).data,
  delete: async (id: number) => api.delete(`/assignments/${id}`),
}

export const resourcesApi = {
  list: async (params?: Record<string, string>) =>
    (await api.get<StudyResource[]>('/resources', { params })).data,
  create: async (payload: ResourceInput) =>
    (await api.post<StudyResource>('/resources', payload)).data,
  update: async (id: number, payload: ResourceInput) =>
    (await api.put<StudyResource>(`/resources/${id}`, payload)).data,
  delete: async (id: number) => api.delete(`/resources/${id}`),
}
