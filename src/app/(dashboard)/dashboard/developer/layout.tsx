import { DeveloperSidebar } from "@/components/developer";

export default function DeveloperLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <DeveloperSidebar />
      <div className="flex-1 p-6">{children}</div>
    </div>
  );
}
