import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { companyProfiles } from "@/mocks/company-profile.mock";
import { organizationalStructures } from "@/mocks/organizational-structure.mock";

import { StructureCompanyCard } from "./structure-company-card";

/**
 * Organizational Structure (Human Capital): one card per group company, each
 * opening its organisation chart.
 */
export function OrganizationalStructurePage() {
  const entries = organizationalStructures.flatMap((structure) => {
    const company = companyProfiles.find((c) => c.slug === structure.slug);
    return company ? [{ company, structure }] : [];
  });

  return (
    <AppBody>
      <PageHeading
        title="Organizational Structure"
        currentPage="Organizational Structure"
      />
      <ul
        aria-label="Companies"
        className="grid gap-4 @4xl/main:grid-cols-2"
      >
        {entries.map(({ company, structure }) => (
          <li key={structure.slug}>
            <StructureCompanyCard company={company} structure={structure} />
          </li>
        ))}
      </ul>
    </AppBody>
  );
}
