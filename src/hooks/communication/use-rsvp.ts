"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import { updateRSVPAction } from "@/actions/communication.actions";

export function useRSVP(meetingId?: string) {
  const updateRsvp = useMutation({
    mutationFn: (payload: { invitationId: string; status: "PENDING" | "ACCEPTED" | "MAYBE" | "DECLINED" }) =>
      updateRSVPAction(payload),
  });

  const rsvpList = useQuery({
    queryKey: ["rsvp", meetingId],
    enabled: !!meetingId,
    queryFn: async () => {
      const res = await fetch(`/api/rsvp?meetingId=${meetingId}`);
      if (!res.ok) return [];
      const json = (await res.json()) as { data: unknown[] };
      return json.data;
    },
  });

  return { updateRsvp, rsvpList };
}
