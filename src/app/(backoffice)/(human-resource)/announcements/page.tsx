import type { Metadata } from "next";
import { AnnouncementPage } from "@/features/announcement/components/announcement-page";

export const metadata: Metadata = {
  title: "Announcements | Workspace",
  description:
    "Company announcements: write, schedule, pin, and see who has read them.",
};

export default function Page() {
  return <AnnouncementPage />;
}
