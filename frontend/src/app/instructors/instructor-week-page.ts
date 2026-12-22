import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatHours } from '../core/time';
import { ClassList } from '../shared/class-list';
import { WeekCalendar } from '../schedule/week-calendar';
import { classesOf, totalMinutes } from '../studio/stats';
import { StudioStore } from '../studio/studio-store';

// /instructors/:id — one instructor's week: their classes on the calendar and as a list, and
// their weekly hours. Reached from the instructor names on the overview and in the class details.
@Component({
  selector: 'app-instructor-week-page',
  imports: [WeekCalendar, ClassList, RouterLink],
  templateUrl: './instructor-week-page.html',
})
export class InstructorWeekPage {
  // The :id route parameter, as an input (withComponentInputBinding, Lecture 09). URLs are text,
  // so numberAttribute turns "2" into 2; "abc" becomes NaN and simply matches no instructor.
  readonly id = input.required({ transform: numberAttribute });

  protected readonly store = inject(StudioStore);

  protected readonly instructor = computed(() => this.store.instructorList().find((i) => i.id === this.id()));
  protected readonly classes = computed(() => classesOf(this.store.classes(), this.id()));
  protected readonly hours = computed(() => formatHours(totalMinutes(this.classes())));
}
