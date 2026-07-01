import { ProfileCard } from "@/components/dashboard/profile-card";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { ProfileBlockchainStats } from "@/components/blockchain";
import { EmailPreferencesCard } from "@/components/communication";

export default function ProfilePage() {
  return (
    <div className="page-container max-w-2xl space-y-8 py-6 md:py-8">
      <DashboardHeader title="Profile" description="Your NEAR wallet identity" />
      <ProfileCard />
      <ProfileBlockchainStats />
      <EmailPreferencesCard />
    </div>
  );
}
