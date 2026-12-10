import type {
  Course,
  CourseCategory,
} from "@/features/e-learning/types/e-learning";

// Course catalog as shown on Lahans Builder → Learning Center → E-Learning Courses.

const ASSETS = "/assets/e-learning";

export const courseCategories = [
  { code: "SLS", label: "Sales" },
  { code: "K3", label: "Keselamatan Kesehatan Kerja" },
  { code: "FIN", label: "Finance" },
  { code: "QFS", label: "Quality & Food Service" },
] as const satisfies readonly CourseCategory[];

export const courses = [
  {
    slug: "qfs-101",
    code: "QFS-101",
    title: "Food Safety & GMP Fundamentals",
    shortDescription:
      "Fondasi perilaku aman pangan, bahaya utama, higiene, GMP, penyimpanan, traceability, dan respons deviasi untuk semua pekerj",
    description: [
      "Membangun perilaku minimum yang konsisten agar setiap pekerja mampu mengenali risiko keamanan pangan, melindungi produk dan bukti, melakukan eskalasi faktual, serta menjalankan GMP sesuai perannya.",
    ],
    categoryCode: "QFS",
    level: "foundation",
    durationMinutes: 95,
    roles: ["all_employees"],
    prerequisites: [],
    learningOutcomes: [
      "Mengenali bahaya biologis, kimia, fisik, dan alergen.",
      "Menjalankan higiene personal, GMP, cleaning/sanitation awareness, serta pencegahan kontaminasi silang.",
      "Memeriksa status material, penyimpanan, suhu, dan FEFO sesuai perannya.",
      "Menjaga identitas label, kode lot, record, dan traceability.",
      "Melakukan Stop–Protect–Report–Record saat menemukan deviasi.",
      "Melakukan Stop–Protect–Report–Record saat menemukan deviasi.",
    ],
    passingScorePct: 80,
    certificateValidityMonths: 12,
    modules: [
      {
        title: "Budaya Keamanan Pangan",
        durationMinutes: 60,
        isCompleted: true,
        scorePct: 100,
        correctCount: 4,
        questionCount: 4,
        attachmentCount: 4,
      },
      {
        title: "Empat kelompok bahaya",
        durationMinutes: 60,
        isCompleted: true,
        scorePct: 100,
        correctCount: 4,
        questionCount: 4,
        attachmentCount: 4,
      },
      {
        title: "GMP & higiene personal",
        durationMinutes: 60,
        isCompleted: true,
        scorePct: 100,
        correctCount: 4,
        questionCount: 4,
        attachmentCount: 4,
      },
    ],
    status: "passed",
    progressPct: 100,
  },
  {
    slug: "sls-001",
    code: "SLS-001",
    title: "BASIC SALESMANSHIP",
    shortDescription:
      "Basic Salesmanship – Fundamental Skill for Professional Sales",
    description: [
      "**Apa Itu Sales?**",
      "Sales bukan sekadar aktivitas:",
      "**“Menawarkan produk kepada customer.”**",
      "Sales adalah proses:",
      "**Memahami kebutuhan → memberikan solusi → menciptakan value → mendapatkan transaksi → membangun hubungan jangka panjang.**",
    ],
    categoryCode: "SLS",
    level: "foundation",
    durationMinutes: 60,
    cover: `${ASSETS}/cover-sls-001.png`,
    roles: ["all_employees"],
    prerequisites: [],
    learningOutcomes: [
      "Memahami konsep dasar salesmanship.",
      "Memahami proses pembelian customer.",
      "Memahami karakteristik salesman profesional.",
      "Memahami sales funnel dan sales pipeline.",
      "Memahami teknik prospecting, approaching, presenting, negotiating dan closing.",
    ],
    passingScorePct: 80,
    certificateValidityMonths: 12,
    maxAttempts: 1,
    pretestScorePct: 100,
    finalAssessment: { questionCount: 2, scorePct: 100 },
    modules: [
      {
        title: "Modul 1",
        durationMinutes: 60,
        isCompleted: true,
        scorePct: 10,
        correctCount: 1,
        questionCount: 10,
      },
    ],
    status: "passed",
    progressPct: 100,
  },
] as const satisfies readonly Course[];
