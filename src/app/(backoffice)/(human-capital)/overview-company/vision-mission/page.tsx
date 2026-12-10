import type { Metadata } from "next";
import { VisionMissionPage } from "@/features/overview-company/vision-mission/components/vision-mission-page";

export const metadata: Metadata = {
  title: "Vision & Mission | Overview Company",
  description: "Visi, misi, dan nilai inti perusahaan.",
};

export default function Page() {
  return <VisionMissionPage />;
}
