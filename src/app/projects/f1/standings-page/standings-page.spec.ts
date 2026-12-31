import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { F1ApiService } from '../services/f1-api.service';
import { FavoritesService } from '../services/favorites.service';
import { StandingsPageComponent } from './standings-page';

describe('StandingsPageComponent', () => {
  const year = new Date().getFullYear();
  const championships = {
    drivers_championship: [
      {
        position: 1,
        points: 25,
        wins: 1,
        driverId: 'driver_1',
        teamId: 'team_1',
        driver: { driverId: 'driver_1', name: 'Driver', surname: 'One' },
        team: { teamId: 'team_1', teamName: 'Team One' },
      },
      {
        position: 2,
        points: 17,
        wins: 0,
        driverId: 'driver_2',
        teamId: 'team_1',
        driver: { driverId: 'driver_2', name: 'Driver', surname: 'Two' },
        team: { teamId: 'team_1', teamName: 'Team One' },
      },
    ],
  };
  const constructorChampionship = {
    constructors_championship: [
      {
        position: 1,
        points: 42,
        wins: 1,
        teamId: 'team_1',
        team: { teamId: 'team_1', teamName: 'Team One' },
      },
    ],
  };
  const raceResults = [
    {
      season: year,
      races: {
        round: 1,
        raceName: 'Race One',
        results: [
          { driverId: 'driver_1', teamId: 'team_1', points: 10, position: 1 },
          { driverId: 'driver_2', teamId: 'team_1', points: 6, position: 2 },
        ],
      },
    },
    {
      season: year,
      races: {
        round: 2,
        raceName: 'Race Two',
        results: [
          { driverId: 'driver_1', teamId: 'team_1', points: 18, position: 1 },
          { driverId: 'driver_2', teamId: 'team_1', points: 8, position: 2 },
        ],
        sprintResults: [
          { driverId: 'driver_1', teamId: 'team_1', points: 5, position: 1 },
          { driverId: 'driver_2', teamId: 'team_1', points: 3, position: 2 },
        ],
      },
    },
  ];
  const calendar = {
    season: year,
    races: [1, 2].map((round) => ({
      raceId: `race_${round}`,
      raceName: `Race ${round}`,
      round,
      schedule: {
        race: { date: '2000-03-01' },
        sprintRace: { date: round === 2 ? '2000-02-28' : null },
      },
      circuit: {
        circuitId: `circuit_${round}`,
        circuitName: `Circuit ${round}`,
        city: 'City',
        country: 'Country',
      },
    })),
  };

  function resourceStub<T>(value: T) {
    return {
      value: signal<T | undefined>(value),
      isLoading: signal(false),
      error: signal<unknown>(undefined),
      reload: vi.fn(),
    };
  }

  async function createPage() {
    const getRaceResultsForRounds = vi.fn(async () => raceResults);
    await TestBed.configureTestingModule({
      imports: [StandingsPageComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        {
          provide: F1ApiService,
          useValue: {
            seasonResource: () => resourceStub(calendar),
            driversChampionshipResource: () => resourceStub(championships),
            constructorsChampionshipResource: () => resourceStub(constructorChampionship),
            getRaceResultsForRounds,
            errorMessage: () => 'error',
          },
        },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(StandingsPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return { fixture, getRaceResultsForRounds };
  }

  it('stores driver and team favorites from the searchable selectors', async () => {
    const { fixture } = await createPage();
    const favorites = TestBed.inject(FavoritesService);
    let triggers = fixture.nativeElement.querySelectorAll(
      '.favorite-picker .search-select-trigger',
    ) as NodeListOf<HTMLButtonElement>;
    expect(triggers.length).toBe(2);
    triggers[0].click();
    fixture.detectChanges();
    Array.from(
      fixture.nativeElement.querySelectorAll(
        '.favorite-picker [role="option"]',
      ) as NodeListOf<HTMLButtonElement>,
    )
      .find((option) => option.textContent?.includes('Driver One'))!
      .click();
    fixture.detectChanges();
    triggers = fixture.nativeElement.querySelectorAll(
      '.favorite-picker .search-select-trigger',
    ) as NodeListOf<HTMLButtonElement>;
    triggers[1].click();
    fixture.detectChanges();
    Array.from(
      fixture.nativeElement.querySelectorAll(
        '.favorite-picker [role="option"]',
      ) as NodeListOf<HTMLButtonElement>,
    )
      .find((option) => option.textContent?.includes('Team One'))!
      .click();

    expect(favorites.favoriteDriverId()).toBe('driver_1');
    expect(favorites.favoriteTeamId()).toBe('team_1');
  });

  it('navigates driver and constructor rows to their season details pages', async () => {
    const { fixture } = await createPage();
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const page = fixture.componentInstance;

    page.selectStanding(page.rows()[0]);
    expect(navigate).toHaveBeenLastCalledWith(['/apps/f1/driver', year, 'driver_1']);

    page.selectTab('constructors');
    page.selectStanding(page.rows()[0]);

    expect(navigate).toHaveBeenLastCalledWith(['/apps/f1/team', year, 'team_1']);
  });

  it('builds cumulative points and gaps per completed race weekend', async () => {
    const { fixture } = await createPage();
    const page = fixture.componentInstance;
    page.toggleComparison(page.rows()[0]);
    page.toggleComparison(page.rows()[1]);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(
      page
        .comparisonRows()
        .map((row) => [
          row.round,
          row.firstWeekendPoints,
          row.secondWeekendPoints,
          row.firstTotal,
          row.secondTotal,
          row.gap,
        ]),
    ).toEqual([
      [1, 10, 6, 10, 6, 4],
      [2, 23, 11, 33, 17, 16],
    ]);
    expect(page.firstComparisonTotal()).toBe(33);
    expect(page.secondComparisonTotal()).toBe(17);
  });
});
