import { Suspense } from "react";

import { VerifyPageContent } from "@/components/marketing";

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="marketing-container py-24 text-center text-muted-foreground">Loading…</div>}>
      <VerifyPageContent />
    </Suspense>
  );
}
