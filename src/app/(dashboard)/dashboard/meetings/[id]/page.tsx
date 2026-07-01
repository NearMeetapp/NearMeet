import { MeetingDetailsPageContent } from "@/components/meetings/meeting-details-page";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function MeetingDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <MeetingDetailsPageContent meetingId={id} />;
}
