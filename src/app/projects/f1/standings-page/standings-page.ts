import { Component, computed, inject, resource, signal } from '@angular/core';
import { Router } from '@angular/router';
import { DriverStanding, F1RaceResult, FavoriteOption, StandingRow } from '../models/f1-api.models';
import { PointsComparisonRow } from '../models/points.models';
import { F1ApiService } from '../services/f1-api.service';
import { FavoritesService } from '../services/favorites.service';
import { SeasonSelectionService } from '../services/season-selection.service';
import { FavoritePickerComponent } from '../shared/favorite-picker/favorite-picker';
import { driverName, isRaceCompleted } from '../shared/f1-format';
import { SeasonPickerComponent } from '../shared/season-picker/season-picker';
import { StandingsTableComponent } from '../shared/standings-table/standings-table';
import { TranslatePipe } from '../i18n/translate.pipe';
import { PointsComparisonComponent } from '../shared/points-comparison/points-comparison';

type StandingsTab = 'drivers' | 'constructors';

@Component({
  selector: 'app-standings-page',
  imports: [
    SeasonPickerComponent,
    StandingsTableComponent,
    FavoritePickerComponent,
    PointsComparisonComponent,
    TranslatePipe,
  ],
  templateUrl: './standings-page.html',
  styleUrl: './standings-page.scss',
})
export class StandingsPageComponent {
  private readonly api = inject(F1ApiService);
  private readonly router = inject(Router);
  private readonly seasonSelection = inject(SeasonSelectionService);
  readonly favorites = inject(FavoritesService);
  readonly selectedSeason = this.seasonSelection.selectedSeason;
  readonly activeTab = signal<StandingsTab>('drivers');
  readonly firstComparisonId = signal<string | null>(null);
  readonly secondComparisonId = signal<string | null>(null);
  readonly comparisonIds = computed(() =>
    [this.firstComparisonId(), this.secondComparisonId()].filter((id): id is string => id !== null),
  );

  readonly season = this.api.seasonResource(this.selectedSeason);
  readonly driversChampionship = this.api.driversChampionshipResource(this.selectedSeason);
  readonly constructorsChampionship = this.api.constructorsChampionshipResource(
    this.selectedSeason,
  );
  readonly seasonRaces = computed(() => this.season.value()?.races ?? []);
  readonly completedRaces = computed(() => this.seasonRaces().filter(isRaceCompleted));
  readonly sprintRounds = computed(
    () =>
      new Set(
        this.completedRaces()
          .filter((race) => race.schedule.sprintRace?.date)
          .map((race) => race.round),
      ),
  );
  readonly hasPointsSelection = computed(
    () => this.firstComparisonId() !== null && this.secondComparisonId() !== null,
  );
  readonly raceResults = resource({
    params: () => {
      const races = this.completedRaces();
      if (!this.hasPointsSelection() || races.length === 0 || !this.season.value()) {
        return undefined;
      }

      return {
        year: this.selectedSeason(),
        rounds: races.map((race) => race.round),
        sprintRounds: races
          .filter((race) => race.schedule.sprintRace?.date)
          .map((race) => race.round),
      };
    },
    loader: ({ params, abortSignal }) =>
      this.api.getRaceResultsForRounds(
        params.year,
        params.rounds,
        params.sprintRounds,
        abortSignal,
      ),
  });

