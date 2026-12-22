import { parseBusiestRooms, parseInstructors, parseRooms, parseSchedule, toScheduleRequestDto, toScheduledClass } from './studio-dto';

// What the Spring Boot API really sends (copied from a curl answer, shortened).
const classDto = (overrides: object = {}) => ({
  fitnessClassId: 2,
  name: 'HIIT',
  dayOfWeek: 'MONDAY',
  startTime: '18:00:00',
  durationMinutes: 45,
  year: 2026,
  deleted: false,
  room: { roomId: 1, name: 'Studio A', totalMinutes: 0 },
  instructor: { instructorId: 2, name: 'Marko Ilievski' },
  ...overrides,
});

describe('server shape → client shape', () => {
  it('turns a scheduled class into the client model, with the time in minutes', () => {
    expect(toScheduledClass(classDto())).toEqual({
      id: 2,
      name: 'HIIT',
      year: 2026,
      day: 'MONDAY',
      start: 1080,
      duration: 45,
      room: { id: 1, name: 'Studio A' },
      instructor: { id: 2, name: 'Marko Ilievski' },
    });
  });

  it('leaves out classes that are not on the timetable', () => {
    expect(toScheduledClass(classDto({ dayOfWeek: null, startTime: null, room: null }))).toBeNull();
    expect(toScheduledClass(classDto({ deleted: true }))).toBeNull();
  });

  it('reads the items of a Spring Data page and sorts the timetable by day, then time', () => {
    const page = {
      content: [
        classDto({ fitnessClassId: 1, dayOfWeek: 'TUESDAY', startTime: '09:00:00' }),
        classDto({ fitnessClassId: 2, dayOfWeek: 'MONDAY', startTime: '18:00:00' }),
        classDto({ fitnessClassId: 3, dayOfWeek: 'MONDAY', startTime: '07:00:00' }),
      ],
      totalElements: 3,
    };
    expect(parseSchedule(page).map((c) => c.id)).toEqual([3, 2, 1]);
  });

  it('sorts rooms and instructors by name', () => {
    expect(parseRooms({ content: [{ roomId: 2, name: 'Yoga Loft' }, { roomId: 1, name: 'Spin Room' }] }))
      .toEqual([{ id: 1, name: 'Spin Room' }, { id: 2, name: 'Yoga Loft' }]);
    expect(parseInstructors({ content: [{ instructorId: 1, name: 'Marko' }, { instructorId: 2, name: 'Ana' }] }).map((i) => i.name))
      .toEqual(['Ana', 'Marko']);
  });

  it('keeps the minutes of the busiest-rooms report', () => {
    expect(parseBusiestRooms([{ roomId: 1, name: 'Studio A', totalMinutes: 240 }]))
      .toEqual([{ id: 1, name: 'Studio A', minutes: 240 }]);
  });

  it('rejects data in the wrong shape with a clear message', () => {
    expect(() => parseRooms([])).toThrow('The server sent the rooms in an unexpected shape.');
    expect(() => parseRooms({ content: [{ id: 1 }] })).toThrow('The server sent a room in an unexpected shape.');
    expect(() => parseBusiestRooms({})).toThrow('unexpected shape');
  });
});

describe('client shape → server shape', () => {
  it('sends a moved class as the slot the API expects', () => {
    const moved = { ...toScheduledClass(classDto())!, day: 'WEDNESDAY' as const, start: 9 * 60 + 15 };
    expect(toScheduleRequestDto(moved)).toEqual({
      dayOfWeek: 'WEDNESDAY',
      startTime: '09:15:00',
      durationMinutes: 45,
      room: { roomId: 1 },
      instructor: { instructorId: 2 },
    });
  });
});
