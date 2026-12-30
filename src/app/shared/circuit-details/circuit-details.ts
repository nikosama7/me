import { Component, computed, input } from '@angular/core';
import { CircuitPastWinner, F1Circuit } from '../../models/f1-api.models';
import { countryFlag, countryFlagUrl } from '../f1-format';
import { TranslatePipe } from '../../i18n/translate.pipe';

@Component({
  selector: 'app-circuit-details',
  imports: [TranslatePipe],
  templateUrl: './circuit-details.html',
  styleUrl: './circuit-details.scss',
})
export class CircuitDetailsComponent {
  readonly circuit = input.required<F1Circuit>();
  readonly laps = input<number | null>(null);
  readonly pastWinners = input<CircuitPastWinner[]>([]);
  readonly pastWinnersLoading = input(false);
  readonly pastWinnersError = input<string | null>(null);
  readonly raceMetadataError = input<string | null>(null);
  readonly recordHolderName = input<string | null>(null);
  readonly recordHolderTeamName = input<string | null>(null);
  readonly recordHolderError = input<string | null>(null);
  readonly trackLengthKm = computed(() => {
    const rawLength = this.circuit().circuitLength;
    if (rawLength === null || rawLength === undefined) {
      return null;
    }

    const value = typeof rawLength === 'number' ? rawLength : Number.parseFloat(rawLength);
    if (!Number.isFinite(value)) {
      return null;
    }

    return value >= 100 ? value / 1000 : value;
  });
  readonly trackLength = computed(() => {
    const rawLength = this.circuit().circuitLength;
    if (rawLength === null || rawLength === undefined) {
      return 'Not available';
    }

    const lengthKm = this.trackLengthKm();
    return lengthKm === null ? String(rawLength) : `${lengthKm.toFixed(3)} km`;
  });
  readonly raceDistance = computed(() => {
    const laps = this.laps();
    const lengthKm = this.trackLengthKm();
    return laps !== null && laps !== undefined && lengthKm !== null
      ? `${(laps * lengthKm).toFixed(3)} km`
      : 'Not available';
  });
  readonly cornerCount = computed(
    () => this.circuit().corners ?? this.circuit().numberOfCorners ?? '—',
  );
  readonly recordHolderId = computed(
    () =>
      this.circuit()
        .fastestLapDriverId?.split('_')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ') ?? 'Not available',
  );

  readonly countryFlag = countryFlag;
  readonly countryFlagUrl = countryFlagUrl;
}
