import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { F1Race } from '../../models/f1-api.models';
import { TranslatePipe } from '../../i18n/translate.pipe';
import {
  countryFlag,
  countryFlagUrl,
  displayRaceName,
  driverName,
  formatDisplayDate,
  isRaceCompleted,
  isRaceUpcoming,
} from '../f1-format';

@Component({
  selector: 'app-race-card',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './race-card.html',
  styleUrl: './race-card.scss',
})
export class RaceCardComponent {
  readonly race = input.required<F1Race>();
  readonly season = input.required<number>();
  readonly hasSprint = computed(() => Boolean(this.race().schedule.sprintRace?.date));

  readonly countryFlag = countryFlag;
  readonly countryFlagUrl = countryFlagUrl;
  readonly displayRaceName = displayRaceName;
  readonly driverName = driverName;
  readonly formatDate = formatDisplayDate;
  readonly isRaceUpcoming = isRaceUpcoming;
  readonly isRaceCompleted = isRaceCompleted;
}
