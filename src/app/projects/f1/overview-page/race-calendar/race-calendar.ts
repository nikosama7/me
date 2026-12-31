import { Component, computed, input, signal } from '@angular/core';
import { F1Race } from '../../models/f1-api.models';
import { TranslatePipe } from '../../i18n/translate.pipe';
import { RaceCardComponent } from '../../shared/race-card/race-card';
import { isRaceCompleted, isRaceUpcoming } from '../../shared/f1-format';

type RaceFilter = 'all' | 'upcoming' | 'completed';

@Component({
  selector: 'app-race-calendar',
  imports: [RaceCardComponent, TranslatePipe],
  templateUrl: './race-calendar.html',
  styleUrl: './race-calendar.scss',
})
export class RaceCalendarComponent {
  readonly races = input<F1Race[]>([]);
  readonly season = input.required<number>();
  readonly searchTerm = signal('');
  readonly activeFilter = signal<RaceFilter>('all');
  readonly showAll = signal(false);

  readonly visibleRaces = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    return this.races().filter((race) => {
      const matchesFilter =
        this.activeFilter() === 'all' ||
        (this.activeFilter() === 'upcoming' && isRaceUpcoming(race)) ||
        (this.activeFilter() === 'completed' && isRaceCompleted(race));
      const matchesSearch =
        !query ||
        `${race.raceName} ${race.circuit.circuitName} ${race.circuit.city} ${race.circuit.country}`
          .toLowerCase()
          .includes(query);
      return matchesFilter && matchesSearch;
    });
  });
  readonly displayedRaces = computed(() =>
    this.showAll() ? this.visibleRaces() : this.visibleRaces().slice(0, 6),
  );

  search(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.showAll.set(false);
  }

  setFilter(filter: RaceFilter): void {
    this.activeFilter.set(filter);
    this.showAll.set(false);
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.setFilter('all');
  }
}
