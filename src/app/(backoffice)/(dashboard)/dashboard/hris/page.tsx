import type { Metadata } from "next";
import { HrisDashboardPage } from "@/features/dashboard/hris/components/hris-dashboard-page";

export const metadata: Metadata = {
  title: "HRIS | Dashboard",
  description: "Today's attendance, leave waiting for review, and workforce composition.",
};

export default function Page() {
  return <HrisDashboardPage />;
}
