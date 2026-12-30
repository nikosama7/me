import { Component, computed, effect, inject, resource } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { F1ApiService } from '../services/f1-api.service';
import { SeasonSelectionService } from '../services/season-selection.service';
import { driverName, isRaceCompleted, racePointsToChartRows } from '../shared/f1-format';
import { RacePointsPanelComponent } from '../shared/race-points-panel/race-points-panel';
import { DriverPortraitComponent } from '../shared/driver-portrait/driver-portrait';
import { RacePointsRow } from '../models/points.models';
import { TranslatePipe } from '../i18n/translate.pipe';

interface TeamDriverPerformance {
  qualifyingHeadToHead: string;
  raceHeadToHead: string;
  podiums: number;
}

interface TeammateResult {
  driverId: string;
  position: number | null;
}

function headToHead(driverId: string, sessions: TeammateResult[][]): string {
  let wins = 0;
  let losses = 0;

  for (const session of sessions) {
    const result = session.find((row) => row.driverId === driverId);
    if (result?.position === null || result?.position === undefined) {
      continue;
    }

    for (const teammate of session) {
      if (teammate.driverId === driverId || teammate.position === null) {
        continue;
      }

      if (result.position < teammate.position) {
        wins += 1;
      } else if (result.position > teammate.position) {
        losses += 1;
      }
    }
  }

  return wins + losses > 0 ? `${wins}–${losses}` : '—';
}

@Component({
  selector: 'app-team-details-page',
  imports: [RouterLink, RacePointsPanelComponent, DriverPortraitComponent, TranslatePipe],
  templateUrl: './team-details-page.html',
  styleUrl: './team-details-page.scss',
})
export class TeamDetailsPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(F1ApiService);
  private readonly seasonSelection = inject(SeasonSelectionService);
  private readonly routeParams = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });
  readonly season = computed(() => Number(this.routeParams().get('season')));
  readonly teamId = computed(() => this.routeParams().get('teamId') ?? '');
  readonly validRoute = computed(
    () =>
      Number.isInteger(this.season()) &&
      this.season() >= 1950 &&
      this.season() <= this.seasonSelection.currentYear &&
      this.teamId().length > 0,
  );
  private readonly requestSeason = computed(() => (this.validRoute() ? this.season() : null));
  private readonly constructorsResource = this.api.constructorsChampionshipResource(
    this.requestSeason,
  );
  private readonly driversResource = this.api.driversChampionshipResource(this.requestSeason);
  private readonly seasonResource = this.api.seasonResource(this.requestSeason);
  private readonly constructors = computed(() => {
    const response = this.constructorsResource.value();
    return response?.season === this.season() ? response.constructors_championship : [];
  });
  readonly teamStanding = computed(
    () => this.constructors().find((standing) => standing.teamId === this.teamId()) ?? null,
  );
  readonly team = computed(() => this.teamStanding()?.team ?? null);
  readonly drivers = computed(() => {
    const response = this.driversResource.value();
    return response?.season === this.season()
      ? response.drivers_championship
          .filter((standing) => standing.teamId === this.teamId())
          .sort((first, second) => first.position - second.position)
      : [];
  });
  private readonly completedRaces = computed(() => {
    const response = this.seasonResource.value();
    return response?.season === this.season() ? response.races.filter(isRaceCompleted) : [];
  });
  private readonly raceResultsResource = resource({
    params: () => {
      const races = this.completedRaces();
      if (!this.teamStanding() || races.length === 0) {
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
    const teamId = this.teamId();
    let total = 0;
    return (this.raceResultsResource.value() ?? []).map(({ races }) => {
      const racePoints = races.results
        .filter((result) => result.teamId === teamId)
        .reduce((sum, result) => sum + result.points, 0);
      const sprintPoints =
        races.sprintResults === undefined
          ? null
          : races.sprintResults
              .filter((result) => result.teamId === teamId)
              .reduce((sum, result) => sum + result.points, 0);

      total += racePoints + (sprintPoints ?? 0);
      return {
        round: races.round,
        raceName: races.raceName,
        racePoints,
        raceStatus: null,
        sprintPoints,
        sprintStatus: null,
        total,
      };
    });
  });
  private readonly qualifyingResource = resource({
    params: () => {
      const races = this.completedRaces();
      if (!this.teamStanding() || races.length === 0) {
        return undefined;
      }

      return { season: this.season(), rounds: races.map((race) => race.round) };
    },
    loader: ({ params, abortSignal }) =>
      this.api.getQualifyingResultsForRounds(params.season, params.rounds, abortSignal),
  });
  readonly qualifyingLoading = this.qualifyingResource.isLoading;
  readonly qualifyingError = computed(() => {
    const error = this.qualifyingResource.error();
    return error ? this.api.errorMessage(error) : null;
  });
  readonly qualifyingCoverageWarning = computed(
    () =>
      !this.qualifyingLoading() &&
      !this.qualifyingError() &&
      this.qualifyingResource.value() !== undefined &&
      (this.qualifyingResource.value()?.length ?? 0) < this.completedRaces().length,
  );
  readonly driverPerformances = computed(() => {
    const races = (this.raceResultsResource.value() ?? []).map(({ races }) => races);
    const qualifying = this.qualifyingResource.value() ?? [];
    const teamId = this.teamId();

    return new Map<string, TeamDriverPerformance>(
      this.drivers().map((driver) => {
        const raceSessions = races.map((race) =>
          race.results
            .filter((result) => result.teamId === teamId)
            .map((result) => ({ driverId: result.driverId, position: result.position })),
        );
        const qualifyingSessions = qualifying.map((event) =>
          event.races.results
            .filter((result) => result.teamId === teamId)
            .map((result) => ({
              driverId: result.driverId,
              position: result.classificationId,
            })),
        );
        const podiums = races.reduce(
          (total, race) =>
            total +
            race.results.filter(
              (result) =>
                result.driverId === driver.driverId &&
                result.position !== null &&
                result.position <= 3,
            ).length,
          0,
        );

        return [
          driver.driverId,
          {
            qualifyingHeadToHead: headToHead(driver.driverId, qualifyingSessions),
            raceHeadToHead: headToHead(driver.driverId, raceSessions),
            podiums,
          },
        ];
      }),
    );
  });
  readonly racePointsChart = computed(() => racePointsToChartRows(this.racePoints()));
  readonly racePointsLoading = this.raceResultsResource.isLoading;
  readonly calendarLoading = this.seasonResource.isLoading;
  readonly racePointsError = computed(() => {
    const error = this.raceResultsResource.error() ?? this.seasonResource.error();
    return error ? this.api.errorMessage(error) : null;
  });
  readonly loading = computed(
    () => this.constructorsResource.isLoading() || this.driversResource.isLoading(),
  );
  readonly error = computed(() => {
    if (!this.validRoute()) {
      return 'This team link is not valid.';
    }

    const error = this.constructorsResource.error() ?? this.driversResource.error();
    return error ? this.api.errorMessage(error) : null;
  });
  readonly notFound = computed(() => !this.loading() && !this.error() && !this.team());
  readonly driverName = driverName;

  constructor() {
    effect(() => {
      if (this.validRoute()) {
        this.seasonSelection.select(this.season());
      }
    });
  }
}
