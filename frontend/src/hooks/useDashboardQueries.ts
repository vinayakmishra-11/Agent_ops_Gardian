import { useQuery } from '@tanstack/react-query'
import { getActiveDashboardConversation } from '../api/dashboardConversation'
import { queryKeys } from './queryKeys'
import { useInterventions } from './useInterventions'
import { useWorkflowSummaries } from './useWorkflows'

export function useDashboardQueries() {
  const activeConversation = useQuery({
    queryKey: queryKeys.dashboard.activeConversation,
    queryFn: getActiveDashboardConversation,
    refetchInterval: 1500,
    refetchIntervalInBackground: true,
  })
  const workflows = useWorkflowSummaries()
  const interventions = useInterventions()

  return { activeConversation, workflows, interventions }
}
