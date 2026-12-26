import { useMemo } from 'react'
import { Check, CircleSlash, GitBranch, ShieldAlert } from 'lucide-react'
import { ErrorState } from '../../components/feedback/ErrorState'
import { Panel } from '../../components/ui/Panel'
import type { LiveGovernanceState } from '../../hooks/useLiveGovernanceEvents'
import { useDashboardQueries } from '../../hooks/useDashboardQueries'
import type { WorkflowSummaryResponse } from '../../types/workflow'
import { LiveWorkflowPanel } from './LiveWorkflowPanel'
import { OtherWorkflowsPanel } from './OtherWorkflowsPanel'

function latestFirst(
  workflows: WorkflowSummaryResponse[],
): WorkflowSummaryResponse[] {
  return [...workflows].sort(
    (left, right) =>
      new Date(right.lastEventAt).getTime() - new Date(left.lastEventAt).getTime(),
  )
}

export function DashboardOverview({ liveState }: { liveState: LiveGovernanceState }) {
  const { activeConversation, workflows, interventions } = useDashboardQueries()
  const activeConversationId = activeConversation.isError
    ? null
    : activeConversation.data?.conversationId ?? null
  const activeWorkflows = activeConversationId
    ? (workflows.data ?? []).filter(
        (workflow) => workflow.conversationId === activeConversationId,
      )
    : []
  const activeWorkflowIds = new Set(activeWorkflows.map((workflow) => workflow.workflowId))
  const activeInterventions = activeConversationId
    ? (interventions.data ?? []).filter(
        (intervention) => activeWorkflowIds.has(intervention.workflowId),
      )
    : []
  const activeEvents = activeConversationId
    ? liveState.events.filter((event) => event.conversationId === activeConversationId)
    : []
  const sortedWorkflows = useMemo(
    () => latestFirst(activeWorkflows),
    [activeConversationId, workflows.data],
  )
  const latestLiveEvent = activeEvents[activeEvents.length - 1]
  const focusedWorkflowId = latestLiveEvent?.workflowId ?? sortedWorkflows[0]?.workflowId ?? null
  const fallbackSummary = sortedWorkflows.find(
    (workflow) => workflow.workflowId === focusedWorkflowId,
  )
  const otherWorkflows = sortedWorkflows.filter(
    (workflow) => workflow.workflowId !== focusedWorkflowId,
  )

  const workflowCount = activeConversationId
    ? workflows.data === undefined ? undefined : activeWorkflows.length
    : 0
  const pendingInterventionCount = activeConversationId
    ? interventions.data === undefined
      ? undefined
      : activeInterventions.filter((intervention) => intervention.status === 'PENDING').length
    : 0

  const allowedActionCount = activeConversationId && workflows.data !== undefined
    ? activeWorkflows.reduce(
        (total, workflow) => total + (workflow.allowedActionCount ?? 0),
        0,
      )
    : undefined
  const blockedActionCount = activeConversationId && workflows.data !== undefined
    ? activeWorkflows.reduce(
        (total, workflow) => total + (workflow.blockedActionCount ?? 0),
        0,
      )
    : undefined

  const metrics = [
    {
      label: 'Total workflows',
      icon: GitBranch,
      value: workflowCount === undefined ? '—' : String(workflowCount),
      detail: workflows.isPending
        ? 'Loading workflow summaries'
        : workflows.isError
          ? 'Workflow summaries unavailable'
          : workflowCount === 0
            ? 'No workflow runs recorded'
            : 'From workflow summaries',
    },
    {
      label: 'Allowed actions',
      icon: Check,
      value: allowedActionCount === undefined || workflows.isError ? '—' : String(allowedActionCount),
      detail: workflows.isPending
        ? 'Loading action decisions'
        : workflows.isError
          ? 'Action decisions unavailable'
          : 'Allowed without approval intervention',
    },
    {
      label: 'Blocked actions',
      icon: CircleSlash,
      value: blockedActionCount === undefined || workflows.isError ? '—' : String(blockedActionCount),
      detail: workflows.isPending
        ? 'Loading action decisions'
        : workflows.isError
          ? 'Action decisions unavailable'
          : 'Blocked by policy or risk controls',
    },
    {
      label: 'Pending interventions',
      icon: ShieldAlert,
      value: pendingInterventionCount === undefined ? '—' : String(pendingInterventionCount),
      detail: interventions.isPending
        ? 'Loading intervention records'
        : interventions.isError
          ? 'Intervention records unavailable'
          : pendingInterventionCount === 0
            ? 'No pending interventions'
            : 'Status: pending',
    },
  ]

  return (
    <div className="space-y-6">
      {activeConversation.isError && (
        <ErrorState message="The active conversation could not be checked. Dashboard activity is hidden to avoid showing an unrelated conversation." />
      )}
      {activeConversation.isPending && (
        <Panel className="p-6">
          <p className="text-sm text-muted">Checking for an active conversation…</p>
        </Panel>
      )}
      {!activeConversation.isPending && !activeConversation.isError && !activeConversationId && (
        <Panel className="p-6">
          <h2 className="text-sm font-semibold text-ink-950">No conversation is active!</h2>
          <p className="mt-1 text-sm leading-6 text-muted">
            Start a conversation in Agent Portal to show its workflow activity here. Previous
            records remain available in Workflows and Conversation history.
          </p>
        </Panel>
      )}
      {activeConversationId && (
        <>
          {workflows.isError && (
            <ErrorState message="Workflow summaries could not be loaded." />
          )}
          {interventions.isError && (
            <ErrorState message="Interventions could not be loaded." />
          )}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map(({ label, icon: Icon, value, detail }) => (
              <Panel key={label} className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">{label}</p>
                    <p className="mt-4 text-2xl font-semibold tracking-tight text-ink-950">{value}</p>
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 text-slate-600">
                    <Icon aria-hidden="true" size={17} />
                  </span>
                </div>
                <p className="mt-2 text-xs text-muted">{detail}</p>
              </Panel>
            ))}
          </div>

          <LiveWorkflowPanel
            fallbackSummary={fallbackSummary}
            focusedWorkflowId={focusedWorkflowId}
            hasLiveActivity={latestLiveEvent !== undefined}
            loadingSummaries={workflows.isPending}
            summariesUnavailable={workflows.isError}
          />

          {otherWorkflows.length > 0 && <OtherWorkflowsPanel workflows={otherWorkflows} />}
        </>
      )}
    </div>
  )
}
