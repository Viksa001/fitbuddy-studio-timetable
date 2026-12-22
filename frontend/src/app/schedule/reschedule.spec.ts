import { ScheduledClass } from '../core/models';
import { applyMove, findClash, isSamePlace, placeOf, snap, startAfterDrag } from './reschedule';

const studioA = { id: 1, name: 'Studio A' };
const yogaLoft = { id: 4, name: 'Yoga Loft' };
const ana = { id: 1, name: 'Ana Petrovska' };
const marko = { id: 2, name: 'Marko Ilievski' };

const cls = (id: number, name: string, start: number, room = studioA, instructor = ana, day: ScheduledClass['day'] = 'MONDAY'): ScheduledClass => ({
  id, name, year: 2026, day, start, duration: 60, room, instructor,
});

// Monday: Pilates 09:00–10:00 in Studio A with Ana, Yoga 11:00–12:00 in the Yoga Loft with Marko.
const pilates = cls(1, 'Pilates', 9 * 60);
const yoga = cls(2, 'Yoga', 11 * 60, yogaLoft, marko);
const timetable = [pilates, yoga];

describe('snap', () => {
  it('rounds to the nearest 15 minutes', () => {
    expect(snap(9 * 60 + 7)).toBe(9 * 60);
    expect(snap(9 * 60 + 8)).toBe(9 * 60 + 15);
    expect(snap(9 * 60 + 22)).toBe(9 * 60 + 15);
  });
});

describe('startAfterDrag', () => {
  // 56 pixels per hour, like the calendar.
  it('turns pixels into minutes and snaps them', () => {
    expect(startAfterDrag(9 * 60, 56, 56)).toBe(10 * 60); // one hour down
    expect(startAfterDrag(9 * 60, -14, 56)).toBe(8 * 60 + 45); // a quarter up
    expect(startAfterDrag(9 * 60, 5, 56)).toBe(9 * 60); // a small wobble stays put
  });
});

describe('findClash', () => {
  it('allows a move to a free slot', () => {
    expect(findClash(timetable, { id: 1, day: 'MONDAY', start: 13 * 60 })).toBeNull();
  });

  it('refuses a move that overlaps another class in the same room', () => {
    const studioYoga = cls(3, 'Stretch', 14 * 60, studioA, marko);
    expect(findClash([pilates, studioYoga], { id: 1, day: 'MONDAY', start: 14 * 60 + 30 })).toBe(
      'Studio A is already booked then: Stretch, Monday 14:00–15:00.',
    );
  });

  it('refuses a move that overlaps another class of the same instructor, even in another room', () => {
    const anaInLoft = cls(3, 'Yin Yoga', 14 * 60, yogaLoft, ana);
    expect(findClash([pilates, anaInLoft], { id: 1, day: 'MONDAY', start: 13 * 60 + 15 })).toBe(
      'Ana Petrovska already teaches Yin Yoga then, Monday 14:00–15:00.',
    );
  });

  it('allows the same time in another room with another instructor', () => {
    expect(findClash(timetable, { id: 1, day: 'MONDAY', start: 11 * 60 })).toBeNull();
  });

  it('allows back-to-back classes in the same room', () => {
    const stretch = cls(3, 'Stretch', 14 * 60, studioA, marko);
    expect(findClash([pilates, stretch], { id: 1, day: 'MONDAY', start: 13 * 60 })).toBeNull(); // 13:00–14:00
    expect(findClash([pilates, stretch], { id: 1, day: 'MONDAY', start: 15 * 60 })).toBeNull(); // 15:00–16:00
  });

  it('only compares classes on the target day', () => {
    const stretch = cls(3, 'Stretch', 14 * 60, studioA, marko, 'TUESDAY');
    expect(findClash([pilates, stretch], { id: 1, day: 'MONDAY', start: 14 * 60 })).toBeNull();
    expect(findClash([pilates, stretch], { id: 1, day: 'TUESDAY', start: 14 * 60 })).toContain('Studio A is already booked');
  });

  it('does not count the class it is moving as a clash with itself', () => {
    expect(findClash(timetable, { id: 1, day: 'MONDAY', start: 9 * 60 + 30 })).toBeNull();
  });

  it('refuses a class that would run past midnight or start before it', () => {
    expect(findClash(timetable, { id: 1, day: 'MONDAY', start: 23 * 60 + 15 })).toBe('A class must start and end on the same day.');
    expect(findClash(timetable, { id: 1, day: 'MONDAY', start: -15 })).toBe('A class must start and end on the same day.');
  });

  it('says so when the class is not on the timetable any more', () => {
    expect(findClash(timetable, { id: 99, day: 'MONDAY', start: 600 })).toBe('This class is no longer on the timetable.');
  });
});

describe('applyMove and rolling back', () => {
  it('moves one class and leaves the others untouched', () => {
    const moved = applyMove(timetable, { id: 1, day: 'WEDNESDAY', start: 8 * 60 });
    expect(moved[0]).toEqual({ ...pilates, day: 'WEDNESDAY', start: 8 * 60 });
    expect(moved[1]).toBe(yoga); // the very same object
    expect(timetable[0]).toBe(pilates); // the original list is not changed
  });

  it('moving back to the remembered place restores the class exactly', () => {
    const before = placeOf(pilates);
    const moved = applyMove(timetable, { id: 1, day: 'FRIDAY', start: 17 * 60 });
    expect(applyMove(moved, before)).toEqual(timetable);
  });

  it('rolling back one class keeps another class that was moved meanwhile', () => {
    const pilatesBefore = placeOf(pilates);
    let now = applyMove(timetable, { id: 1, day: 'FRIDAY', start: 17 * 60 }); // move Pilates
    now = applyMove(now, { id: 2, day: 'SUNDAY', start: 10 * 60 }); // then move Yoga
    now = applyMove(now, pilatesBefore); // Pilates's save failed: only Pilates goes back
    expect(now[0]).toEqual(pilates);
    expect(now[1]).toEqual({ ...yoga, day: 'SUNDAY', start: 10 * 60 });
  });

  it('knows when a move would leave the class where it is', () => {
    expect(isSamePlace(pilates, placeOf(pilates))).toBe(true);
    expect(isSamePlace(pilates, { id: 1, day: 'MONDAY', start: 9 * 60 + 15 })).toBe(false);
  });
});
