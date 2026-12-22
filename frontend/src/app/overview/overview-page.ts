import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { dayOf, formatHours } from '../core/time';
import { ClassList } from '../shared/class-list';
import { StatCard } from '../shared/stat-card';
import { DayNamePipe } from '../shared/time-pipes';
import { classesOn, instructorLoads, totalMinutes } from '../studio/stats';
import { StudioStore } from '../studio/studio-store';
import { BusiestRooms } from './busiest-rooms';

// / — the studio at a glance: totals, the busiest rooms, today's classes and each instructor's week.
// Everything here is derived (computed) from the shared store; the page itself holds no data.
@Component({
  selector: 'app-overview-page',
  imports: [StatCard, BusiestRooms, ClassList, DayNamePipe, RouterLink],
  templateUrl: './overview-page.html',
  styleUrl: './overview-page.css',
})
export class OverviewPage {
  protected readonly store = inject(StudioStore);

  // Read once when the page opens (templates should not call new Date() themselves).
  protected readonly today = dayOf(new Date());

  protected readonly todaysClasses = computed(() => classesOn(this.store.classes(), this.today));
  protected readonly weeklyHours = computed(() => formatHours(totalMinutes(this.store.classes())));
  protected readonly loads = computed(() => instructorLoads(this.store.classes(), this.store.instructorList()));

  protected formatHours(minutes: number): string {
    return formatHours(minutes);
  }
}
