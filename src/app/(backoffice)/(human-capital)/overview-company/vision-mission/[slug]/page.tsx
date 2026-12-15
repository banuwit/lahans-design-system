import { Suspense } from "react";
import type { Metadata } from "next";
import Loading from "@/app/(backoffice)/loading";
import { VisionMissionDetailPage } from "@/features/overview-company/vision-mission/components/vision-mission-detail-page";
import { visionMissionCompanies } from "@/mocks/vision-mission.mock";

type Props = PageProps<"/overview-company/vision-mission/[slug]">;

export const metadata: Metadata = {
  title: "Vision & Mission · View | Overview Company",
  description: "A company core value and the character that represents it.",
};

export function generateStaticParams() {
  return visionMissionCompanies.map((company) => ({ slug: company.slug }));
}

// params is URL data: reading it inside Suspense keeps the App Shell shared
// across company links (Cache Components + Partial Prefetching).
export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<Loading />}>
      <Detail params={params} />
    </Suspense>
  );
}

async function Detail({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  return <VisionMissionDetailPage slug={slug} />;
}
