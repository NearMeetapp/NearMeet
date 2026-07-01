import { DashboardShell } from "@/components/dashboard/dashboard-shell";

/** Dashboard layout — sidebar + navbar (Step 8). */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
