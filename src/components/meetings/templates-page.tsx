"use client";

import Link from "next/link";
import { Copy, Star, Trash2 } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  deleteTemplateAction,
  duplicateTemplateAction,
  favoriteTemplateAction,
} from "@/actions/meeting.actions";
import { toast } from "@/lib/toast";
import type { MeetingTemplateRecord } from "@/types/meeting.types";

export function TemplatesPageContent() {
  const queryClient = useQueryClient();

  const { data: templates = [], isLoading } = useQuery({
    queryKey: ["templates"],
    queryFn: async () => {
      const res = await fetch("/api/templates");
      if (!res.ok) throw new Error("Failed to load templates");
      const json = (await res.json()) as { data: MeetingTemplateRecord[] };
      return json.data;
    },
  });

  const invalidate = () => void queryClient.invalidateQueries({ queryKey: ["templates"] });

  const duplicate = useMutation({
    mutationFn: (id: string) => duplicateTemplateAction(id),
    onSuccess: () => { toast.success("Template duplicated"); invalidate(); },
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteTemplateAction(id),
    onSuccess: () => { toast.success("Template deleted"); invalidate(); },
  });

  const favorite = useMutation({
    mutationFn: (id: string) => favoriteTemplateAction(id),
    onSuccess: invalidate,
  });

  return (
    <div className="page-container space-y-6 py-6 md:py-8">
      <DashboardHeader
        title="Meeting Templates"
        description="Built-in and custom templates for quick meeting setup"
        actions={
          <Button asChild>
            <Link href="/create-meeting?type=template">Create from Template</Link>
          </Button>
        }
      />

      {isLoading ? (
        <p className="text-muted-foreground">Loading templates...</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((t) => (
            <Card key={t.id} variant="glass">
              <CardHeader>
                <CardTitle className="text-base">{t.name}</CardTitle>
                <CardDescription>{t.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  {t.durationMin} min · {t.maxParticipants} max · {t.isBuiltIn ? "Built-in" : "Custom"}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" asChild>
                    <Link href={`/create-meeting?template=${t.id}`}>Use</Link>
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => duplicate.mutate(t.id)}>
                    <Copy className="h-3 w-3" />
                  </Button>
                  {!t.isBuiltIn && (
                    <>
                      <Button size="sm" variant="outline" onClick={() => favorite.mutate(t.id)}>
                        <Star className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => remove.mutate(t.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
