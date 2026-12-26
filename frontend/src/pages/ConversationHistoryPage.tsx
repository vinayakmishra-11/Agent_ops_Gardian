import { ErrorState } from '../components/feedback/ErrorState'
import { LoadingState } from '../components/feedback/LoadingState'
import { ConversationHistoryPanel } from '../features/dashboard/ConversationHistoryPanel'
import { useWorkflowSummaries } from '../hooks/useWorkflows'

export function ConversationHistoryPage() {
  const summaries = useWorkflowSummaries()

  return (
    <div className="space-y-2">
      <div className="mb-6">
        <h2 className="text-xl font-semibold tracking-tight text-ink-950">Conversation history</h2>
        <p className="mt-1 text-sm text-muted">
          Review persisted workflows grouped by conversation.
        </p>
      </div>
      {summaries.isPending ? (
        <LoadingState label="Loading conversation history..." />
      ) : summaries.isError ? (
        <ErrorState message="Conversation history could not be loaded." />
      ) : (
        <ConversationHistoryPanel
          liveEvents={[]}
          summaries={summaries.data}
          summariesError={summaries.error}
          summariesPending={summaries.isPending}
        />
      )}
    </div>
  )
}
