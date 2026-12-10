export type ProfileImage = {
  src: string;
  alt: string;
};

/** One element of the logo and what it stands for. */
export type LogoAttribute = {
  title: string;
  description: string;
  image: ProfileImage;
};

export type MissionPillar = {
  tagline: string;
  title: string;
  description: string;
};

/** Brand tone of a company; picks the soft color of its philosophy card. */
export type CompanyAccent = "sky" | "red" | "green" | "stone";

/**
 * Profile of one group company. Text fields accept the `**bold**` and
 * `_italic_` markers rendered by `RichText`. Vision and mission are optional:
 * not every company publishes them.
 */
export type CompanyProfile = {
  /** URL segment of the detail page. */
  slug: string;
  /** Short name shown on the list card. */
  name: string;
  legalName: string;
  /** Square logo mark for the list card. */
  logo: string;
  /** Wide logo banner for the detail hero. */
  cover: ProfileImage;
  role: string;
  tagline: string;
  accent: CompanyAccent;
  philosophy: {
    paragraphs: readonly string[];
    attributes: readonly LogoAttribute[];
  };
  vision?: {
    statement: string;
    quote: string;
    body: string;
  };
  mission?: {
    title: string;
    subtitle: string;
    pillars: readonly MissionPillar[];
  };
};
