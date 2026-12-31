import { Component, computed, input } from '@angular/core';
import { F1Race } from '../../models/f1-api.models';
import { isRaceCompleted, isRaceUpcoming } from '../../shared/f1-format';
import { TranslatePipe } from '../../i18n/translate.pipe';

@Component({
  selector: 'app-season-stats',
  imports: [TranslatePipe],
  templateUrl: './season-stats.html',
  styleUrl: './season-stats.scss',
})
export class SeasonStatsComponent {
  readonly races = input<F1Race[]>([]);
  readonly completedCount = computed(() => this.races().filter(isRaceCompleted).length);
  readonly upcomingCount = computed(() => this.races().filter(isRaceUpcoming).length);
  readonly countryCount = computed(
    () => new Set(this.races().map((race) => race.circuit.country)).size,
  );
}
