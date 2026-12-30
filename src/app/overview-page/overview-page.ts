import { Component, computed, inject } from '@angular/core';
import { F1ApiService } from '../services/f1-api.service';
import { SeasonSelectionService } from '../services/season-selection.service';
import { TranslatePipe } from '../i18n/translate.pipe';
import { SeasonPickerComponent } from '../shared/season-picker/season-picker';
import { OverviewHeroComponent } from './overview-hero/overview-hero';
import { RaceCalendarComponent } from './race-calendar/race-calendar';
import { SeasonStatsComponent } from './season-stats/season-stats';

@Component({
  selector: 'app-overview-page',
  imports: [
    OverviewHeroComponent,
    RaceCalendarComponent,
    SeasonStatsComponent,
    SeasonPickerComponent,
    TranslatePipe,
  ],
  templateUrl: './overview-page.html',
  styleUrl: './overview-page.scss',
})
export class OverviewPageComponent {
  private readonly seasonSelection = inject(SeasonSelectionService);
  private readonly api = inject(F1ApiService);
  readonly selectedSeason = this.seasonSelection.selectedSeason;
  readonly seasonResource = this.api.seasonResource(this.selectedSeason);
  readonly seasonData = computed(() => {
    const season = this.seasonResource.value();
    return season?.season === this.selectedSeason() ? season : null;
  });
  readonly loading = this.seasonResource.isLoading;
  readonly error = computed(() => {
    const error = this.seasonResource.error();
    return error ? this.api.errorMessage(error) : null;
  });

  changeSeason(year: number): void {
    this.seasonSelection.select(year);
  }

  refresh(): void {
    this.seasonResource.reload();
  }
}
