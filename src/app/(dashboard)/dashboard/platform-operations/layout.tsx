import { redirect } from "next/navigation";

import { PlatformOpsSidebar } from "@/components/platform-ops/platform-ops-sidebar";
import { getServerSession } from "@/lib/auth/get-session";
import { platformAdminService } from "@/services/platform-admin.service";

export default async function PlatformOpsLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  if (!session) redirect("/auth/loading?redirect=/dashboard/platform-operations");

  try {
    await platformAdminService.assertPlatformAdmin(session.userId);
  } catch {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <PlatformOpsSidebar />
      <div className="flex-1 p-6">{children}</div>
    </div>
  );
}
