// Konten Vision & Mission (Overview Company). Di aplikasi acuan setiap
// perusahaan grup punya halaman sendiri, tetapi saat ini semuanya menampilkan
// nilai TEKAD yang sama; ganti dengan data API per perusahaan saat endpoint
// tersedia.
import type {
  CompanyValues,
  VisionMissionCompany,
} from "@/features/overview-company/vision-mission/types/vision-mission";

const ASSETS = "/assets/overview-company";

const COLORS = {
  terpercaya: "#2c3d57",
  eksploratif: "#a9762e",
  kolaboratif: "#5d9041",
  adaptif: "#564572",
  determinasi: "#a6321f",
} as const;

export const visionMissionCompanies = [
  {
    slug: "lahan-makmur-investaloka",
    name: "Lahan Makmur Investaloka",
    logo: `${ASSETS}/logos/logo-lmi.png`,
  },
  {
    slug: "lahan-mekar-niaga",
    name: "Lahan Mekar Niaga",
    logo: `${ASSETS}/logos/logo-lmn.png`,
  },
  { slug: "tintin", name: "Tintin", logo: `${ASSETS}/logos/logo-tintin.png` },
  {
    slug: "lahan-mandiri-kelola",
    name: "Lahan Mandiri Kelola",
    logo: `${ASSETS}/logos/logo-lmk.png`,
  },
] as const satisfies readonly VisionMissionCompany[];

