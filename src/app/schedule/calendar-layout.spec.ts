import { layoutDay, overlaps, Slot, visibleRange } from './calendar-layout';

const slot = (id: number, from: string, minutes: number): Slot => {
  const [h, m] = from.split(':').map(Number);
  return { id, start: h! * 60 + m!, duration: minutes };
};

/** [id, column, columns] for each class, in id order — easy to read in an expect. */
const shape = (items: Slot[]) =>
  layoutDay(items)
    .map((p) => [p.item.id, p.column, p.columns])
    .sort((a, b) => a[0]! - b[0]!);

describe('overlaps', () => {
  it('is true when two classes share some time', () => {
    expect(overlaps(slot(1, '18:00', 60), slot(2, '18:30', 30))).toBe(true);
    expect(overlaps(slot(1, '18:00', 60), slot(2, '17:00', 90))).toBe(true);
  });

  it('is false for back-to-back classes', () => {
    expect(overlaps(slot(1, '18:00', 60), slot(2, '19:00', 60))).toBe(false);
  });
});

describe('layoutDay', () => {
  it('gives classes that do not overlap the full width', () => {
    expect(shape([slot(1, '07:00', 60), slot(2, '09:00', 60), slot(3, '10:00', 30)])).toEqual([
      [1, 0, 1],
      [2, 0, 1],
      [3, 0, 1],
    ]);
  });

  it('puts two overlapping classes side by side, half width each', () => {
    // Monday in the demo data: HIIT 18:00–18:45 and Spin Express 18:30–19:00.
    expect(shape([slot(1, '18:00', 45), slot(2, '18:30', 30)])).toEqual([
      [1, 0, 2],
      [2, 1, 2],
    ]);
  });

  it('reuses a column once its class has ended', () => {
    // 1: 18:00–19:00, 2: 18:30–19:30, 3: 19:00–20:00. 3 starts when 1 ends, so it takes column 0.
    expect(shape([slot(1, '18:00', 60), slot(2, '18:30', 60), slot(3, '19:00', 60)])).toEqual([
      [1, 0, 2],
      [2, 1, 2],
      [3, 0, 2],
    ]);
  });

  it('uses three columns for three classes at the same time, longest first', () => {
    expect(shape([slot(1, '19:00', 45), slot(2, '19:00', 60), slot(3, '19:00', 30)])).toEqual([
      [1, 1, 3],
      [2, 0, 3],
      [3, 2, 3],
    ]);
  });

  it('lays out separate groups independently', () => {
    // A busy evening does not make the quiet morning class narrow.
    expect(shape([slot(1, '07:00', 60), slot(2, '18:00', 60), slot(3, '18:15', 30)])).toEqual([
      [1, 0, 1],
      [2, 0, 2],
      [3, 1, 2],
    ]);
  });

  it('handles an empty day and does not change the input', () => {
    expect(layoutDay([])).toEqual([]);
    const input = [slot(2, '10:00', 30), slot(1, '09:00', 30)];
    layoutDay(input);
    expect(input.map((s) => s.id)).toEqual([2, 1]);
  });
});

describe('visibleRange', () => {
  it('shows 06:00–22:00 by default', () => {
    expect(visibleRange([])).toEqual({ from: 360, to: 1320 });
  });

  it('widens to whole hours for early or late classes', () => {
    expect(visibleRange([slot(1, '05:30', 30), slot(2, '22:15', 60)])).toEqual({ from: 300, to: 1440 });
  });
});
