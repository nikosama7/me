import { Component, computed, input, output } from '@angular/core';
import { F1Race } from '../../models/f1-api.models';
import { TranslatePipe } from '../../i18n/translate.pipe';
import { SeasonPickerComponent } from '../../shared/season-picker/season-picker';
import {
  countryFlag,
  countryFlagUrl,
  displayRaceName,
  driverName,
  formatDisplayDate,
  isRaceUpcoming,
} from '../../shared/f1-format';

@Component({
  selector: 'app-overview-hero',
  imports: [SeasonPickerComponent, TranslatePipe],
  templateUrl: './overview-hero.html',
  styleUrl: './overview-hero.scss',
})
export class OverviewHeroComponent {
  readonly races = input<F1Race[]>([]);
  readonly season = input.required<number>();
  readonly selectedSeason = input.required<number>();
  readonly loading = input(false);
  readonly seasonChange = output<number>();
  readonly refresh = output<void>();

  readonly featureRace = computed(() => {
    const races = this.races();
    return races.find(isRaceUpcoming) ?? races[races.length - 1] ?? null;
  });
  readonly featureIsUpcoming = computed(() => {
    const race = this.featureRace();
    return race ? isRaceUpcoming(race) : false;
  });

  readonly countryFlag = countryFlag;
  readonly countryFlagUrl = countryFlagUrl;
  readonly displayRaceName = displayRaceName;
  readonly driverName = driverName;
  readonly formatDate = formatDisplayDate;
}
