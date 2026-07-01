import { HostChecklistPage } from "@/components/meetings/host-checklist-page";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ChecklistPage({ params }: PageProps) {
  const { id } = await params;
  return <HostChecklistPage meetingId={id} />;
}
