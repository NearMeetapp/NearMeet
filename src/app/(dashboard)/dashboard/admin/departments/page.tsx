"use client";

import { AdminEntityList } from "@/components/enterprise/admin-entity-list";
import { useDepartments } from "@/hooks/enterprise";

export default function AdminDepartmentsPage() {
  return <AdminEntityList title="Departments" useHook={useDepartments} />;
}
