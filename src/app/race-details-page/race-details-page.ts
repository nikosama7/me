import { Component, computed, effect, inject, resource } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FavoritesService } from '../services/favorites.service';
import { F1ApiService } from '../services/f1-api.service';
import { SeasonSelectionService } from '../services/season-selection.service';
import { CircuitDetailsComponent } from '../shared/circuit-details/circuit-details';
import { RaceResultsTableComponent } from '../shared/race-results-table/race-results-table';
import {
  displayRaceName,
  driverName,
  fastestLapResult,
  formatDisplayDate,
} from '../shared/f1-format';
import { TranslatePipe } from '../i18n/translate.pipe';

@Component({
  selector: 'app-race-details-page',
  imports: [RouterLink, CircuitDetailsComponent, RaceResultsTableComponent, TranslatePipe],
  templateUrl: './race-details-page.html',
  styleUrl: './race-details-page.scss',
})
export class RaceDetailsPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(F1ApiService);
  private readonly seasonSelection = inject(SeasonSelectionService);
  readonly favorites = inject(FavoritesService);
  private readonly routeParams = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });
  readonly season = computed(() => Number(this.routeParams().get('season')));
  readonly round = computed(() => Number(this.routeParams().get('round')));
  readonly validRoute = computed(
    () =>
      Number.isInteger(this.season()) &&
      this.season() >= 1950 &&
      Number.isInteger(this.round()) &&
      this.round() >= 1,
  );
  private readonly requestedSeason = computed(() => (this.validRoute() ? this.season() : null));
  private readonly seasonResource = this.api.seasonResource(this.requestedSeason);
  readonly resultResource = this.api.raceResultsResource(this.season, this.round);
  readonly result = computed(() => {
    const result = this.resultResource.value();
    return result?.season === this.season() && result.races.round === this.round() ? result : null;
  });
  private readonly recordHolderYear = computed(
    () => this.result()?.races.circuit.fastestLapYear ?? null,
  );
  private readonly recordHolderChampionship = this.api.driversChampionshipResource(
    this.recordHolderYear,
  );
  readonly recordHolder = computed(() => {
    const circuit = this.result()?.races.circuit;
    const response = this.recordHolderChampionship.value();
    return circuit?.fastestLapDriverId && response && response.season === circuit.fastestLapYear
      ? (response.drivers_championship.find(
          (standing) => standing.driverId === circuit.fastestLapDriverId,
        ) ?? null)
      : null;
  });
  readonly recordHolderName = computed(() => {
    const standing = this.recordHolder();
    return standing ? driverName(standing.driver) : null;
  });
  readonly recordHolderError = computed(() => {
    const circuit = this.result()?.races.circuit;
    if (!circuit?.fastestLapYear || !circuit.fastestLapDriverId) {
      return null;
    }

    const error = this.recordHolderChampionship.error();
    return error ? this.api.errorMessage(error) : null;
  });
  private readonly seasonRace = computed(() => {
    const response = this.seasonResource.value();
    return response?.season === this.season()
      ? (response.races.find((race) => race.round === this.round()) ?? null)
      : null;
  });
  private readonly circuitHistoryResource = resource({
    params: () => {
      const result = this.result();
      return result
        ? { circuitId: result.races.circuit.circuitId, season: result.season }
        : undefined;
    },
    loader: ({ params, abortSignal }) =>
      this.api.getCircuitPastWinners(params.circuitId, params.season, abortSignal),
  });
  readonly pastWinners = computed(() => this.circuitHistoryResource.value() ?? []);
  readonly pastWinnersLoading = this.circuitHistoryResource.isLoading;
  readonly pastWinnersError = computed(() => {
    const error = this.circuitHistoryResource.error();
    return error ? this.api.errorMessage(error) : null;
  });
  readonly circuitMetadataError = computed(() => {
    const error = this.seasonResource.error();
    return error ? this.api.errorMessage(error) : null;
  });
  readonly loading = this.resultResource.isLoading;
  readonly fastestLap = computed(() => fastestLapResult(this.result()?.races.results ?? []));
  readonly error = computed(() => {
    if (!this.validRoute()) {
      return 'This race link is not valid.';
    }

    const error = this.resultResource.error();
    return error ? this.api.errorMessage(error) : null;
  });

  readonly displayRaceName = displayRaceName;
  readonly driverName = driverName;
  readonly formatDate = formatDisplayDate;
  readonly circuitLaps = computed(() => this.seasonRace()?.laps ?? null);

  constructor() {
    effect(() => {
      if (this.validRoute()) {
        this.seasonSelection.select(this.season());
      }
    });
  }

  refresh(): void {
    if (this.validRoute()) {
      this.resultResource.reload();
    }
  }
}
