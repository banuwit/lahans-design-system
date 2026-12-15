import type { Metadata } from "next";
import { VisionMissionPage } from "@/features/overview-company/vision-mission/components/vision-mission-page";

export const metadata: Metadata = {
  title: "Vision & Mission | Overview Company",
  description: "The company's vision, mission, and core values.",
};

export default function Page() {
  return <VisionMissionPage />;
}
