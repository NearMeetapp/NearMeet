"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  archiveMeetingAction,
  bulkMeetingAction,
  cancelMeetingAction,
  createMeetingAction,
  deleteMeetingAction,
  duplicateMeetingAction,
  publishDraftAction,
  restoreMeetingAction,
  toggleFavoriteAction,
  togglePinAction,
  updateMeetingAction,
} from "@/actions/meeting.actions";
import { queryKeys } from "@/lib/react-query/query-keys";
import type { CreateMeetingFormValues } from "@/lib/validations/meeting.schema";
import type { MeetingDetail, MeetingListFilter } from "@/types/meeting.types";

export function useMeeting(meetingId: string) {
  return useQuery({
    queryKey: queryKeys.meetings.detail(meetingId),
    queryFn: async () => {
      const res = await fetch(`/api/meetings/${meetingId}`);
      if (!res.ok) throw new Error("Failed to load meeting");
      const json = (await res.json()) as { data: MeetingDetail };
      return json.data;
    },
    enabled: !!meetingId,
  });
}

export function useMeetingMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.meetings.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all });
  };

  const createMeeting = useMutation({
    mutationFn: (values: CreateMeetingFormValues) => createMeetingAction(values),
    onSuccess: invalidate,
  });

  const updateMeeting = useMutation({
    mutationFn: ({ id, values }: { id: string; values: Partial<CreateMeetingFormValues> & { version?: number } }) =>
      updateMeetingAction(id, values),
    onMutate: async ({ id, values }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.meetings.detail(id) });
      const prev = queryClient.getQueryData<MeetingDetail>(queryKeys.meetings.detail(id));
      if (prev && values.name) {
        queryClient.setQueryData<MeetingDetail>(queryKeys.meetings.detail(id), {
          ...prev,
          name: values.name,
        });
      }
      return { prev };
    },
    onError: (_e, { id }, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(queryKeys.meetings.detail(id), ctx.prev);
    },
    onSettled: invalidate,
  });

  const deleteMeeting = useMutation({
    mutationFn: (id: string) => deleteMeetingAction(id),
    onSuccess: invalidate,
  });

  const duplicateMeeting = useMutation({
    mutationFn: (id: string) => duplicateMeetingAction(id),
    onSuccess: invalidate,
  });

  const cancelMeeting = useMutation({
    mutationFn: (id: string) => cancelMeetingAction(id),
    onSuccess: invalidate,
  });

  const archiveMeeting = useMutation({
    mutationFn: (id: string) => archiveMeetingAction(id),
    onSuccess: invalidate,
  });

  const restoreMeeting = useMutation({
    mutationFn: (id: string) => restoreMeetingAction(id),
    onSuccess: invalidate,
  });

  const publishDraft = useMutation({
    mutationFn: (id: string) => publishDraftAction(id),
    onSuccess: invalidate,
  });

  const bulkAction = useMutation({
    mutationFn: (input: { meetingIds: string[]; action: "delete" | "archive" | "restore" | "cancel" }) =>
      bulkMeetingAction(input),
    onSuccess: invalidate,
  });

  const toggleFavorite = useMutation({
    mutationFn: (id: string) => toggleFavoriteAction(id),
    onSuccess: invalidate,
  });

  const togglePin = useMutation({
    mutationFn: (id: string) => togglePinAction(id),
    onSuccess: invalidate,
  });

  return {
    createMeeting,
    updateMeeting,
    deleteMeeting,
    duplicateMeeting,
    cancelMeeting,
    archiveMeeting,
    restoreMeeting,
    publishDraft,
    bulkAction,
    toggleFavorite,
    togglePin,
  };
}

export function useMeetingsListQuery(filter: MeetingListFilter = "all") {
  return useQuery({
    queryKey: queryKeys.meetings.list({ filter }),
    queryFn: async () => {
      const res = await fetch(`/api/meetings?filter=${filter}`);
      if (!res.ok) throw new Error("Failed to load meetings");
      const json = (await res.json()) as { data: MeetingDetail[] };
      return json.data;
    },
    staleTime: 30 * 1000,
  });
}
