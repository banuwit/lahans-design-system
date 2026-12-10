import { Suspense } from "react";
import type { Metadata } from "next";
import Loading from "@/app/(backoffice)/loading";
import { OrganizationalStructureDetailPage } from "@/features/organizational-structure/components/organizational-structure-detail-page";
import { organizationalStructures } from "@/mocks/organizational-structure.mock";

type Props = PageProps<"/organizational-structure/[slug]">;

export const metadata: Metadata = {
  title: "Organizational Structure · View | Human Capital",
  description: "Organizational chart of a group company.",
};

export function generateStaticParams() {
  return organizationalStructures.map((structure) => ({
    slug: structure.slug,
  }));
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
  return <OrganizationalStructureDetailPage slug={slug} />;
}
