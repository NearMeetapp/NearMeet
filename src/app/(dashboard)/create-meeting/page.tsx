import { Suspense } from "react";

import { CreateMeetingPageContent } from "@/components/meetings/create-meeting-page";
import { LoadingState } from "@/components/common/loading-state";

export default function CreateMeetingPage() {
  return (
    <Suspense fallback={<LoadingState variant="card" rows={3} className="page-container py-8" />}>
      <CreateMeetingPageContent />
    </Suspense>
  );
}
