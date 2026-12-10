export type CompanyFact = {
  label: string;
  value: string;
};

/** Group entity shown in the "Ekosistem Bisnis" milestone. */
export type EcosystemEntity = {
  code: string;
  name: string;
  role: string;
};

/**
 * One timeline entry. Text fields accept the `**bold**` marker rendered by
 * `RichText`. Content renders in the order: paragraphs, bullets, entities.
 */
export type CompanyMilestone = {
  id: string;
  /** Year, year range, or a label such as "Hari Ini". */
  period: string;
  title: string;
  paragraphs?: readonly string[];
  bullets?: readonly string[];
  entities?: readonly EcosystemEntity[];
};

export type CompanyHistory = {
  eyebrow: string;
  headline: string;
  summary: string;
  facts: readonly CompanyFact[];
  image: { src: string; alt: string; caption: string };
  timelineTitle: string;
  milestones: readonly CompanyMilestone[];
};
