// Konten Company Profile (Overview Company) per perusahaan grup. Di aplikasi
// acuan konten ini dikelola lewat CMS; ganti dengan data API saat endpoint
// tersedia.
import type { CompanyProfile } from "@/features/overview-company/company-profile/types/company-profile";

const ASSETS = "/assets/overview-company";

export const companyProfiles = [
  {
    slug: "lahan-makmur-investaloka",
    name: "Lahan Makmur Investaloka",
    legalName: "PT Lahan Makmur Investaloka",
    logo: `${ASSETS}/logos/logo-lmi.png`,
    cover: {
      src: `${ASSETS}/profile/lmi.jpg`,
      alt: "PT Lahan Makmur Investaloka",
    },
    role: "Holding & Brand Ownership · Est. 2022",
    tagline:
      "Perusahaan induk yang menaungi seluruh entitas grup — terpercaya, adaptif, dan tumbuh berkelanjutan.",
    accent: "sky",
    philosophy: {
      paragraphs: [
        "LMI merupakan **holding company** dari beberapa perusahaan di bawahnya, divisualkan melalui bentuk sebuah gedung tinggi. Harapan yang ingin disampaikan adalah untuk menjadi perusahaan yang _terpercaya_, mampu beradaptasi dengan perkembangan zaman, dan tumbuh besar secara berkelanjutan.",
      ],
      attributes: [
        {
          title: 'Siluet Huruf "L"',
          description:
            'Melambangkan nama perusahaan "Lahan" sekaligus menciptakan identitas visual yang kuat dan mudah dikenali.',
          image: {
            src: `${ASSETS}/profile/lmi-detail-01.jpg`,
            alt: "Siluet huruf L",
          },
        },
        {
          title: "Garis Lengkung Halus",
          description:
            "Menggambarkan sifat adaptif dan fleksibel, mampu mengikuti perkembangan zaman dan dinamisnya dunia industri.",
          image: {
            src: `${ASSETS}/profile/lmi-detail-02.jpg`,
            alt: "Garis lengkung halus",
          },
        },
        {
          title: "Warna Biru Tua",
          description:
            "Stabilitas, profesionalisme, dan keandalan sebagai perusahaan induk.",
          image: {
            src: `${ASSETS}/profile/lmi-detail-03.jpg`,
            alt: "Warna biru tua",
          },
        },
        {
          title: "Struktur Vertikal Bertingkat",
          description:
            "Mewakili pertumbuhan berkelanjutan, kestabilan, dan struktur organisasi yang solid seperti gedung yang kokoh dan modern.",
          image: {
            src: `${ASSETS}/profile/lmi-detail-04.jpg`,
            alt: "Struktur vertikal bertingkat",
          },
        },
      ],
    },
  },
  {
    slug: "lahan-mekar-niaga",
    name: "Lahan Mekar Niaga",
    legalName: "PT Lahan Mekar Niaga",
    logo: `${ASSETS}/logos/logo-lmn.png`,
    cover: { src: `${ASSETS}/profile/lmn.jpg`, alt: "PT Lahan Mekar Niaga" },
    role: "Distribusi FMCG · Est. 2022",
    tagline:
      "Perusahaan distribusi Fast Moving Consumer Goods yang terus tumbuh dan berkembang — _mekar_.",
    accent: "red",
    philosophy: {
      paragraphs: [
        "PT Lahan Mekar Niaga adalah perusahaan yang bergerak di bidang distribusi Fast Moving Consumer Goods (FMCG) yang terus tumbuh dan berkembang — _mekar_.",
        "Hal tersebut divisualisasikan melalui bentuk **bunga tulip berwarna merah**. Secara historis, tulip sering dikaitkan dengan kebahagiaan, kegembiraan, dan cinta. Filosofi ini menggambarkan optimisme dan visi perusahaan dalam menciptakan dampak positif bagi masyarakat, baik melalui produk maupun layanan.",
        'Harapan yang ingin diwujudkan adalah agar perusahaan dapat menjadi distributor produk makanan yang **dicintai oleh masyarakat**, memberikan manfaat luas, serta "tumbuh mekar" dalam mendistribusikan beragam produk yang dapat dinikmati semua kalangan — menjadi simbol komitmen perusahaan untuk terus berkembang dan memberikan yang terbaik bagi konsumen.',
      ],
      attributes: [
        {
          title: "Bunga Tulip Merah",
          description:
            "Melambangkan kebahagiaan, kegembiraan, dan cinta — optimisme perusahaan dalam menciptakan dampak positif.",
          image: {
            src: `${ASSETS}/profile/lmn-detail-02.jpg`,
            alt: "Bunga tulip merah",
          },
        },
        {
          title: 'Makna "Mekar"',
          description:
            "Pertumbuhan berkelanjutan: tumbuh, berkembang, dan menyebarkan manfaat ke seluruh kalangan masyarakat.",
          image: {
            src: `${ASSETS}/profile/lmn-detail-03.jpg`,
            alt: "Makna mekar",
          },
        },
      ],
    },
    vision: {
      statement:
        "Menjadi saluran berkat yang menghadirkan nilai bagi banyak orang.",
      quote: '"To be a blessing FMCG distribution company"',
      body: "Menjadi perusahaan distribusi FMCG yang menyalurkan berkat. **Berkat bukan hanya sesuatu yang diterima, tetapi sesuatu yang dihadirkan** melalui cara kami bekerja. Pengembangan kompetensi karyawan, penerapan kebenaran dalam setiap proses bisnis, serta kepedulian terhadap hubungan dengan seluruh stakeholder menjadi dasar bagi Lahan Mekar Niaga untuk menjadi saluran berkat yang menghadirkan manfaat, nilai, dan kebaikan bagi banyak orang.",
    },
    mission: {
      title: "Tiga Pilar yang Menggerakkan Cara Kami Bekerja",
      subtitle:
        "Manusia, Mutu, dan Mitra — fondasi setiap keputusan dan proses di LMN.",
      pillars: [
        {
          tagline: '"Fostering people growth."',
          title: "Manusia",
          description:
            "Kami menempatkan pertumbuhan manusia sebagai inti dari perjalanan bisnis LMN. Kami percaya bahwa keberhasilan perusahaan berawal dari individu yang terus belajar, berkembang, dan menemukan makna dalam pekerjaannya. Kami berkomitmen mendukung pengembangan kompetensi, karier, dan karakter setiap karyawan agar mereka tidak hanya berkontribusi bagi perusahaan, tetapi juga membawa manfaat bagi kehidupan pribadi dan menebarkan kebaikan di mana pun mereka berada.",
        },
        {
          tagline: '"Enhance quality management."',
          title: "Mutu",
          description:
            "Kami berkomitmen menerapkan prinsip kebenaran dalam setiap proses bisnis LMN — dari pemasok, proses kerja, produk, hingga pelayanan. Bagi kami, mutu bukan sekadar tujuan akhir, melainkan budaya kerja yang mencerminkan tanggung jawab, integritas, dan komitmen untuk senantiasa melakukan hal yang benar, sehingga setiap hasil kerja memberikan nilai tambah bagi perusahaan dan masyarakat luas.",
        },
        {
          tagline: '"Prioritize customer satisfaction."',
          title: "Mitra",
          description:
            "Kami menjadikan kepuasan mitra sebagai prioritas utama dalam setiap aspek pelayanan LMN. Kebutuhan dan kepercayaan mitra menjadi landasan dalam setiap keputusan kami. Kami percaya bahwa hubungan yang baik dibangun melalui komitmen untuk terus mendengarkan, memahami, dan merespons kebutuhan mitra dengan cepat, terbuka, dan profesional — menciptakan kemitraan yang membawa manfaat berkelanjutan bagi semua pihak.",
        },
      ],
    },
  },
  {
    slug: "tintin",
    name: "Tintin",
    legalName: "CV Tintin",
    logo: `${ASSETS}/logos/logo-tintin.png`,
    cover: { src: `${ASSETS}/profile/tintin.jpg`, alt: "tintin foods" },
    role: "Manufaktur & Produksi · Est. 1960",
    tagline:
      "Lahir dari semangat menghadirkan _cita rasa terbaik_ dari bahan pilihan — nama yang menjadi doa keberkahan.",
    accent: "green",
    philosophy: {
      paragraphs: [
        "CV Tintin lahir dari semangat untuk menghadirkan cita rasa terbaik dari bahan pilihan. Terinspirasi oleh filosofi Tionghoa klasik yang melambangkan **keberkahan dan kebaikan berlipat ganda**, nama _TINTIN_ menjadi doa agar setiap langkah perusahaan membawa manfaat bagi banyak orang.",
        'Simbol utama dalam logo CV Tintin adalah bentuk huruf "t" kecil yang dirancang secara **abstrak dan organik** — menyerupai daun yang melengkung.',
      ],
      attributes: [
        {
          title: "Segar & Alami",
          description:
            "Warna hijau terang yang sesuai dengan produk makanan dan gaya hidup sehat.",
          image: {
            src: `${ASSETS}/profile/tintin-detail-01.jpg`,
            alt: "Segar dan alami",
          },
        },
        {
          title: "Ramah & Bersih",
          description:
            "Menunjukkan nilai-nilai kepercayaan dan keterbukaan kepada konsumen.",
          image: {
            src: `${ASSETS}/profile/tintin-detail-02.jpg`,
            alt: "Ramah dan bersih",
          },
        },
        {
          title: "Energi & Pertumbuhan",
          description:
            "Mencerminkan semangat inovasi dan keberlanjutan usaha lintas generasi.",
          image: {
            src: `${ASSETS}/profile/tintin-detail-03.jpg`,
            alt: "Energi dan pertumbuhan",
          },
        },
        {
          title: 'Huruf "t" Organik',
          description:
            "Bentuk abstrak menyerupai daun melengkung — menyatukan cita rasa dan kealamian.",
          image: {
            src: `${ASSETS}/profile/tintin-detail-04.jpg`,
            alt: "Huruf t organik",
          },
        },
      ],
    },
    vision: {
      statement:
        "Menjadi perusahaan manufaktur makanan yang menyalurkan berkat.",
      quote: '"To be a blessing food manufacture company"',
      body: "Bagi kami, **berkat bukan hanya sesuatu yang diterima, tetapi sesuatu yang dihadirkan** melalui cara bekerja. Ketika manusia bertumbuh, mutu terjaga, dan hubungan dijalankan dengan tulus, maka setiap proses bisnis menjadi saluran kehidupan. Dalam setiap langkah produksi, kami ingin meninggalkan jejak kebaikan dengan menumbuhkan nilai dan menghidupkan potensi di tempat-tempat yang mungkin tampak biasa, namun menjadi berarti karena sentuhan rasa yang bermakna.",
    },
    mission: {
      title: "Tiga Pilar yang Menggerakkan Cara Kami Bekerja",
      subtitle:
        "Manusia, Manajemen Mutu, dan Mitra — fondasi setiap keputusan dan proses di CV Tintin.",
      pillars: [
        {
          tagline: '"Fostering people growth."',
          title: "Manusia",
          description:
            "Mendorong pengembangan manusia. Kami menempatkan pertumbuhan manusia sebagai inti dari perjalanan bisnis CV Tintin. Kami percaya bahwa keberhasilan perusahaan berawal dari individu yang terus belajar, berkembang, dan menemukan makna dalam pekerjaannya. Karena itu, kami berkomitmen untuk mendukung pengembangan kompetensi, karier, dan karakter setiap karyawan agar mereka tidak hanya memberikan kontribusi bagi perusahaan, tapi juga membawa manfaat bagi kehidupan pribadi serta menebarkan benih kebaikan di manapun mereka berada.",
        },
        {
          tagline: '"Enhance quality management."',
          title: "Manajemen Mutu",
          description:
            "Meningkatkan manajemen mutu. Kami berkomitmen untuk menerapkan prinsip kebenaran dalam setiap proses bisnis CV Tintin, ditunjukkan melalui upaya berkelanjutan menjaga standar mutu dari pemasok, proses kerja, produk, hingga pelayanan. Bagi kami, mutu bukan sekedar tujuan akhir, melainkan budaya kerja yang mencerminkan tanggung jawab, integritas, dan komitmen untuk senantiasa melakukan hal yang benar, sehingga setiap hasil kerja memberi manfaat dan nilai tambah bagi perusahaan dan masyarakat luas.",
        },
        {
          tagline: '"Prioritize customer satisfaction."',
          title: "Mitra",
          description:
            "Mengutamakan kepuasan mitra. Kebutuhan dan kepercayaan mitra menjadi landasan dalam setiap keputusan dan tindakan kami. Kami percaya bahwa hubungan yang baik dibangun melalui komitmen untuk terus mendengarkan, memahami, dan merespons kebutuhan mitra dengan cepat, terbuka, dan profesional. Kami senantiasa berupaya meningkatkan kualitas pelayanan agar setiap kemitraan tidak hanya menciptakan nilai bisnis, tetapi juga tumbuh menjadi hubungan yang membawa manfaat dan kebaikan yang berkelanjutan bagi semua pihak.",
        },
      ],
    },
  },
  {
    slug: "lahan-mandiri-kelola",
    name: "Lahan Mandiri Kelola",
    legalName: "PT Lahan Mandiri Kelola",
    logo: `${ASSETS}/logos/logo-lmk.png`,
    cover: { src: `${ASSETS}/profile/lmk.jpg`, alt: "PT Lahan Mandiri Kelola" },
    role: "Distribusi FMCG · Est. 2022",
    tagline:
      "Perusahaan distribusi Fast Moving Consumer Goods yang terus tumbuh dan berkembang.",
    accent: "stone",
    philosophy: {
      paragraphs: [
        "Penting untuk mempertimbangkan tujuan perusahaan dan kepribadian brand saat merancang identitas brand. Kedua elemen ini harus menetapkan arah umum untuk identifikasi dan berfungsi sebagai titik awal bagi Anda. Tujuan menyeluruh perusahaan harus didukung oleh identitas brand. Meskipun hampir setiap perusahaan memiliki fokus utama untuk menghasilkan keuntungan, apa lagi yang ingin dicapai oleh brand? Apakah itu dimaksudkan untuk mempengaruhi dunia? Berkembang menjadi pemegang kedudukan tertinggi di pasar? Memiliki layanan pelanggan terbaik? Kepribadian perusahaan harus tercermin dalam identitas brand. Eksekusi adalah dimana identitas visual brand benar-benar menjadi hidup. Eksekusi branding bukanlah proses ajaib/instan. Eksekusi yang efektif berasal dari mengikuti proses yang terbukti benar. Identitas visual brand sangat penting untuk pengakuan dan kekhasannya. Brand memerlukan desain yang terampil untuk menciptakan identitas visual yang menarik pembaca dan sulit untuk diabaikan. Komponen desain brand yang membentuk identitas visual seperti logo, warna, tipografi, dan citra, semuanya merupakan bagian penting dari sistem estetika terpadu. Desain brand terbaik memberikan kehidupan komponen serta secara terus menerus mengingatkan posisi dan karakter brand.",
      ],
      attributes: [
        {
          title: "Brand Values",
          description:
            "Sebagai merek yang berfungsi sebagai penyedia infrastruktur dan pengelola kawasan, LMK memerlukan nilai nilai merek yang kuat untuk mempertegas jati dirinya sebagai mitra strategis yang andal. Dengan adanya brand values, LMK membangun kepercayaan profesional dengan para tenant dan investor. Brand values akan menjadi panduan utama agar LMK tetap relevan dan dipercaya dalam menyediakan kepastian operasional bagi setiap bisnis di dalamnya.",
          image: {
            src: `${ASSETS}/profile/lmk-detail-03.jpg`,
            alt: "Brand Values",
          },
        },
        {
          title: "Brand Soul",
          description:
            "Brand Soul adalah inti emosional dan nilai terdalam dari sebuah brand. Ini adalah jiwa yang membedakannya dari sekadar penyedia aset atau layanan industri. Brand soul menjelaskan mengapa brand itu ada, untuk siapa, dan dengan semangat apa brand itu dijalankan. LMK percaya bahwa kekuatan sejati sebuah kawasan industri atau bisnis datang dari jaminan stabilitas, alur utilitas yang lancar, dan ekosistem yang mendukung pertumbuhan setiap tenant secara mandiri.",
          image: {
            src: `${ASSETS}/profile/lmk-detail-02.jpg`,
            alt: "Brand Soul",
          },
        },
      ],
    },
  },
] as const satisfies readonly CompanyProfile[];
