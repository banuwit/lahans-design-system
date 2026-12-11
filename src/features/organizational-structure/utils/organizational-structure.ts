import type { OrgPosition } from "../types/organizational-structure";

export const ORGANIZATIONAL_STRUCTURE_BASE_PATH = "/organizational-structure";

/** Card geometry, shared by the layout and the card markup. */
export const CARD_WIDTH = 240;
export const CARD_HEADER_HEIGHT = 40;
export const CARD_ROW_HEIGHT = 48;
export const CARD_MORE_HEIGHT = 28;
/** List padding (2 × 7px) plus the card border (2 × 1px). */
export const CARD_PADDING = 16;
/** Holders listed on a card; the rest are in the detail sheet. */
export const CARD_MAX_ROWS = 3;
/** The horizontal connector runs this far above a row of cards. */
export const BUS_OFFSET = 28;

const STAFF_GAP = 24;
/** Staff cards start this far right of their manager's centre line. */
const STAFF_OFFSET = 32;
const RANK_GAP = 72;
const SIBLING_GAP = 24;

export function cardHeight(position: OrgPosition) {
  const count = position.holders.length;
  const rows = Math.max(1, Math.min(count, CARD_MAX_ROWS));
  return (
    CARD_HEADER_HEIGHT +
    CARD_PADDING +
    rows * CARD_ROW_HEIGHT +
    (count > CARD_MAX_ROWS ? CARD_MORE_HEIGHT : 0)
  );
}

/** "Andhika Permana +4", or the vacancy label. */
export function holderSummary(position: OrgPosition) {
  const [first, ...rest] = position.holders;
  if (!first) return "Vacant position";
  return rest.length ? `${first.name} +${rest.length}` : first.name;
}

/**
 * A position with its id (`position.id`, or its path in the tree such as
 * "0.2.1" for seed data without ids) and its depth below the root.
 */
export type FlatPosition = {
  id: string;
  parentId?: string;
  depth: number;
  position: OrgPosition;
};

export function flattenPositions(root: OrgPosition): FlatPosition[] {
  const list: FlatPosition[] = [];
  const walk = (
    position: OrgPosition,
    path: string,
    depth: number,
    parentId?: string,
  ) => {
    const id = position.id ?? path;
    list.push({ id, parentId, depth, position });
    position.reports?.forEach((report, index) =>
      walk(report, `${path}.${index}`, depth + 1, id),
    );
  };
  walk(root, "0", 0);
  return list;
}

export function structureStats(root: OrgPosition) {
  const positions = flattenPositions(root).map((item) => item.position);
  const vacant = positions.filter((position) => !position.holders.length);
  const people = new Set(
    positions.flatMap((position) => position.holders.map((h) => h.name)),
  );
  return {
    positions: positions.length,
    filled: positions.length - vacant.length,
    vacant: vacant.length,
    people: people.size,
  };
}

export type PlacedPosition = FlatPosition & {
  x: number;
  y: number;
  height: number;
};

/**
 * Top-down tree layout that keeps the order of the data. Each subtree gets
 * the width of its reports side by side; a manager sits centred over its
 * first and last report. Cards in one row share a top edge; staff positions
 * sit beside the line under their manager, which gets extra room below.
 */
export function layoutPositions(items: FlatPosition[]): PlacedPosition[] {
  const staffOf = (id: string) =>
    items.filter((item) => item.parentId === id && item.position.staff);
  const reportsOf = (id: string) =>
    items.filter((item) => item.parentId === id && !item.position.staff);
  const depthOf = (item: FlatPosition) => item.depth;
  const line = items.filter((item) => !item.position.staff);

  // Row tops: each row is as tall as its tallest card plus any staff band.
  const rowHeights: number[] = [];
  for (const item of line) {
    const staff = staffOf(item.id);
    const band = staff.length
      ? STAFF_GAP * 2 + Math.max(...staff.map((s) => cardHeight(s.position)))
      : 0;
    const depth = depthOf(item);
    rowHeights[depth] = Math.max(
      rowHeights[depth] ?? 0,
      cardHeight(item.position) + band,
    );
  }
  const rowTops = rowHeights.reduce<number[]>(
    (tops, height, depth) => [...tops, tops[depth]! + height + RANK_GAP],
    [0],
  );

  const widths = new Map<string, number>();
  const rowWidth = (list: FlatPosition[]) =>
    list.reduce(
      (sum, item, index) =>
        sum + widths.get(item.id)! + (index ? SIBLING_GAP : 0),
      0,
    );
  const measure = (item: FlatPosition): number => {
    const reports = reportsOf(item.id);
    reports.forEach(measure);
    const staff = staffOf(item.id).length;
    const own = staff
      ? 2 * (STAFF_OFFSET + staff * (CARD_WIDTH + SIBLING_GAP))
      : CARD_WIDTH;
    const width = Math.max(own, rowWidth(reports));
    widths.set(item.id, width);
    return width;
  };

  const placed = new Map<string, PlacedPosition>();
  const place = (item: FlatPosition, left: number) => {
    const reports = reportsOf(item.id);
    let x = left + (widths.get(item.id)! - rowWidth(reports)) / 2;
    const centres = reports.map((report) => {
      place(report, x);
      const centre = x + widths.get(report.id)! / 2;
      x += widths.get(report.id)! + SIBLING_GAP;
      return centre;
    });
    const centre = centres.length
      ? (centres[0]! + centres[centres.length - 1]!) / 2
      : left + widths.get(item.id)! / 2;
    placed.set(item.id, {
      ...item,
      x: centre - CARD_WIDTH / 2,
      y: rowTops[depthOf(item)]!,
      height: cardHeight(item.position),
    });
  };
  const root = line.find((item) => !item.parentId);
  if (root) {
    measure(root);
    place(root, 0);
  }

  for (const item of items) {
    if (!item.position.staff || !item.parentId) continue;
    const manager = placed.get(item.parentId);
    if (!manager) continue;
    const index = staffOf(item.parentId).indexOf(item);
    placed.set(item.id, {
      ...item,
      x:
        manager.x +
        CARD_WIDTH / 2 +
        STAFF_OFFSET +
        index * (CARD_WIDTH + SIBLING_GAP),
      y: manager.y + manager.height + STAFF_GAP,
      height: cardHeight(item.position),
    });
  }
  return items.flatMap((item) => placed.get(item.id) ?? []);
}
