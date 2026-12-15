import { Suspense } from "react";
import type { Metadata } from "next";
import Loading from "@/app/(backoffice)/loading";
import { CourseDetailPage } from "@/features/e-learning/components/course-detail-page";
import { courses } from "@/mocks/e-learning.mock";

type Props = PageProps<"/e-learning/[slug]">;

export const metadata: Metadata = {
  title: "E-Learning · View | Human Capital",
  description: "Course outcomes, modules, and certificate requirements.",
};

export function generateStaticParams() {
  return courses.map((course) => ({ slug: course.slug }));
}

// params is URL data: reading it inside Suspense keeps the App Shell shared
// across course links (Cache Components + Partial Prefetching).
export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<Loading />}>
      <Detail params={params} />
    </Suspense>
  );
}

async function Detail({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  return <CourseDetailPage slug={slug} />;
}
