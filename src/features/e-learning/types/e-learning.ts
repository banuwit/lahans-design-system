export type CourseLevel = "foundation" | "intermediate" | "advanced";

/** Who a course is meant for. `all_employees` courses apply to every role. */
export type CourseRole = "all_employees" | "qa_qc" | "leadership" | "operations";

export type CourseCategory = {
  code: string;
  label: string;
};

/** Learner's standing in a course. */
export type CourseStatus = "available" | "in_progress" | "passed" | "locked";

/** One module and the learner's knowledge-check result on it. */
export type CourseModule = {
  title: string;
  durationMinutes: number;
  isCompleted: boolean;
  scorePct: number;
  correctCount: number;
  questionCount: number;
  attachmentCount?: number;
};

/**
 * A course in the catalog. Text fields accept the `**bold**` marker rendered
 * by `RichText`.
 */
export type Course = {
  /** URL segment of the detail page. */
  slug: string;
  code: string;
  title: string;
  shortDescription: string;
  /** Long description, one entry per paragraph. */
  description: readonly string[];
  categoryCode: string;
  level: CourseLevel;
  durationMinutes: number;
  /** Cover image; without one the card shows a plain color cover. */
  cover?: string;
  roles: readonly CourseRole[];
  /** Codes of courses that must be passed first. */
  prerequisites: readonly string[];
  learningOutcomes: readonly string[];
  passingScorePct: number;
  certificateValidityMonths: number;
  /** Attempts allowed on the final assessment; unset means unlimited. */
  maxAttempts?: number;
  pretestScorePct?: number;
  finalAssessment?: {
    questionCount: number;
    scorePct: number;
  };
  modules: readonly CourseModule[];
  status: CourseStatus;
  progressPct: number;
};
