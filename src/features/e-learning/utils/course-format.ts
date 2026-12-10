import type { Course, CourseLevel, CourseRole, CourseStatus } from "../types/e-learning";

export const E_LEARNING_BASE_PATH = "/e-learning";

export const COURSE_LEVEL_LABEL: Record<CourseLevel, string> = {
  foundation: "Dasar",
  intermediate: "Menengah",
  advanced: "Lanjutan",
};

export const COURSE_ROLE_LABEL: Record<CourseRole, string> = {
  all_employees: "Seluruh karyawan",
  qa_qc: "QA / QC",
  leadership: "Kepemimpinan",
  operations: "Operasional",
};

export const COURSE_STATUS_LABEL: Record<CourseStatus, string> = {
  available: "Siap dimulai",
  in_progress: "Sedang berjalan",
  passed: "Lulus",
  locked: "Terkunci",
};

/** Card call to action per status. */
export const COURSE_CTA_LABEL: Record<CourseStatus, string> = {
  available: "Mulai kursus",
  in_progress: "Lanjutkan kursus",
  passed: "Lihat hasil kelulusan",
  locked: "Lihat prasyarat",
};

/** 95 → "1 jam 35 menit", 60 → "1 jam", 45 → "45 menit". */
export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} menit`;
  return rest ? `${hours} jam ${rest} menit` : `${hours} jam`;
}

/** Text of the progress line under a status, e.g. "Selesai · 100%". */
export function formatProgress(course: Pick<Course, "status" | "progressPct">) {
  if (course.status === "passed") return `Selesai · ${course.progressPct}%`;
  if (course.status === "locked") return "Terkunci";
  return `${course.progressPct}%`;
}

export function formatPrerequisites(course: Pick<Course, "prerequisites">) {
  return course.prerequisites.length
    ? `Prasyarat: ${course.prerequisites.join(", ")}`
    : "Tidak ada prasyarat";
}

export function formatAssessment(
  course: Pick<Course, "finalAssessment" | "passingScorePct">,
) {
  return course.finalAssessment
    ? `Tes akhir ${course.finalAssessment.questionCount} soal · nilai lulus ${course.passingScorePct}`
    : `Nilai lulus ${course.passingScorePct}%`;
}

/** Requirements listed on the certificate tab, in the order the reference shows them. */
export function certificateRequirements(course: Course) {
  return [
    `Selesaikan ${course.modules.length} modul dan uji pemahaman yang tersedia.`,
    course.finalAssessment
      ? `Asesmen akhir ${course.finalAssessment.questionCount} soal dengan nilai lulus ${course.passingScorePct}%.`
      : `Nilai lulus kursus ${course.passingScorePct}%.`,
    "Kursus ini tidak memakai tugas OJT.",
    `Sertifikat berlaku ${course.certificateValidityMonths} bulan setelah kelulusan.`,
    "Lengkapi cakupan dan tingkat sertifikat di pengaturan kursus.",
    "Verifikasi nomor sertifikat di menu Verifikasi sertifikat LMS.",
    course.prerequisites.length
      ? `Selesaikan ${course.prerequisites.join(", ")} sebelum kursus ini.`
      : "Tidak ada prasyarat untuk kursus ini.",
  ];
}
