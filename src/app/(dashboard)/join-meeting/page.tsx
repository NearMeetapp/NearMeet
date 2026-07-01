import { Suspense } from "react";

import { JoinMeetingPageContent } from "@/components/meetings/join-meeting-page";
import { LoadingState } from "@/components/common/loading-state";

export default function JoinMeetingPage() {
  return (
    <Suspense fallback={<LoadingState variant="card" rows={2} className="page-container py-8" />}>
      <JoinMeetingPageContent />
    </Suspense>
  );
}
