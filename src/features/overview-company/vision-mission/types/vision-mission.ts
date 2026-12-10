/** Company entry on the Vision & Mission list. */
export type VisionMissionCompany = {
  /** URL segment of the detail page. */
  slug: string;
  name: string;
  logo: string;
};

export type CoreValue = {
  /** One letter of the values acronym. */
  letter: string;
  title: string;
  quote: string;
  description: string;
  /** Identity color of the value, shared with its character. */
  color: string;
  icon: string;
  gesture: string;
};

/** Icon keys mapped to lucide icons in the character dialog. */
export type StrengthIcon =
  "star" | "target" | "handshake" | "bolt" | "bulb" | "zigzag" | "fist";

export type CharacterStrength = {
  icon: StrengthIcon;
  title: string;
  description: string;
};

/** Mascot that personifies one core value. */
export type ValueCharacter = {
  id: string;
  name: string;
  role: string;
  /** Title of the core value this character stands for. */
  value: string;
  color: string;
  image: string;
  quote: string;
  age: string;
  mbti: string;
  definitionTitle: string;
  definition: readonly string[];
  strengths: readonly CharacterStrength[];
  footerQuote: string;
  funFact: string;
};

export type CompanyValues = {
  kicker: string;
  /** The values acronym, e.g. "TEKAD". */
  wordmark: string;
  introLabel: string;
  /** Accepts the `**bold**` marker rendered by `RichText`. */
  intro: string;
  values: readonly CoreValue[];
  characters: readonly ValueCharacter[];
};
