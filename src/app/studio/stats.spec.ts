import { ScheduledClass } from '../core/models';
import { classesOn, instructorLoads, totalMinutes } from './stats';

const ana = { id: 1, name: 'Ana' };
const marko = { id: 2, name: 'Marko' };
const bojan = { id: 3, name: 'Bojan' };
const studioA = { id: 1, name: 'Studio A' };
const loft = { id: 2, name: 'Yoga Loft' };

function cls(id: number, day: ScheduledClass['day'], start: number, duration: number, instructor = ana, room = studioA): ScheduledClass {
  return { id, name: `Class ${id}`, year: 2026, day, start, duration, room, instructor };
}

const week = [
  cls(1, 'MONDAY', 18 * 60, 45, marko),
  cls(2, 'MONDAY', 7 * 60, 60, ana, loft),
  cls(3, 'TUESDAY', 9 * 60, 90, ana, loft),
];

describe('studio statistics', () => {
  it('adds up the minutes of the week', () => {
    expect(totalMinutes(week)).toBe(195);
    expect(totalMinutes([])).toBe(0);
  });

  it('lists one day in time order', () => {
    expect(classesOn(week, 'MONDAY').map((c) => c.id)).toEqual([2, 1]);
    expect(classesOn(week, 'SUNDAY')).toEqual([]);
  });

  it('counts classes and minutes per instructor, busiest first, including idle instructors', () => {
    expect(instructorLoads(week, [ana, marko, bojan]).map((l) => [l.item.name, l.classes, l.minutes])).toEqual([
      ['Ana', 2, 150],
      ['Marko', 1, 45],
      ['Bojan', 0, 0],
    ]);
  });
});