export const companyValues = {
  kicker: "Our Value",
  wordmark: "TEKAD",
  introLabel: "Prinsip Nilai",
  intro:
    "Nilai **TEKAD** menjadi fondasi cara berpikir, bersikap, dan bekerja. Melalui nilai inilah, kami diarahkan untuk tidak sekadar mencapai target, tetapi juga menjalani pekerjaan dengan makna dan integritas yang menumbuhkan kehidupan.",
  values: [
    {
      letter: "T",
      title: "Terpercaya",
      quote: "“Melakukan hal yang benar.”",
      description:
        "Bekerja dengan kejujuran, tanggung jawab, dan konsistensi antara ucapan dan tindakan — bahkan ketika tidak ada yang melihat.",
      color: COLORS.terpercaya,
      icon: `${ASSETS}/tekad/icon-t.png`,
      gesture: `${ASSETS}/tekad/gesture-t.png`,
    },
    {
      letter: "E",
      title: "Eksploratif",
      quote: "“Memaksimalkan potensi untuk dampak positif.”",
      description:
        "Tidak berhenti pada cara lama — terus mencari cara baru, berani mencoba, dan melihat tantangan sebagai peluang berinovasi.",
      color: COLORS.eksploratif,
      icon: `${ASSETS}/tekad/icon-e.png`,
      gesture: `${ASSETS}/tekad/gesture-e.png`,
    },
    {
      letter: "K",
      title: "Kolaboratif",
      quote: "“Bekerja dalam harmoni untuk tujuan bersama.”",
      description:
        "Menyatukan kekuatan untuk mencapai tujuan lebih besar — saling mendengar, menghargai, dan melengkapi satu sama lain.",
      color: COLORS.kolaboratif,
      icon: `${ASSETS}/tekad/icon-k.png`,
      gesture: `${ASSETS}/tekad/gesture-k.png`,
    },
    {
      letter: "A",
      title: "Adaptif",
      quote: "“Lincah dan sigap terhadap perubahan.”",
      description:
        "Menyesuaikan diri dengan cepat tanpa kehilangan arah — proaktif membaca situasi dan menemukan cara terbaik untuk tetap relevan.",
      color: COLORS.adaptif,
      icon: `${ASSETS}/tekad/icon-a.png`,
      gesture: `${ASSETS}/tekad/gesture-a.png`,
    },
    {
      letter: "D",
      title: "Determinasi",
      quote: "“Tekun melangkah maju dalam berbagai situasi.”",
      description:
        "Memiliki keteguhan hati untuk terus melangkah — pantang menyerah, fokus pada tujuan, dan terus maju hingga membawa perubahan nyata.",
      color: COLORS.determinasi,
      icon: `${ASSETS}/tekad/icon-d.png`,
      gesture: `${ASSETS}/tekad/gesture-d.png`,
    },
  ],
  characters: [
    {
      id: "timmy",
      name: "TIMMY",
      role: "Moral Anchor",
      value: "Terpercaya",
      color: COLORS.terpercaya,
      image: `${ASSETS}/tekad/char-timmy.png`,
      quote: "Melakukan hal yang benar, adalah pilihan terbaik setiap saat.",
      age: "24 tahun",
      mbti: "ISFJ (Defender)",
      definitionTitle: "Terpercaya itu",
      definition: [
        "Melakukan hal yang benar saat sendirian maupun dilihat",
        "Bertanggung jawab penuh atas ucapan dan tindakan",
        "Konsisten antara ucapan dan tindakan, tiap waktu",
      ],
      strengths: [
        {
          icon: "star",
          title: "Integritas Tinggi",
          description: "Selalu jujur dan menepati janji, walau tidak diawasi.",
        },
        {
          icon: "target",
          title: "Teliti & Detail",
          description: "Memperhatikan hal kecil yang membuat hasil kerja jauh lebih rapi.",
        },
        {
          icon: "handshake",
          title: "Bisa Diandalkan",
          description: "Tim tahu, Timmy selalu ada bila dibutuhkan.",
        },
        {
          icon: "bolt",
          title: "Pekerja Keras",
          description: "Tidak mencari sorotan, tapi selalu memberi yang terbaik.",
        },
      ],
      footerQuote: "Lakukan hal yang benar.",
      funFact: "Selalu membawa buku catatan kecil kemana-mana.",
    },
    {
      id: "eldric",
      name: "ELDRIC",
      role: "Idea Sparker",
      value: "Eksploratif",
      color: COLORS.eksploratif,
      image: `${ASSETS}/tekad/char-eldric.png`,
      quote: "Cara lama sudah bagus — tapi cara baru bisa jauh lebih baik.",
      age: "26 tahun",
      mbti: "ENTP (Debater)",
      definitionTitle: "Eksploratif itu",
      definition: [
        "Tidak puas hanya mengulang cara lama yang sudah ada",
        "Berani mencoba ide baru walau berisiko gagal",
        "Melihat tantangan sebagai peluang untuk berinovasi",
      ],
      strengths: [
        {
          icon: "bulb",
          title: "Ide Segar",
          description: "Selalu punya sudut pandang baru untuk masalah lama.",
        },
        {
          icon: "bolt",
          title: "Berani Coba",
          description: "Tidak takut gagal, karena setiap percobaan adalah pelajaran.",
        },
        {
          icon: "target",
          title: "Cepat Belajar",
          description: "Menyerap hal baru dan langsung mempraktikkannya.",
        },
        {
          icon: "star",
          title: "Rasa Ingin Tahu Tinggi",
          description: "Selalu bertanya ‘kenapa’ dan ‘bagaimana kalau’.",
        },
      ],
      footerQuote: "Coba dulu, baru tahu.",
      funFact: "Punya buku ide yang selalu penuh coretan sketsa.",
    },
    {
      id: "kirana",
      name: "KIRANA",
      role: "Team Connector",
      value: "Kolaboratif",
      color: COLORS.kolaboratif,
      image: `${ASSETS}/tekad/char-kirana.png`,
      quote: "Bekerja bersama selalu menghasilkan lebih dari bekerja sendiri.",
      age: "25 tahun",
      mbti: "ESFJ (Consul)",
      definitionTitle: "Kolaboratif itu",
      definition: [
        "Menyatukan kekuatan tim untuk tujuan yang lebih besar",
        "Saling mendengar dan menghargai pendapat orang lain",
        "Melengkapi satu sama lain, bukan berjalan sendiri",
      ],
      strengths: [
        {
          icon: "handshake",
          title: "Mudah Bekerja Sama",
          description: "Selalu mencari titik temu, bukan titik beda.",
        },
        {
          icon: "star",
          title: "Pendengar Baik",
          description: "Membuat setiap orang merasa didengar dan dihargai.",
        },
        {
          icon: "target",
          title: "Penghubung Tim",
          description: "Menjembatani perbedaan pendapat menjadi solusi bersama.",
        },
        {
          icon: "bolt",
          title: "Energi Positif",
          description: "Kehadirannya membuat suasana tim jadi lebih hangat.",
        },
      ],
      footerQuote: "Bersama, kita sampai lebih jauh.",
      funFact: "Selalu ingat nama dan hari ulang tahun semua rekan kerja.",
    },
    {
      id: "adelia",
      name: "ADELIA",
      role: "Change Navigator",
      value: "Adaptif",
      color: COLORS.adaptif,
      image: `${ASSETS}/tekad/char-adelia.png`,
      quote: "Perubahan bukan hambatan, melainkan arah baru untuk bergerak.",
      age: "27 tahun",
      mbti: "INFP (Mediator)",
      definitionTitle: "Adaptif itu",
      definition: [
        "Menyesuaikan diri dengan cepat tanpa kehilangan arah",
        "Proaktif membaca situasi sebelum situasi berubah",
        "Menemukan cara terbaik agar tetap relevan",
      ],
      strengths: [
        {
          icon: "zigzag",
          title: "Lincah Beradaptasi",
          description: "Cepat menyesuaikan diri di situasi yang berubah-ubah.",
        },
        {
          icon: "target",
          title: "Peka Situasi",
          description: "Menangkap sinyal perubahan lebih awal dari yang lain.",
        },
        {
          icon: "bolt",
          title: "Tetap Tenang",
          description: "Tidak panik menghadapi ketidakpastian.",
        },
        {
          icon: "star",
          title: "Fleksibel",
          description: "Terbuka pada cara baru tanpa kehilangan nilai inti.",
        },
      ],
      footerQuote: "Bergerak luwes, tetap fokus arah.",
      funFact: "Selalu punya rencana cadangan untuk rencana cadangan.",
    },
    {
      id: "dylan",
      name: "DYLAN",
      role: "Relentless Driver",
      value: "Determinasi",
      color: COLORS.determinasi,
      image: `${ASSETS}/tekad/char-dylan.png`,
      quote: "Selama tujuan belum tercapai, langkah tidak akan berhenti.",
      age: "28 tahun",
      mbti: "ESTJ (Executive)",
      definitionTitle: "Determinasi itu",
      definition: [
        "Memiliki keteguhan hati untuk terus melangkah maju",
        "Pantang menyerah walau menghadapi banyak rintangan",
        "Fokus pada tujuan hingga membawa perubahan nyata",
      ],
      strengths: [
        {
          icon: "fist",
          title: "Pantang Menyerah",
          description: "Tetap maju walau menghadapi banyak rintangan.",
        },
        {
          icon: "target",
          title: "Fokus pada Tujuan",
          description: "Tidak mudah teralihkan dari target yang ingin dicapai.",
        },
        {
          icon: "bolt",
          title: "Daya Tahan Tinggi",
          description: "Tetap kuat menghadapi tekanan dan tantangan berat.",
        },
        {
          icon: "star",
          title: "Pemberi Semangat",
          description: "Energinya menular dan memotivasi tim di sekitarnya.",
        },
      ],
      footerQuote: "Terus melangkah, sampai tujuan tercapai.",
      funFact: "Selalu jogging pagi sebelum memulai hari kerja.",
    },
  ],
} as const satisfies CompanyValues;
