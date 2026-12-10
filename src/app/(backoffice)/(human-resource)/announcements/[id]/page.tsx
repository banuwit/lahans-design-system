import type { Metadata } from "next";
import { AnnouncementRecordPage } from "@/features/announcement/components/announcement-record-page";

export const metadata: Metadata = {
  title: "Announcements · Detail | Workspace",
  description: "Announcement details and read report.",
};

export default async function Page({ params }: PageProps<"/announcements/[id]">) {
  const { id } = await params;
  return <AnnouncementRecordPage key={id} mode="view" id={id} />;
}
