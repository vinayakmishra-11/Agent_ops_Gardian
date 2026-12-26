import { apiClient } from './client'

export type ActiveDashboardConversation = {
  conversationId: string | null
}

export function getActiveDashboardConversation() {
  return apiClient.get<ActiveDashboardConversation>('/dashboard/active-conversation')
}
