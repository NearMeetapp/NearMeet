"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { inviteToMeetingAction } from "@/actions/meeting.actions";
import { sendInvitationAction } from "@/actions/communication.actions";

export function useInvitations(meetingId: string) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["invitations", meetingId],
    queryFn: async () => {
      const res = await fetch(`/api/invitations?meetingId=${meetingId}`);
      if (!res.ok) throw new Error("Failed to load invitations");
      const json = (await res.json()) as { data: unknown[] };
      return json.data;
    },
  });

  const invite = useMutation({
    mutationFn: (payload: { emails?: string[]; walletAddresses?: string[]; message?: string }) =>
      inviteToMeetingAction({ meetingId, ...payload }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["invitations", meetingId] }),
  });

  const sendEmailInvite = useMutation({
    mutationFn: (payload: { emails: string[]; message?: string }) =>
      sendInvitationAction({ meetingId, ...payload }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["invitations", meetingId] }),
  });

  return { ...query, invite, sendEmailInvite };
}
