import { Pipe, PipeTransform } from '@angular/core';
import { ScheduledClass } from '../core/models';
import { DayOfWeek, dayLabel, dayShort, formatTime } from '../core/time';

// Formatting for templates (Lecture 08, pipes). The pipes contain no logic of their own:
// they call the tested functions in core/time.ts. Pure pipes only re-run when the value changes.

/** {{ cls | timeRange }} → "18:00–18:45" */
@Pipe({ name: 'timeRange' })
export class TimeRangePipe implements PipeTransform {
  transform(cls: Pick<ScheduledClass, 'start' | 'duration'>): string {
    return `${formatTime(cls.start)}–${formatTime(cls.start + cls.duration)}`;
  }
}

/** {{ 'MONDAY' | dayName }} → "Monday", {{ 'MONDAY' | dayName: 'short' }} → "Mon" */
@Pipe({ name: 'dayName' })
export class DayNamePipe implements PipeTransform {
  transform(day: DayOfWeek, form: 'long' | 'short' = 'long'): string {
    return form === 'short' ? dayShort(day) : dayLabel(day);
  }
}
