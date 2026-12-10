import type { Metadata } from "next";
import { CompanyProfilePage } from "@/features/overview-company/company-profile/components/company-profile-page";

export const metadata: Metadata = {
  title: "Company Profile | Overview Company",
  description: "Profil perusahaan dalam grup.",
};

export default function Page() {
  return <CompanyProfilePage />;
}
