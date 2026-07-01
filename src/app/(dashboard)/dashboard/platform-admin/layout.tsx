import { redirect } from "next/navigation";

import { PlatformAdminSidebar } from "@/components/saas/platform-admin-sidebar";
import { getServerSession } from "@/lib/auth/get-session";
import { platformAdminService } from "@/services/platform-admin.service";

export default async function PlatformAdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  if (!session) redirect("/auth/loading?redirect=/dashboard/platform-admin");

  try {
    await platformAdminService.assertPlatformAdmin(session.userId);
  } catch {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <PlatformAdminSidebar />
      <div className="flex-1 p-6">{children}</div>
    </div>
  );
}
