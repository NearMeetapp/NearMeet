"use client";

import { AdminEntityList } from "@/components/enterprise/admin-entity-list";
import { useProjects } from "@/hooks/enterprise";

export default function AdminProjectsPage() {
  return <AdminEntityList title="Projects" useHook={useProjects} />;
}
