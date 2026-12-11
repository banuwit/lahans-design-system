import type { OrgPosition } from "../types/organizational-structure";

// Pure, immutable edits of the position tree. Ids are stable (`withIds`), so
// a position keeps its identity when it moves.

/** Gives every position an id; seed data gets its path ("0.2.1"). */
export function withIds(position: OrgPosition, path = "0"): OrgPosition {
  return {
    ...position,
    id: position.id ?? path,
    reports: position.reports?.map((report, index) =>
      withIds(report, `${path}.${index}`),
    ),
  };
}

export function newPositionId() {
  return `p-${crypto.randomUUID()}`;
}

export function findPosition(
  root: OrgPosition,
  id: string,
): OrgPosition | undefined {
  if (root.id === id) return root;
  for (const report of root.reports ?? []) {
    const match = findPosition(report, id);
    if (match) return match;
  }
}

/** True when `id` is `ancestorId` itself or anywhere below it. */
export function isWithin(root: OrgPosition, ancestorId: string, id: string) {
  const ancestor = findPosition(root, ancestorId);
  return Boolean(ancestor && findPosition(ancestor, id));
}

function mapPosition(
  root: OrgPosition,
  id: string,
  change: (position: OrgPosition) => OrgPosition,
): OrgPosition {
  if (root.id === id) return change(root);
  if (!root.reports) return root;
  return {
    ...root,
    reports: root.reports.map((report) => mapPosition(report, id, change)),
  };
}

export function updatePosition(
  root: OrgPosition,
  id: string,
  patch: Partial<Omit<OrgPosition, "id" | "reports">>,
) {
  return mapPosition(root, id, (position) => ({ ...position, ...patch }));
}

/** Adds `position` under `parentId`, before `beforeId` or as the last report. */
export function addPosition(
  root: OrgPosition,
  parentId: string,
  position: OrgPosition,
  beforeId?: string,
) {
  return mapPosition(root, parentId, (parent) => {
    const reports = [...(parent.reports ?? [])];
    const index = beforeId
      ? reports.findIndex((report) => report.id === beforeId)
      : -1;
    reports.splice(index < 0 ? reports.length : index, 0, position);
    return { ...parent, reports };
  });
}

/**
 * Removes a position. Its direct reports are not lost: they take its place
 * under its manager. The root cannot be removed.
 */
export function removePosition(root: OrgPosition, id: string): OrgPosition {
  if (!root.reports) return root;
  return {
    ...root,
    reports: root.reports.flatMap((report) =>
      report.id === id
        ? (report.reports ?? [])
        : [removePosition(report, id)],
    ),
  };
}

function detach(root: OrgPosition, id: string): OrgPosition {
  if (!root.reports) return root;
  return {
    ...root,
    reports: root.reports
      .filter((report) => report.id !== id)
      .map((report) => detach(report, id)),
  };
}

/**
 * Moves a position with everything below it under `parentId` (before
 * `beforeId`, or last). Returns `undefined` for a move that would break the
 * tree: the root, onto itself, or under one of its own reports.
 */
export function movePosition(
  root: OrgPosition,
  id: string,
  parentId: string,
  beforeId?: string,
): OrgPosition | undefined {
  const moving = findPosition(root, id);
  if (!moving || root.id === id || isWithin(root, id, parentId)) return;
  if (!findPosition(root, parentId)) return;
  return addPosition(detach(root, id), parentId, moving, beforeId);
}
