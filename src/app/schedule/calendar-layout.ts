// The weekly calendar's geometry, as plain functions (the professor asked for the overlap layout
// to be plain TypeScript with unit tests). No Angular here: the component only draws the result.

/** What the layout needs to know about a class: when it starts and how long it is (in minutes). */
export interface Slot {
  readonly id: number;
  readonly start: number;
  readonly duration: number;
}

/** A class with its place in the day: column `column` (0-based) of `columns` side-by-side columns. */
export interface Placed<T extends Slot> {
  readonly item: T;
  readonly column: number;
  readonly columns: number;
}

const end = (slot: Slot) => slot.start + slot.duration;

/** Two classes overlap if each starts before the other ends. Back-to-back (18:00–19:00, 19:00–20:00) is not an overlap. */
export function overlaps(a: Slot, b: Slot): boolean {
  return a.start < end(b) && b.start < end(a);
}

/**
 * Places one day's classes so that overlapping classes sit side by side.
 *
 * 1. Sort by start time (longer first on a tie, then by id, so the result is always the same).
 * 2. Walk through them, building "groups": classes connected by overlaps. A group ends when the
 *    next class starts after everything in the group has ended.
 * 3. Inside a group, each class takes the first column that is free again (whose last class has
 *    ended), or opens a new column.
 * 4. Every class in a group gets the group's number of columns, so they all have the same width.
 */
export function layoutDay<T extends Slot>(items: readonly T[]): Placed<T>[] {
  const sorted = [...items].sort((a, b) => a.start - b.start || b.duration - a.duration || a.id - b.id);
  const placed: Placed<T>[] = [];

  let group: { item: T; column: number }[] = [];
  let columnEnds: number[] = []; // when the last class in each column of the current group ends
  let groupEnd = -Infinity;

  const closeGroup = () => {
    for (const { item, column } of group) placed.push({ item, column, columns: columnEnds.length });
    group = [];
    columnEnds = [];
  };

  for (const item of sorted) {
    if (item.start >= groupEnd) closeGroup(); // nothing in the group is still running
    let column = columnEnds.findIndex((columnEnd) => columnEnd <= item.start);
    if (column === -1) column = columnEnds.length;
    columnEnds[column] = end(item);
    group.push({ item, column });
    groupEnd = group.length === 1 ? end(item) : Math.max(groupEnd, end(item));
  }
  closeGroup();
  return placed;
}

/** The hours the calendar shows: 06:00–22:00, widened to whole hours if a class falls outside. */
export function visibleRange(items: readonly Slot[]): { from: number; to: number } {
  const from = Math.min(6 * 60, ...items.map((s) => Math.floor(s.start / 60) * 60));
  const to = Math.max(22 * 60, ...items.map((s) => Math.ceil(end(s) / 60) * 60));
  return { from, to: Math.min(to, 24 * 60) };
}
