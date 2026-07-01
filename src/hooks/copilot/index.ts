"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  copilotChatAction,
  deleteConversationAction,
  knowledgeSearchAction,
  runWorkflowAction,
  updateConversationAction,
} from "@/actions/copilot.actions";
import { useActiveOrganization } from "@/hooks/enterprise";
import { apiFetch } from "@/lib/api/client";
import { queryKeys } from "@/lib/react-query/query-keys";
import type {
  CopilotChatResponse,
  CopilotConversationSummary,
  EntityGraph,
  KnowledgeSearchResult,
  WorkflowRunSummary,
  WorkflowSummary,
} from "@/types/copilot.types";

function orgUrl(path: string, organizationId: string, extra = "") {
  return `${path}?organizationId=${organizationId}${extra}`;
}

export function useCopilot() {
  const { organizationId } = useActiveOrganization();
  const qc = useQueryClient();

  const chat = useMutation({
    mutationFn: (input: { message: string; conversationId?: string; meetingId?: string }) => {
      if (!organizationId) throw new Error("No organization selected");
      return copilotChatAction({ organizationId, ...input });
    },
    onSuccess: () => {
      if (organizationId) {
        void qc.invalidateQueries({ queryKey: queryKeys.copilot.conversations(organizationId) });
      }
    },
  });

  return { organizationId, chat, isSending: chat.isPending };
}

export function useAIChat(conversationId?: string) {
  const { organizationId } = useActiveOrganization();
  const qc = useQueryClient();

  const conversations = useQuery({
    queryKey: queryKeys.copilot.conversations(organizationId ?? ""),
    queryFn: () =>
      apiFetch<CopilotConversationSummary[]>(
        orgUrl("/api/copilot/conversations", organizationId!),
      ),
    enabled: !!organizationId,
  });

  const sendMessage = useMutation({
    mutationFn: (message: string) => {
      if (!organizationId) throw new Error("No organization");
      return copilotChatAction({ organizationId, message, conversationId }) as Promise<
        CopilotChatResponse & { success: boolean }
      >;
    },
    onSuccess: () => {
      if (organizationId) {
        void qc.invalidateQueries({ queryKey: queryKeys.copilot.conversations(organizationId) });
      }
    },
  });

  const rename = useMutation({
    mutationFn: (input: { conversationId: string; title: string }) => {
      if (!organizationId) throw new Error("No organization");
      return updateConversationAction({ organizationId, ...input });
    },
    onSuccess: () => {
      if (organizationId) {
        void qc.invalidateQueries({ queryKey: queryKeys.copilot.conversations(organizationId) });
      }
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => {
      if (!organizationId) throw new Error("No organization");
      return deleteConversationAction(organizationId, id);
    },
    onSuccess: () => {
      if (organizationId) {
        void qc.invalidateQueries({ queryKey: queryKeys.copilot.conversations(organizationId) });
      }
    },
  });

  return { conversations, sendMessage, rename, remove, organizationId };
}

export function useKnowledgeSearch(query: string, enabled = true) {
  const { organizationId } = useActiveOrganization();

  return useQuery({
    queryKey: queryKeys.copilot.search(organizationId ?? "", query),
    queryFn: async () => {
      if (!organizationId) return [];
      const result = await knowledgeSearchAction({ organizationId, query, limit: 10 });
      return result.results as KnowledgeSearchResult[];
    },
    enabled: !!organizationId && query.length > 2 && enabled,
  });
}

export function useOrganizationMemory() {
  const { organizationId } = useActiveOrganization();

  const sources = useQuery({
    queryKey: queryKeys.copilot.knowledge(organizationId ?? ""),
    queryFn: () =>
      apiFetch<unknown[]>(orgUrl("/api/copilot/knowledge", organizationId!)),
    enabled: !!organizationId,
  });

  const timeline = useQuery({
    queryKey: queryKeys.copilot.timeline(organizationId ?? ""),
    queryFn: () =>
      apiFetch<unknown[]>(orgUrl("/api/copilot/knowledge", organizationId!, "&view=timeline")),
    enabled: !!organizationId,
  });

  return { sources, timeline, organizationId };
}

export function useWorkflow() {
  const { organizationId } = useActiveOrganization();
  const qc = useQueryClient();

  const workflows = useQuery({
    queryKey: queryKeys.copilot.workflows(organizationId ?? ""),
    queryFn: () =>
      apiFetch<WorkflowSummary[]>(orgUrl("/api/copilot/workflows", organizationId!)),
    enabled: !!organizationId,
  });

  const runs = useQuery({
    queryKey: queryKeys.copilot.workflowRuns(organizationId ?? ""),
    queryFn: () =>
      apiFetch<WorkflowRunSummary[]>(
        orgUrl("/api/copilot/workflows", organizationId!, "&view=runs"),
      ),
    enabled: !!organizationId,
  });

  const runWorkflow = useMutation({
    mutationFn: (workflowId: string) => {
      if (!organizationId) throw new Error("No organization");
      return runWorkflowAction({ organizationId, workflowId });
    },
    onSuccess: () => {
      if (organizationId) {
        void qc.invalidateQueries({ queryKey: queryKeys.copilot.workflowRuns(organizationId) });
      }
    },
  });

  return { workflows, runs, runWorkflow, organizationId };
}

export function useConversation() {
  return useAIChat();
}

export function useEntityGraph() {
  const { organizationId } = useActiveOrganization();

  return useQuery({
    queryKey: queryKeys.copilot.graph(organizationId ?? ""),
    queryFn: () =>
      apiFetch<EntityGraph>(orgUrl("/api/copilot/graph", organizationId!)),
    enabled: !!organizationId,
  });
}
