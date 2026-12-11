import type { Metadata } from "next";
import { MyProfilePage } from "@/features/my-profile/components/my-profile-page";

export const metadata: Metadata = {
  title: "My Profile | Workspace",
  description: "Your personal, employment, and account details.",
};

export default function Page() {
  return <MyProfilePage />;
}
