import { afterEach, describe, expect, it, vi } from 'vitest'
import { updateDashboardConversation } from './dashboardConversation'

describe('updateDashboardConversation', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it.each(['conversation-123', null])('sends the active conversation state %s', async (conversationId) => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ conversationId }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    await expect(updateDashboardConversation(conversationId)).resolves.toEqual({ conversationId })

    expect(fetch).toHaveBeenCalledWith(
      '/api/dashboard/active-conversation',
      expect.objectContaining({
        method: 'PUT',
        body: JSON.stringify({ conversationId }),
      }),
    )
  })
})
