import { apiRequest } from './client'

type ActiveConversationResponse = {
  conversationId: string | null
}

export function updateDashboardConversation(conversationId: string | null): Promise<ActiveConversationResponse> {
  return apiRequest('/api/dashboard/active-conversation', {
    method: 'PUT',
    body: JSON.stringify({ conversationId }),
  })
}
