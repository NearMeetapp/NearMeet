"use client";

import { AdminEntityList } from "@/components/enterprise/admin-entity-list";
import { useTeams } from "@/hooks/enterprise";

export default function AdminTeamsPage() {
  return <AdminEntityList title="Teams" useHook={useTeams} />;
}
