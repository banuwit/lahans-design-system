/** Someone holding a position. */
export type PositionHolder = {
  name: string;
  /** Profile photo URL; initials when empty. */
  photo?: string;
  /** Short placement note, usually the area covered (e.g. "Bandung"). */
  note?: string;
};

/**
 * One box of the chart. A position can be held by several people (e.g. area
 * sales supervisors per city) and is vacant when `holders` is empty.
 */
export type OrgPosition = {
  title: string;
  /** Job grade, e.g. "Manager" or "SPV". */
  level?: string;
  holders: PositionHolder[];
  /** Staff role (e.g. a secretary): drawn beside its manager, not below. */
  staff?: boolean;
  reports?: OrgPosition[];
};

/** Structure of one group company; `slug` matches its company profile. */
export type OrgStructure = {
  slug: string;
  root: OrgPosition;
};
