import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { F1ApiService } from '../services/f1-api.service';
import { SeasonSelectionService } from '../services/season-selection.service';
import { DriverDetailsPageComponent } from './driver-details-page';

describe('DriverDetailsPageComponent', () => {
  it('shows API profile details and race-by-race sprint points', async () => {
    const season = new Date().getFullYear() - 1;
    const resource = (value: unknown) => ({
      value: signal(value),
      isLoading: signal(false),
      error: signal<unknown>(undefined),
      reload: vi.fn(),
    });
    const driversChampionshipResource = vi.fn(() =>
      resource({
        season,
        drivers_championship: [
          {
            position: 2,
            points: 100,
            wins: 3,
            driverId: 'driver_1',
            teamId: 'team_1',
            driver: {
              driverId: 'driver_1',
              name: 'Driver',
              surname: 'One',
              image: 'https://example.test/driver.jpg',
              birthday: '13/11/1999',
              nationality: 'Example',
              url: 'https://en.wikipedia.org/wiki/Driver_One',
            },
            team: { teamId: 'team_1', teamName: 'Team One' },
          },
        ],
      }),
    );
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
              country: 'Example',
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
            {
              position: 1,
              driverId: 'driver_1',
              teamId: 'team_1',
              points: 25,
              time: '1:30:00',
              retired: null,
            },
          ],
          sprintResults: [
            {
              position: 1,
              driverId: 'driver_1',
              teamId: 'team_1',
              points: 8,
              time: '30:00',
              retired: null,
            },
          ],
        },
      },
    ]);

    await TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: 'driver/:season/:driverId', component: DriverDetailsPageComponent },
        ]),
        {
          provide: F1ApiService,
          useValue: {
            driversChampionshipResource,
            seasonResource,
            getRaceResultsForRounds,
            errorMessage: () => 'error',
          },
        },
        {
          provide: SeasonSelectionService,
          useValue: { currentYear: new Date().getFullYear(), select: vi.fn() },
        },
      ],
    }).compileComponents();
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(`/driver/${season}/driver_1`, DriverDetailsPageComponent);
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(harness.routeNativeElement?.textContent).toContain('Team One');
    expect(harness.routeNativeElement?.textContent).toContain('13 Nov 1999');
    expect(
      harness.routeNativeElement?.querySelector('.driver-wiki-link')?.getAttribute('href'),
    ).toBe('https://en.wikipedia.org/wiki/Driver_One');
    expect(harness.routeNativeElement?.querySelector('.race-points-table')?.textContent).toContain(
      '8+25',
    );
    expect(getRaceResultsForRounds).toHaveBeenCalledWith(season, [1], [1], expect.any(AbortSignal));
  });
});
