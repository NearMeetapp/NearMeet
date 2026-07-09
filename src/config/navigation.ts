import { featureFlags } from "@/config/features";

export const marketingNav = [
  { title: "Features", href: "/features" },
  { title: "Pricing", href: "/pricing" },
  { title: "About", href: "/about" },
] as const;

export const dashboardNav = [
  { title: "Home", href: "/dashboard", icon: "LayoutDashboard" },
  { title: "Meetings", href: "/dashboard/meetings", icon: "Video" },
  { title: "Calendar", href: "/dashboard/calendar", icon: "Calendar" },
  { title: "Analytics", href: "/dashboard/analytics", icon: "BarChart3" },
  { title: "AI", href: "/dashboard/ai", icon: "Bot" },
  { title: "Copilot", href: "/dashboard/copilot", icon: "Sparkles" },
  { title: "Developer", href: "/dashboard/developer", icon: "Code2" },
  { title: "Notifications", href: "/dashboard/notifications", icon: "Bell" },
  { title: "Workspace", href: "/dashboard/workspace", icon: "Building2" },
  { title: "Admin", href: "/dashboard/admin", icon: "Shield" },
  { title: "Billing", href: "/dashboard/billing", icon: "CreditCard" },
  { title: "Platform", href: "/dashboard/platform-admin", icon: "Globe" },
  { title: "Operations", href: "/dashboard/platform-operations", icon: "Server" },
  { title: "Profile", href: "/profile", icon: "User" },
  { title: "Settings", href: "/settings", icon: "Settings" },
] as const;

const aiNavHrefs = new Set(["/dashboard/ai", "/dashboard/copilot"]);
const enterpriseNavHrefs = new Set([
  "/dashboard/analytics",
  "/dashboard/developer",
  "/dashboard/workspace",
  "/dashboard/admin",
  "/dashboard/billing",
  "/dashboard/platform-admin",
  "/dashboard/platform-operations",
]);

/** Video-first dashboard nav — hides AI and enterprise sections when flags are off. */
export function getDashboardNav() {
  return dashboardNav.filter((item) => {
    if (!featureFlags.ai && aiNavHrefs.has(item.href)) return false;
    if (!featureFlags.enterprise && enterpriseNavHrefs.has(item.href)) return false;
    return true;
  });
}

export const dashboardQuickNav = [
  { title: "Create Meeting", href: "/create-meeting", icon: "Plus" },
  { title: "Join Meeting", href: "/join-meeting", icon: "LogIn" },
  { title: "History", href: "/history", icon: "History" },
] as const;

export type NavItem = (typeof dashboardNav)[number];

export const breadcrumbLabels: Record<string, string> = {
  dashboard: "Dashboard",
  meetings: "Meetings",
  calendar: "Calendar",
  analytics: "Analytics",
  ai: "AI",
  copilot: "Copilot",
  developer: "Developer",
  notifications: "Notifications",
  workspace: "Workspace",
  admin: "Admin",
  billing: "Billing",
  "platform-admin": "Platform Admin",
  "platform-operations": "Platform Operations",
  profile: "Profile",
  settings: "Settings",
  history: "History",
  "create-meeting": "Create Meeting",
  "join-meeting": "Join Meeting",
};
