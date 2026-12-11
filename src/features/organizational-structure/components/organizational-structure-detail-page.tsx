import { notFound } from "next/navigation";

import { companyProfiles } from "@/mocks/company-profile.mock";
import { organizationalStructures } from "@/mocks/organizational-structure.mock";

import { OrgChart } from "./org-chart";

/** Organisation chart of one group company; the chart itself is editable. */
export function OrganizationalStructureDetailPage({ slug }: { slug: string }) {
  const structure = organizationalStructures.find((s) => s.slug === slug);
  const company = companyProfiles.find((c) => c.slug === slug);
  if (!structure || !company) notFound();

  return (
    <OrgChart
      company={{
        name: company.name,
        legalName: company.legalName,
        logo: company.logo,
      }}
      slug={structure.slug}
      root={structure.root}
    />
  );
}
