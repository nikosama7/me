import { Component, computed, effect, inject, resource } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { RacePointsRow } from '../models/points.models';
import { F1ApiService } from '../services/f1-api.service';
import { SeasonSelectionService } from '../services/season-selection.service';
import {
  classificationStatus,
  driverName,
  formatDisplayDate,
  isRaceCompleted,
  racePointsToChartRows,
} from '../shared/f1-format';
import { DriverPortraitComponent } from '../shared/driver-portrait/driver-portrait';
import { RacePointsPanelComponent } from '../shared/race-points-panel/race-points-panel';
import { TranslatePipe } from '../i18n/translate.pipe';

@Component({
  selector: 'app-driver-details-page',
  imports: [RouterLink, DriverPortraitComponent, RacePointsPanelComponent, TranslatePipe],
  templateUrl: './driver-details-page.html',
  styleUrl: './driver-details-page.scss',
})
export class DriverDetailsPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(F1ApiService);
  private readonly seasonSelection = inject(SeasonSelectionService);
  private readonly routeParams = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });
  readonly season = computed(() => Number(this.routeParams().get('season')));
  readonly driverId = computed(() => this.routeParams().get('driverId') ?? '');
  readonly validRoute = computed(
    () =>
      Number.isInteger(this.season()) &&
      this.season() >= 1950 &&
      this.season() <= this.seasonSelection.currentYear &&
      this.driverId().length > 0,
  );
  private readonly requestSeason = computed(() => (this.validRoute() ? this.season() : null));
  private readonly driversResource = this.api.driversChampionshipResource(this.requestSeason);
  private readonly seasonResource = this.api.seasonResource(this.requestSeason);
  readonly driverStanding = computed(() => {
    const response = this.driversResource.value();
    return response?.season === this.season()
      ? (response.drivers_championship.find((standing) => standing.driverId === this.driverId()) ??
          null)
      : null;
  });
  private readonly completedRaces = computed(() => {
    const response = this.seasonResource.value();
    return response?.season === this.season() ? response.races.filter(isRaceCompleted) : [];
  });
  private readonly raceResultsResource = resource({
    params: () => {
      const races = this.completedRaces();
      if (!this.driverStanding() || races.length === 0) {
        return undefined;
      }

      return {
        season: this.season(),
        rounds: races.map((race) => race.round),
        sprintRounds: races
          .filter((race) => race.schedule.sprintRace?.date)
          .map((race) => race.round),
      };
    },
    loader: ({ params, abortSignal }) =>
      this.api.getRaceResultsForRounds(
        params.season,
        params.rounds,
        params.sprintRounds,
        abortSignal,
      ),
  });
  readonly racePoints = computed<RacePointsRow[]>(() => {
    const driverId = this.driverId();
    let total = 0;
    return (this.raceResultsResource.value() ?? []).map(({ races }) => {
      const raceResult = races.results.find((result) => result.driverId === driverId);
      const sprintResult = races.sprintResults?.find((result) => result.driverId === driverId);
      const racePoints = raceResult?.points ?? 0;
      const sprintPoints = races.sprintResults === undefined ? null : (sprintResult?.points ?? 0);

      total += racePoints + (sprintPoints ?? 0);
      return {
        round: races.round,
        raceName: races.raceName,
        racePoints,
        raceStatus: classificationStatus(raceResult),
        sprintPoints,
        sprintStatus: sprintPoints === null ? null : classificationStatus(sprintResult),
        total,
      };
    });
  });
  readonly racePointsChart = computed(() => racePointsToChartRows(this.racePoints()));
  readonly loading = this.driversResource.isLoading;
  readonly error = computed(() => {
    if (!this.validRoute()) {
      return 'This driver link is not valid.';
    }

    const error = this.driversResource.error();
    return error ? this.api.errorMessage(error) : null;
  });
  readonly notFound = computed(() => !this.loading() && !this.error() && !this.driverStanding());
  readonly racePointsLoading = this.raceResultsResource.isLoading;
  readonly calendarLoading = this.seasonResource.isLoading;
  readonly racePointsError = computed(() => {
    const error = this.raceResultsResource.error() ?? this.seasonResource.error();
    return error ? this.api.errorMessage(error) : null;
  });
  readonly driverName = driverName;
  readonly formatDate = formatDisplayDate;

  constructor() {
    effect(() => {
      if (this.validRoute()) {
        this.seasonSelection.select(this.season());
      }
    });
  }
}
