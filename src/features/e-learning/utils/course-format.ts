import type { Course, CourseLevel, CourseRole, CourseStatus } from "../types/e-learning";

export const E_LEARNING_BASE_PATH = "/e-learning";

export const COURSE_LEVEL_LABEL: Record<CourseLevel, string> = {
  foundation: "Foundation",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const COURSE_ROLE_LABEL: Record<CourseRole, string> = {
  all_employees: "All employees",
  qa_qc: "QA / QC",
  leadership: "Leadership",
  operations: "Operations",
};

export const COURSE_STATUS_LABEL: Record<CourseStatus, string> = {
  available: "Ready to start",
  in_progress: "In progress",
  passed: "Passed",
  locked: "Locked",
};

/** Card call to action per status. */
export const COURSE_CTA_LABEL: Record<CourseStatus, string> = {
  available: "Start course",
  in_progress: "Continue course",
  passed: "View results",
  locked: "View prerequisites",
};

/** 95 → "1 hr 35 min", 120 → "2 hrs", 45 → "45 min". */
export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  const unit = hours === 1 ? "hr" : "hrs";
  return rest ? `${hours} ${unit} ${rest} min` : `${hours} ${unit}`;
}

/** Text of the progress line under a status, e.g. "Completed · 100%". */
export function formatProgress(course: Pick<Course, "status" | "progressPct">) {
  if (course.status === "passed") return `Completed · ${course.progressPct}%`;
  if (course.status === "locked") return "Locked";
  return `${course.progressPct}%`;
}

export function formatPrerequisites(course: Pick<Course, "prerequisites">) {
  return course.prerequisites.length
    ? `Prerequisites: ${course.prerequisites.join(", ")}`
    : "No prerequisites";
}

export function formatAssessment(
  course: Pick<Course, "finalAssessment" | "passingScorePct">,
) {
  return course.finalAssessment
    ? `Final test ${course.finalAssessment.questionCount} questions · passing score ${course.passingScorePct}`
    : `Passing score ${course.passingScorePct}%`;
}

/** Requirements listed on the certificate tab, in the order the reference shows them. */
export function certificateRequirements(course: Course) {
  return [
    `Complete ${course.modules.length} modules and the available knowledge checks.`,
    course.finalAssessment
      ? `Final assessment of ${course.finalAssessment.questionCount} questions with a passing score of ${course.passingScorePct}%.`
      : `Course passing score ${course.passingScorePct}%.`,
    "This course has no OJT assignment.",
    `The certificate is valid for ${course.certificateValidityMonths} months after passing.`,
    "Complete the certificate scope and level in the course settings.",
    "Verify the certificate number in the LMS Certificate verification menu.",
    course.prerequisites.length
      ? `Complete ${course.prerequisites.join(", ")} before this course.`
      : "This course has no prerequisites.",
  ];
}
