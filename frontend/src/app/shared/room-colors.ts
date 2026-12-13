// Every room gets its own colour on the timetable, chosen by its id so it never changes when
// rooms are added. "line" is strong (borders, bars); "tint" is a light background for dark text.
export interface RoomColor {
  readonly line: string;
  readonly tint: string;
}

const PALETTE: readonly RoomColor[] = [
  { line: '#c2410c', tint: '#ffedd5' },
  { line: '#1d4ed8', tint: '#dbeafe' },
  { line: '#047857', tint: '#d1fae5' },
  { line: '#7c3aed', tint: '#ede9fe' },
  { line: '#b45309', tint: '#fef3c7' },
  { line: '#be185d', tint: '#fce7f3' },
  { line: '#0e7490', tint: '#cffafe' },
  { line: '#4d7c0f', tint: '#ecfccb' },
];

export function roomColor(roomId: number): RoomColor {
  return PALETTE[Math.abs(roomId) % PALETTE.length]!;
}
