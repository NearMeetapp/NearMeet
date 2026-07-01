"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { updateEmailPreferencesAction } from "@/actions/communication.actions";

export function useEmailPreferences() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["email-preferences"],
    queryFn: async () => {
      const res = await fetch("/api/preferences/email");
      if (!res.ok) throw new Error("Failed to load preferences");
      const json = (await res.json()) as { data: unknown };
      return json.data;
    },
  });

  const update = useMutation({
    mutationFn: updateEmailPreferencesAction,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["email-preferences"] }),
  });

  return { ...query, update };
}
