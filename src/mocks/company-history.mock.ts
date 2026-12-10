// Konten Company History (Overview Company). Di aplikasi acuan konten ini
// dikelola lewat CMS; ganti dengan data API saat endpoint tersedia.
import type { CompanyHistory } from "@/features/overview-company/company-history/types/company-history";

export const companyHistory = {
  eyebrow: "Sejarah Perusahaan",
  headline: "Enam dekade perjalanan, dari dapur rumahan ke ekosistem nasional",
  summary:
    "Jejak Kecap Tintin sejak 1960 hingga terbentuknya struktur grup yang terintegrasi hari ini.",
  facts: [
    { value: "1960", label: "Tahun Berdiri" },
    { value: "60+", label: "Tahun Berjalan" },
    { value: "4", label: "Entitas Grup" },
    { value: "Nasional", label: "Jangkauan Pasar" },
  ],
  image: {
    src: "/assets/overview-company/history/kecap-tintin.jpg",
    alt: "Perjalanan Lahans Group",
    caption: "Garut → Nasional",
  },
  timelineTitle: "Linimasa Perjalanan",
  milestones: [
    {
      id: "ms-1960",
      period: "1960",
      title: "Fondasi Cita Rasa",
      paragraphs: [
        "Perjalanan bisnis Kecap Tintin bermula saat pasangan **Lie Ma Pan** dan **Tan Soe Ing** memproduksi kecap manis, kecap asin, serta cuka makan secara rumahan di Jalan Guntur, Garut. Dari proses sederhana inilah lahir Kecap Tintin — dengan karakter cita rasa khas yang terjaga dan diwariskan lintas generasi.",
      ],
    },
    {
      id: "ms-1989",
      period: "1989 – 1995",
      title: "Regenerasi & Relokasi",
      paragraphs: [
        "Setelah wafatnya Lie Ma Pan pada 1989, keberlanjutan usaha diteruskan oleh generasi kedua, **Lie Khastara Khashyogie**. Pada 1995, fasilitas produksi dipindahkan ke **Banyuresmi, Garut** sebagai bagian dari upaya peningkatan kapasitas dan penyempurnaan standar produksi.",
      ],
    },
    {
      id: "ms-2017",
      period: "2017",
      title: "Ekspansi Antar Pulau",
      paragraphs: [
        "Tonggak awal distribusi ke luar Pulau Jawa — menandai perluasan pasar ke tingkat **nasional**.",
      ],
    },
    {
      id: "ms-2018",
      period: "2018",
      title: "Lahirnya CV Tintin",
      paragraphs: [
        "Pendirian badan usaha resmi **CV Tintin** sebagai entitas manufaktur, memperkuat struktur bisnis secara legal dan operasional.",
      ],
    },
    {
      id: "ms-2019",
      period: "2019 – 2020",
      title: "Diversifikasi & Legalitas",
      bullets: [
        "2019 — Produksi **tepung bakso**.",
        "2020 — Peluncuran **sirup gula aren cair**.",
        "2020 — CV Tintin memperoleh izin **BPOM**, mempertegas komitmen terhadap keamanan pangan.",
      ],
    },
    {
      id: "ms-2022",
      period: "2022",
      title: "Transformasi Struktur Grup",
      paragraphs: ["Titik balik strategis melalui pembentukan struktur grup perusahaan:"],
      bullets: [
        "**PT Lahan Mekar Niaga (LMN)** — entitas distribusi dan pengembangan pasar.",
        "**PT Lahan Makmur Investaloka (LMI)** — perusahaan holding dan pemilik seluruh brand.",
        "**CV Tintin** tetap berperan sebagai produsen dalam ekosistem ini.",
      ],
    },
    {
      id: "ms-2024",
      period: "2024",
      title: "Akuisisi Brand Lokal",
      paragraphs: [
        "Grup mengakuisisi brand **Tjarman Sjah** asal Bandung, memperkuat portofolio merek dan penetrasi pasar regional.",
      ],
    },
    {
      id: "ms-2025",
      period: "2025",
      title: "Era Brand, Inovasi & Standar Global",
      paragraphs: [
        "**Sertifikasi HACCP** — CV Tintin memperoleh sertifikasi keamanan pangan berstandar internasional.",
        "**Interfood 2025** — Untuk pertama kalinya hadir sebagai exhibitor, menandai pergeseran menuju strategi brand building nasional.",
        "**Peluncuran produk & kemasan baru:**",
      ],
      bullets: [
        "**Garena** — Gula Aren Cair sachet stick.",
        "**Sarasa** — Sirup Gula Aren sachet stick.",
        "**Kuntji** — Pouch 70 gram.",
        "**Serela** — Pouch 70 gram.",
        "**Sarasa** — Refill 100 gram.",
      ],
    },
    {
      id: "ms-today",
      period: "Hari Ini",
      title: "Ekosistem Bisnis",
      paragraphs: ["Struktur grup yang terintegrasi dan saling menopang:"],
      entities: [
        { code: "TT", name: "CV Tintin", role: "Manufaktur & pengembangan produk" },
        { code: "LMN", name: "PT Lahan Mekar Niaga", role: "Distribusi FMCG" },
        {
          code: "LMI",
          name: "PT Lahan Makmur Investaloka",
          role: "Holding & kepemilikan brand",
        },
        {
          code: "LMK",
          name: "PT Lahan Mandiri Kelola",
          role: "Pengelola properti dan kawasan",
        },
      ],
    },
  ],
} as const satisfies CompanyHistory;
