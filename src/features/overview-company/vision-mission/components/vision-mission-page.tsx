import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { visionMissionCompanies } from "@/mocks/vision-mission.mock";

import { VISION_MISSION_BASE_PATH } from "../utils/vision-mission-path";
import { CompanyCard } from "./company-card";

/**
 * Vision & Mission (Overview Company → Visi Misi Value): one card per group
 * company, each opening its values page.
 */
export function VisionMissionPage() {
  return (
    <AppBody>
      <PageHeading title="Vision & Mission" currentPage="Vision & Mission" />
      <ul
        aria-label="Daftar perusahaan"
        className="grid gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4"
      >
        {visionMissionCompanies.map((company) => (
          <li key={company.slug}>
            <CompanyCard
              href={`${VISION_MISSION_BASE_PATH}/${company.slug}`}
              name={company.name}
              logo={company.logo}
            />
          </li>
        ))}
      </ul>
    </AppBody>
  );
}