  readonly drivers = computed<DriverStanding[]>(
    () => this.driversChampionship.value()?.drivers_championship ?? [],
  );
  readonly constructors = computed<StandingRow[]>(() =>
    (this.constructorsChampionship.value()?.constructors_championship ?? []).map((standing) => ({
      position: standing.position,
      id: standing.teamId,
      name: standing.team.teamName,
      detail: standing.team.country ?? standing.team.nationality ?? '',
      points: standing.points,
      wins: standing.wins,
      teamId: standing.teamId,
    })),
  );
  readonly rows = computed<StandingRow[]>(() => {
    if (this.activeTab() === 'constructors') {
      return this.constructors();
    }

    return this.drivers().map((standing) => ({
      position: standing.position,
      id: standing.driverId,
      name: driverName(standing.driver),
      detail: standing.team.teamName,
      points: standing.points,
      wins: standing.wins,
      number: standing.driver.number,
    }));
  });
  readonly category = computed(() => (this.activeTab() === 'drivers' ? 'DRIVER' : 'CONSTRUCTOR'));
  readonly leader = computed(() => this.rows()[0] ?? null);
  readonly driverOptions = computed<FavoriteOption[]>(() =>
    this.drivers().map((standing) => ({
      id: standing.driverId,
      label: `${driverName(standing.driver)} · ${standing.team.teamName}`,
    })),
  );
  readonly constructorOptions = computed<FavoriteOption[]>(() =>
    this.constructors().flatMap((standing) =>
      standing.teamId ? [{ id: standing.teamId, label: standing.name }] : [],
    ),
  );
  readonly pointsLoading = computed(() => this.raceResults.isLoading());
  readonly calendarLoading = computed(() => this.season.isLoading());
  readonly standingsLoading = computed(
    () => this.driversChampionship.isLoading() || this.constructorsChampionship.isLoading(),
  );
  readonly standingsError = computed(() => {
    const error = this.driversChampionship.error() ?? this.constructorsChampionship.error();
    return error ? this.api.errorMessage(error) : null;
  });
  readonly pointsError = computed(() => {
    const error = this.raceResults.error() ?? this.season.error();
    return error ? this.api.errorMessage(error) : null;
  });
  private readonly loadedRaceResults = computed(() => this.raceResults.value() ?? []);
  readonly comparisonRows = computed<PointsComparisonRow[]>(() => {
    const firstId = this.firstComparisonId();
    const secondId = this.secondComparisonId();
    if (!firstId || !secondId || firstId === secondId) {
      return [];
    }

    const kind = this.activeTab() === 'drivers' ? 'driver' : 'team';
    const rows: PointsComparisonRow[] = [];
    let firstTotal = 0;
    let secondTotal = 0;
    for (const race of this.loadedRaceResults()) {
      const results = [...(race.races.sprintResults ?? []), ...race.races.results];
      const firstWeekendPoints = this.resultsFor(results, { id: firstId, kind }).reduce(
        (sum, result) => sum + result.points,
        0,
      );
      const secondWeekendPoints = this.resultsFor(results, { id: secondId, kind }).reduce(
        (sum, result) => sum + result.points,
        0,
      );
      firstTotal += firstWeekendPoints;
      secondTotal += secondWeekendPoints;
      rows.push({
        round: race.races.round,
        raceName: race.races.raceName,
        firstWeekendPoints,
        secondWeekendPoints,
        firstTotal,
        secondTotal,
        gap: firstTotal - secondTotal,
      });
    }

    return rows;
  });
  readonly firstComparisonName = computed(
    () => this.rows().find((row) => row.id === this.firstComparisonId())?.name ?? null,
  );
  readonly secondComparisonName = computed(
    () => this.rows().find((row) => row.id === this.secondComparisonId())?.name ?? null,
  );
  readonly firstComparisonTotal = computed(() => this.comparisonRows().at(-1)?.firstTotal ?? 0);
  readonly secondComparisonTotal = computed(() => this.comparisonRows().at(-1)?.secondTotal ?? 0);

  changeSeason(year: number): void {
    this.seasonSelection.select(year);
  }

  refresh(): void {
    this.season.reload();
    this.driversChampionship.reload();
    this.constructorsChampionship.reload();
    this.raceResults.reload();
  }

  selectTab(tab: StandingsTab): void {
    this.activeTab.set(tab);
    this.firstComparisonId.set(null);
    this.secondComparisonId.set(null);
  }

  selectFavoriteDriver(driverId: string | null): void {
    this.favorites.selectDriver(driverId);
  }

  selectFavoriteTeam(teamId: string | null): void {
    this.favorites.selectTeam(teamId);
  }

  selectStanding(row: StandingRow): void {
    if (!row.id) {
      return;
    }

    const route = this.activeTab() === 'drivers' ? 'driver' : 'team';
    void this.router.navigate([
      `/apps/f1/${route}`,
      this.selectedSeason(),
      this.activeTab() === 'drivers' ? row.id : (row.teamId ?? row.id),
    ]);
  }

  toggleComparison(row: StandingRow): void {
    const id = row.id;
    if (!id) {
      return;
    }

    if (this.firstComparisonId() === id) {
      this.firstComparisonId.set(this.secondComparisonId());
      this.secondComparisonId.set(null);
    } else if (this.secondComparisonId() === id) {
      this.secondComparisonId.set(null);
    } else if (!this.firstComparisonId()) {
      this.firstComparisonId.set(id);
    } else if (!this.secondComparisonId()) {
      this.secondComparisonId.set(id);
    }
  }

  private resultsFor(
    results: F1RaceResult[],
    selected: { id: string; kind: 'driver' | 'team' },
  ): F1RaceResult[] {
    return results.filter((result) =>
      selected.kind === 'driver' ? result.driverId === selected.id : result.teamId === selected.id,
    );
  }
}
