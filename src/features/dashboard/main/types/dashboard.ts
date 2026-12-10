/** Whether a change is good news, bad news, or neither for the reader. */
export type DeltaSentiment = "good" | "bad" | "neutral";

export type DeltaDirection = "up" | "down" | "flat";

export type Delta = {
  value: string;
  direction: DeltaDirection;
  sentiment: DeltaSentiment;
};

export type StatusTone = "danger" | "warning" | "info" | "neutral";

export type KpiItem = {
  label: string;
  value: string;
  /** Sidebar section the number comes from, e.g. "Operational". */
  section: string;
  /** Module page that holds the detail behind the number. */
  href: string;
  delta?: Delta;
  /** Short comparison text shown after the delta, e.g. "vs November". */
  context?: string;
};

export type AttendanceToday = {
  present: number;
  late: number;
  onLeave: number;
  absent: number;
};

export type ActionItem = {
  id: string;
  tone: StatusTone;
  title: string;
  detail: string;
  module: string;
  href: string;
};

export type AgendaItem = {
  id: string;
  /** ISO date. */
  date: string;
  title: string;
  detail: string;
  module: string;
  href: string;
  /** Completion percentage, for agenda items that track progress. */
  progress?: number;
};

export type RankedValue = {
  label: string;
  value: number;
};
