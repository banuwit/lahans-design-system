import type { Metadata } from "next";
import { AnnouncementRecordPage } from "@/features/announcement/components/announcement-record-page";

export const metadata: Metadata = {
  title: "Announcements · Edit | Workspace",
  description: "Edit an announcement.",
};

export default async function Page({
  params,
}: PageProps<"/announcements/[id]/edit">) {
  const { id } = await params;
  return <AnnouncementRecordPage key={id} mode="edit" id={id} />;
}
