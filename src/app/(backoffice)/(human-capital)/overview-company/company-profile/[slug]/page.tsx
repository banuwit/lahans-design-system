import { Suspense } from "react";
import type { Metadata } from "next";
import Loading from "@/app/(backoffice)/loading";
import { CompanyProfileDetailPage } from "@/features/overview-company/company-profile/components/company-profile-detail-page";
import { companyProfiles } from "@/mocks/company-profile.mock";

type Props = PageProps<"/overview-company/company-profile/[slug]">;

export const metadata: Metadata = {
  title: "Company Profile · View | Overview Company",
  description: "Company profile, logo philosophy, vision, and mission.",
};

export function generateStaticParams() {
  return companyProfiles.map((company) => ({ slug: company.slug }));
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
  return <CompanyProfileDetailPage slug={slug} />;
}
