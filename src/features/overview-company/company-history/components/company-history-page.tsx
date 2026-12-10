import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { companyHistory } from "@/mocks/company-history.mock";

import { HistoryHero } from "./history-hero";
import { HistoryTimeline } from "./history-timeline";

/**
 * Company History (Overview Company → Sejarah): the company story with key
 * facts, followed by the milestone timeline.
 */
export function CompanyHistoryPage() {
  return (
    <AppBody>
      <PageHeading title="Company History" currentPage="Company History" />
      <HistoryHero
        eyebrow={companyHistory.eyebrow}
        headline={companyHistory.headline}
        summary={companyHistory.summary}
        facts={companyHistory.facts}
        image={companyHistory.image}
      />
      <HistoryTimeline
        title={companyHistory.timelineTitle}
        milestones={companyHistory.milestones}
      />
    </AppBody>
  );
}
