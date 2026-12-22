// The border between the server and the app (Lecture 10: "server shape, client shape").
// HttpClient's get<T> only *claims* a type; nothing checks the JSON at run time. So the raw
// answer comes in as `unknown`, these functions check the parts the app relies on, and turn
// them into the client model. Components never see a DTO.
import { BusyRoom, Instructor, Room, ScheduledClass } from './models';
import { DAYS, formatTime, isDayOfWeek, toMinutes } from './time';

// ---- What the Spring Boot API sends ----

export interface RoomDto {
  roomId: number;
  name: string;
  totalMinutes?: number;
}

export interface InstructorDto {
  instructorId: number;
  name: string;
}

export interface FitnessClassDto {
  fitnessClassId: number;
  name: string;
  year?: number;
  dayOfWeek: string | null;
  startTime: string | null;
  durationMinutes: number;
  deleted?: boolean;
  room: RoomDto | null;
  instructor: InstructorDto | null;
}

/**
 * POST /classes/{id}/schedule: the class's whole slot. The API sets all five fields at once,
 * so a move sends the new day and time together with the duration, room and instructor it keeps.
 */
export interface ScheduleRequestDto {
  dayOfWeek: string;
  startTime: string;
  durationMinutes: number;
  room: { roomId: number };
  instructor: { instructorId: number };
}

/** GET /rooms, /instructors and /schedule answer with a Spring Data page; the items are in content. */
interface PageDto {
  content: unknown[];
}

// ---- Type guards (Lecture 05/10: check before you trust) ----

function isObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null;
}

function isPageDto(value: unknown): value is PageDto {
  return isObject(value) && Array.isArray((value as PageDto).content);
}

function isRoomDto(value: unknown): value is RoomDto {
  const dto = value as RoomDto;
  return isObject(value) && typeof dto.roomId === 'number' && typeof dto.name === 'string';
}

function isInstructorDto(value: unknown): value is InstructorDto {
  const dto = value as InstructorDto;
  return isObject(value) && typeof dto.instructorId === 'number' && typeof dto.name === 'string';
}

function isFitnessClassDto(value: unknown): value is FitnessClassDto {
  const dto = value as FitnessClassDto;
  return isObject(value) && typeof dto.fitnessClassId === 'number' && typeof dto.name === 'string';
}

function unexpected(what: string): Error {
  return new Error(`The server sent ${what} in an unexpected shape.`);
}

function itemsOf(page: unknown, what: string): unknown[] {
  if (!isPageDto(page)) throw unexpected(what);
  return page.content;
}

// ---- Server → client ----

export function toRoom(dto: unknown): Room {
  if (!isRoomDto(dto)) throw unexpected('a room');
  return { id: dto.roomId, name: dto.name };
}

export function toInstructor(dto: unknown): Instructor {
  if (!isInstructorDto(dto)) throw unexpected('an instructor');
  return { id: dto.instructorId, name: dto.name };
}

/** A class with a complete slot becomes a ScheduledClass; a class without one gives null. */
export function toScheduledClass(dto: unknown): ScheduledClass | null {
  if (!isFitnessClassDto(dto)) throw unexpected('a class');
  const start = dto.startTime === null ? NaN : toMinutes(dto.startTime);
  if (dto.deleted || !isDayOfWeek(dto.dayOfWeek) || Number.isNaN(start) || dto.room === null || dto.instructor === null) {
    return null;
  }
  return {
    id: dto.fitnessClassId,
    name: dto.name,
    year: dto.year ?? 0,
    day: dto.dayOfWeek,
    start,
    duration: dto.durationMinutes,
    room: toRoom(dto.room),
    instructor: toInstructor(dto.instructor),
  };
}

/** Sorted by name, for lists and filters. A copy is sorted: ES2022 has no toSorted. */
export function parseRooms(page: unknown): Room[] {
  return itemsOf(page, 'the rooms').map(toRoom).sort((a, b) => a.name.localeCompare(b.name));
}

export function parseInstructors(page: unknown): Instructor[] {
  return itemsOf(page, 'the instructors').map(toInstructor).sort((a, b) => a.name.localeCompare(b.name));
}

/** The weekly timetable, in time order: Monday morning first. */
export function parseSchedule(page: unknown): ScheduledClass[] {
  return itemsOf(page, 'the schedule')
    .map(toScheduledClass)
    .filter((c): c is ScheduledClass => c !== null)
    .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.start - b.start);
}

/** GET /reports/busiest-rooms answers with a plain list of rooms that have totalMinutes. */
export function parseBusiestRooms(list: unknown): BusyRoom[] {
  if (!Array.isArray(list)) throw unexpected('the busiest-rooms report');
  return list.map((dto: unknown) => {
    const room = toRoom(dto);
    return { ...room, minutes: (dto as RoomDto).totalMinutes ?? 0 };
  });
}

// ---- Client → server (Lecture 11: mapping in both directions) ----

/** A class's slot in the shape POST /classes/{id}/schedule expects: 540 → '09:00:00'. */
export function toScheduleRequestDto(cls: ScheduledClass): ScheduleRequestDto {
  return {
    dayOfWeek: cls.day,
    startTime: `${formatTime(cls.start)}:00`,
    durationMinutes: cls.duration,
    room: { roomId: cls.room.id },
    instructor: { instructorId: cls.instructor.id },
  };
}
