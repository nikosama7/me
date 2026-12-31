import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { F1ApiService } from '../services/f1-api.service';
import { SeasonSelectionService } from '../services/season-selection.service';
import { TeamDetailsPageComponent } from './team-details-page';

describe('TeamDetailsPageComponent', () => {
  it('shows the selected season team and its drivers', async () => {
    const season = new Date().getFullYear() - 1;
    const team = { teamId: 'team_1', teamName: 'Team One', country: 'Italy' };
    const seasonResource = vi.fn(() =>
      resource({
        season,
        races: [
          {
            raceId: 'race_1',
            raceName: 'Test Grand Prix',
            round: 1,
            schedule: {
              race: { date: '2000-03-01' },
              sprintRace: { date: '2000-02-28' },
            },
            circuit: {
              circuitId: 'circuit_1',
              circuitName: 'Test Circuit',
              city: 'Test City',
              country: 'Italy',
            },
          },
        ],
      }),
    );
    const getRaceResultsForRounds = vi.fn(async () => [
      {
        season,
        races: {
          round: 1,
          raceName: 'Test Grand Prix',
          results: [
            { teamId: 'team_1', driverId: 'driver_1', position: 1, points: 12 },
            { teamId: 'team_1', driverId: 'driver_2', position: 2, points: 0 },
            { teamId: 'team_2', points: 15 },
          ],
          sprintResults: [{ teamId: 'team_1', points: 4 }],
        },
      },
    ]);
    const getQualifyingResultsForRounds = vi.fn(async () => [
      {
        season,
        races: {
          round: 1,
          results: [
            { teamId: 'team_1', driverId: 'driver_1', classificationId: 1 },
            { teamId: 'team_1', driverId: 'driver_2', classificationId: 3 },
          ],
        },
      },
    ]);
    const resource = (value: unknown) => ({
      value: signal(value),
      isLoading: signal(false),
      error: signal<unknown>(undefined),
      reload: vi.fn(),
    });
    const constructorsChampionshipResource = vi.fn(() =>
      resource({
        season,
        constructors_championship: [{ position: 2, points: 100, wins: 3, teamId: 'team_1', team }],
      }),
    );
    const driversChampionshipResource = vi.fn(() =>
      resource({
        season,
        drivers_championship: [
          {
            position: 4,
            points: 50,
            wins: 2,
            teamId: 'team_1',
            driverId: 'driver_1',
            driver: {
              driverId: 'driver_1',
              name: 'Driver',
              surname: 'One',
              image: 'https://example.test/driver.jpg',
            },
            team,
          },
          {
            position: 6,
            points: 30,
            wins: 0,
            teamId: 'team_1',
            driverId: 'driver_2',
            driver: {
              driverId: 'driver_2',
              name: 'Driver',
              surname: 'Two',
            },
            team,
          },
        ],
      }),
    );
    const paramMap = convertToParamMap({ season: String(season), teamId: 'team_1' });
    const selected = vi.fn();

    await TestBed.configureTestingModule({
      imports: [TeamDetailsPageComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(paramMap), snapshot: { paramMap } },
        },
        {
          provide: F1ApiService,
          useValue: {
            constructorsChampionshipResource,
            driversChampionshipResource,
            seasonResource,
            getRaceResultsForRounds,
            getQualifyingResultsForRounds,
            errorMessage: () => 'error',
          },
        },
        {
          provide: SeasonSelectionService,
          useValue: { currentYear: new Date().getFullYear(), select: selected },
        },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(TeamDetailsPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Team One');
    expect(fixture.nativeElement.textContent).toContain('Driver One');
    expect(fixture.nativeElement.textContent).toContain('Driver Two');
    expect(fixture.nativeElement.querySelector('.driver-link').getAttribute('href')).toBe(
      `/apps/f1/driver/${season}/driver_1`,
    );
    expect(fixture.nativeElement.textContent).toContain('100');
    expect(
      (fixture.nativeElement.querySelector('.driver-portrait img') as HTMLImageElement).src,
    ).toBe('https://example.test/driver.jpg');
    expect(fixture.nativeElement.querySelector('.race-points-table').textContent).toContain('4+12');
    expect(fixture.nativeElement.querySelector('.race-points-table').textContent).toContain('16');
    const driverOneCells = Array.from(
      fixture.nativeElement.querySelectorAll('.team-drivers-table tbody tr:first-child td'),
    ) as HTMLElement[];
    expect(driverOneCells[3].textContent.trim()).toBe('1–0');
    expect(driverOneCells[4].textContent.trim()).toBe('1–0');
    expect(driverOneCells[5].textContent.trim()).toBe('1');
    expect(fixture.nativeElement.querySelector('.points-clear')).toBeNull();
    expect(getRaceResultsForRounds).toHaveBeenCalledWith(season, [1], [1], expect.any(AbortSignal));
    expect(getQualifyingResultsForRounds).toHaveBeenCalledWith(
      season,
      [1],
      expect.any(AbortSignal),
    );
    expect(selected).toHaveBeenCalledWith(season);
  });
});
