import type { Metadata } from "next";
import { AnnouncementRecordPage } from "@/features/announcement/components/announcement-record-page";

export const metadata: Metadata = {
  title: "Announcements · Create | Workspace",
  description: "Write a new announcement.",
};

export default function Page() {
  return <AnnouncementRecordPage mode="create" />;
}
