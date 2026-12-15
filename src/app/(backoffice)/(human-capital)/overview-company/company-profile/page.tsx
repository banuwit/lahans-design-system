import type { Metadata } from "next";
import { CompanyProfilePage } from "@/features/overview-company/company-profile/components/company-profile-page";

export const metadata: Metadata = {
  title: "Company Profile | Overview Company",
  description: "Profiles of the companies in the group.",
};

export default function Page() {
  return <CompanyProfilePage />;
}
