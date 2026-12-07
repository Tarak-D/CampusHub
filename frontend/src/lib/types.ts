export type AssignmentStatus = 'pending' | 'in_progress' | 'completed'
export type Priority = 'low' | 'medium' | 'high'
export type ResourceType = 'PDF' | 'Document' | 'Slides'

export interface Assignment {
  id: number
  title: string
  subject: string
  description: string
  due_date: string
  priority: Priority
  status: AssignmentStatus
}

export interface StudyResource {
  id: number
  title: string
  subject: string
  description: string
  url: string
  resource_type: ResourceType
  created_at: string
}

export interface DashboardStats {
  pending_assignments: number
  in_progress_assignments: number
  completed_assignments: number
  total_assignments: number
  due_this_week: number
  total_resources: number
  upcoming_deadlines: Assignment[]
  recent_resources: StudyResource[]
}

export type AssignmentInput = Omit<Assignment, 'id'>
export type ResourceInput = Omit<StudyResource, 'id' | 'created_at'>
