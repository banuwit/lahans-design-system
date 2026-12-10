// Struktur organisasi per perusahaan grup (Human Capital → Organizational
// Structure). Di aplikasi acuan data ini datang dari HRIS; ganti dengan data
// API saat endpoint tersedia. `slug` sama dengan slug Company Profile.
import type {
  OrgPosition,
  OrgStructure,
  PositionHolder,
} from "@/features/organizational-structure/types/organizational-structure";

const ASSETS = "/assets/organizational-structure";

/** Holder with a photo from the assets folder, named by employee number. */
function person(name: string, photoId?: string, note?: string): PositionHolder {
  return {
    name,
    photo: photoId ? `${ASSETS}/${photoId}.png` : undefined,
    note,
  };
}

function vacant(title: string, level?: string): OrgPosition {
  return { title, level, holders: [] };
}

const director = person("Dax Khashyogie", "20140001");
const heri = person("Heri Irawan", "20250064");
const asri = person("Asri Dwi Andini", "20240758");
const febrinita = person("Febrinita Putri Sumiharto", "20210291");
const ade = person("Ade Supian", "20240782");
const fajar = person("Fajar Nugraha", "20220361");

export const organizationalStructures = [
  {
    slug: "lahan-makmur-investaloka",
    root: {
      title: "DIREKTUR",
      level: "GM",
      holders: [director],
      reports: [
        {
          title: "HUMAN CAPITAL MANAGER",
          level: "Manager",
          holders: [heri],
          reports: [
            vacant("OD SPV", "SPV"),
            { title: "COMBEN SPV", level: "SPV", holders: [asri] },
            { title: "TA SPV", level: "SPV", holders: [febrinita] },
          ],
        },
        {
          title: "IT Manager",
          level: "Manager",
          holders: [person("Deniel", "20260109")],
          reports: [{ title: "IT Spv", level: "SPV", holders: [ade] }],
        },
        {
          title: "FINANCE ACCOUNTING MANAGER",
          level: "Manager",
          holders: [person("Merry Chiana")],
        },
      ],
    },
  },
  {
    slug: "lahan-mekar-niaga",
    root: {
      title: "Direktur",
      level: "GM",
      holders: [director],
      reports: [
        {
          title: "Sekretaris Direksi",
          level: "SPV",
          staff: true,
          holders: [person("Alpan Ramadan", "20210275")],
        },
        {
          title: "BRAND MARKETING MANAGER",
          level: "GM",
          holders: [person("Antonius Anggi Maharsi", "20260081")],
          reports: [
            {
              title: "TRADE MARKETING MANAGER",
              level: "Manager",
              holders: [],
              reports: [
                {
                  title: "ASPS",
                  level: "SPV",
                  holders: [person("Dani Mainaky", "20250147")],
                },
              ],
            },
            {
              title: "GROUP BRAND MANAGER",
              level: "Manager",
              holders: [person("Meddy Oktora Rachman", "20260114")],
              reports: [vacant("MARCOM SPV", "SPV")],
            },
            {
              title: "PRODUCT MANAGER",
              level: "Jr. Manager",
              holders: [],
              reports: [vacant("PRODUCT DEVELOPMENT SPV", "SPV")],
            },
          ],
        },
        {
          title: "NSM",
          level: "GM",
          holders: [director],
          reports: [
            {
              title: "RSM TIMUR",
              level: "Sr. Manager",
              holders: [person("Ahmad Oka Sugio", "20250174")],
              reports: [
                {
                  title: "ASM JATIM",
                  level: "Jr. Manager",
                  holders: [person("Adi Harmono", "20250041")],
                  reports: [
                    {
                      title: "ASS",
                      level: "SPV",
                      holders: [
                        person("Andhika Permana", "20250065", "Banyuwangi"),
                        person("Gatot Sudarto", "20230599", "Jombang"),
                        person("Ratno Harieswantono", "20240690", "Jember"),
                        person("Mohammad Rifai", "20250082", "Probolinggo"),
                        person("Yuni Lestari", "20260076", "Sidoarjo"),
                      ],
                    },
                  ],
                },
                {
                  title: "ASM JATENG",
                  level: "Jr. Manager",
                  holders: [person("Uut Kurniawan", "20260068")],
                  reports: [
                    {
                      title: "ASS",
                      level: "SPV",
                      holders: [
                        person("Agustina", "20250187", "Semarang"),
                        person("R Budi Satiya Nugroho", "20240730", "Wangon"),
                        person("Dani Mustiawan", undefined, "Wonosobo"),
                      ],
                    },
                  ],
                },
              ],
            },
            {
              title: "RSM BARAT",
              level: "Sr. Manager",
              holders: [person("Sulin Rohdiansah", "20260032")],
              reports: [
                {
                  title: "ASM JABAR",
                  level: "Jr. Manager",
                  holders: [
                    person("Benny Herdiana", "20220382", "Jabar 1"),
                    person("Aris Johar", "20220348", "Jabar 2"),
                    person("Andreas Premadya", "20260058", "Jabar 3"),
                  ],
                  reports: [
                    {
                      title: "HORECA SPV",
                      level: "SPV",
                      holders: [person("Usdek Riyanto", "20240669")],
                    },
                    {
                      title: "KEY ACCOUNT SPV",
                      level: "SPV",
                      holders: [
                        person("Catur Atot Ristadin", "20220376", "Bandung"),
                        person("Siti Komariah Nurizky", "20240678", "Bandung"),
                      ],
                    },
                    {
                      title: "ASS",
                      level: "SPV",
                      holders: [
                        person("Endy Afriana Nugraha", "20220403", "Bandung"),
                        person("Arifin Sufjan", "20240708", "Bandung"),
                        person("Endang Kusbini", "20250170", "Purwakarta"),
                        person("Anwar Sidik", "20180254", "Subang"),
                        person("Jeni Lesmana", "20250117", "Garut"),
                        person("Oman Sumantri", "20250056", "Sukabumi"),
                        person("Deni Herdian", "20240763", "Bogor"),
                      ],
                    },
                  ],
                },
              ],
            },
            vacant("SALES & PARTNERSHIP MANAGER", "Manager"),
            {
              title: "SALES ADMIN SUPERVISOR",
              level: "SPV",
              holders: [person("Fuji Febiyana", "20250092")],
            },
          ],
        },
        {
          title: "OPERATIONAL MANAGER",
          level: "Sr. Manager",
          holders: [fajar],
          reports: [
            vacant("PROCUREMENT SPV", "SPV"),
            vacant("LOGISTIK SPV", "SPV"),
            {
              title: "FLEET SPV",
              level: "SPV",
              holders: [person("Rafik Wahyudi", "20220371")],
            },
            {
              title: "WAREHOUSE SPV",
              level: "SPV",
              holders: [person("Iwan Setiawan", "20140197", "Bandung")],
            },
          ],
        },
        {
          title: "HCGA MANAGER",
          level: "Sr. Manager",
          holders: [heri],
          reports: [
            { title: "TA SPV", level: "SPV", holders: [febrinita] },
            { title: "COMBEN SPV", level: "SPV", holders: [asri] },
            { title: "IT SPV", level: "SPV", holders: [ade] },
            vacant("LEGAL & GA SPV", "SPV"),
          ],
        },
        {
          title: "FINANCE MANAGER",
          level: "Manager",
          holders: [],
          reports: [
            {
              title: "FINANCE COORDINATOR",
              level: "Coordinator / Chief",
              holders: [person("Elmalia Hesti Pratiwi", "20220330")],
            },
          ],
        },
        {
          title: "ACCOUNTING & TAX MANAGER",
          level: "Manager",
          holders: [],
          reports: [
            {
              title: "CHIEF ACCOUNTING",
              level: "Coordinator / Chief",
              holders: [],
              reports: [
                {
                  title: "ACCOUNTING SPV",
                  level: "SPV",
                  holders: [person("Sinta Novia", "20220344")],
                },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    slug: "tintin",
    root: {
      title: "DIREKTUR",
      holders: [director],
      reports: [
        {
          title: "FACTORY MANAGER",
          holders: [fajar],
          reports: [
            {
              title: "PRODUCTION MANAGER",
              holders: [],
              reports: [
                {
                  title: "WAREHOUSE SPV",
                  level: "SPV",
                  holders: [person("Imam Mar I Arbain", "20220329")],
                },
                vacant("PRODUCTION SPV"),
                vacant("ENGINEERING SPV"),
              ],
            },
            {
              title: "PROCESS & TECHNOLOGY MANAGER",
              holders: [],
              reports: [
                vacant("QA SPV"),
                vacant("QC SPV"),
                {
                  title: "R&D SPV",
                  level: "SPV",
                  holders: [person("Hisaqia Amieni", "20210289")],
                },
              ],
            },
            {
              title: "OPERATIONAL MANAGER",
              holders: [person("Mellisa Tara Nursalim", "20170001")],
              reports: [vacant("HR SPV"), vacant("FINANCE & ACCOUNTING SPV")],
            },
          ],
        },
      ],
    },
  },
  {
    slug: "lahan-mandiri-kelola",
    root: {
      title: "DIREKTUR",
      holders: [director],
      reports: [
        vacant("LEASING MANAGER"),
        vacant("FAT MANAGER"),
        vacant("OPERATION SPV"),
        vacant("ENGINEERING & UTILITIES SPV"),
        vacant("HSE SPV"),
      ],
    },
  },
] satisfies OrgStructure[];
