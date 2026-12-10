import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { courseCategories, courses } from "@/mocks/e-learning.mock";

import { CourseCatalog } from "./course-catalog";

/** E-Learning (Human Capital): the course catalog, open without a training path. */
export function ELearningPage() {
  return (
    <AppBody>
      <PageHeading title="E-Learning" currentPage="E-Learning" />
      <CourseCatalog courses={courses} categories={courseCategories} />
    </AppBody>
  );
}
