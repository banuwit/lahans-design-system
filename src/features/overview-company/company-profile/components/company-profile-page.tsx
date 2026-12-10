import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { companyProfiles } from "@/mocks/company-profile.mock";

import { CompanyCard } from "./company-card";

/**
 * Company Profile (Overview Company → Profile Perusahaan): one card per group
 * company, each opening its profile page.
 */
export function CompanyProfilePage() {
  return (
    <AppBody>
      <PageHeading title="Company Profile" currentPage="Company Profile" />
      <ul
        aria-label="Daftar perusahaan"
        className="grid gap-4 @4xl/main:grid-cols-2"
      >
        {companyProfiles.map((company) => (
          <li key={company.slug}>
            <CompanyCard company={company} />
          </li>
        ))}
      </ul>
    </AppBody>
  );
}
