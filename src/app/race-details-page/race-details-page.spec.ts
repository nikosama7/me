import { computed, provideZonelessChangeDetection, signal, Signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { F1ApiService } from '../services/f1-api.service';
import { FavoritesService } from '../services/favorites.service';
import { RaceDetailsPageComponent } from './race-details-page';

describe('RaceDetailsPageComponent', () => {
  it('loads the route classification and forwards favorite selections', async () => {
    const result = {
      season: 2025,
      races: {
        round: 1,
        date: '2025-03-01',
        time: '',
        raceId: 'race_1',
        raceName: 'Test Grand Prix',
        url: 'https://en.wikipedia.org/wiki/Test_Grand_Prix',
        circuit: {
          circuitId: 'circuit_1',
          circuitName: 'Test Circuit',
          city: 'Test City',
          country: 'Test Country',
          fastestLapDriverId: 'leclerc',
          fastestLapTeamId: 'ferrari',
          fastestLapYear: 2024,
        },
        results: [
          {
            position: 1,
            driverId: 'driver_1',
            teamId: 'team_1',
            points: 25,
            gridPosition: 1,
            time: '1:30:00',
            fastLap: '1:22.000',
            retired: null,
            driver: { driverId: 'driver_1', name: 'Driver', surname: 'One' },
            team: { teamId: 'team_1', teamName: 'Team One' },
          },
        ],
      },
    };
    const raceResultsResource = vi.fn(
      (season: ReturnType<typeof signal<number>>, round: ReturnType<typeof signal<number>>) => ({
        value: computed(() => (season() === 2025 && round() === 1 ? result : undefined)),
        isLoading: signal(false),
        error: signal<unknown>(undefined),
        reload: vi.fn(),
      }),
    );
    const driversChampionshipResource = vi.fn((year: Signal<number | null>) => ({
      value: computed(() =>
        year() === 2024
          ? {
              season: 2024,
              drivers_championship: [
                {
                  position: 1,
                  points: 100,
                  wins: 3,
                  driverId: 'leclerc',
                  teamId: 'ferrari',
                  driver: { driverId: 'leclerc', name: 'Charles', surname: 'Leclerc' },
                  team: { teamId: 'ferrari', teamName: 'Scuderia Ferrari' },
                },
              ],
            }
          : undefined,
      ),
      isLoading: signal(false),
      error: signal<unknown>(undefined),
      reload: vi.fn(),
    }));
    const seasonResource = vi.fn(() => ({
      value: computed(() => ({
        season: 2025,
        races: [
          {
            raceId: 'race_1',
            raceName: 'Test Grand Prix',
            round: 1,
            laps: 57,
            schedule: {
              race: { date: '2025-03-01' },
              sprintRace: { date: null },
            },
            circuit: result.races.circuit,
          },
        ],
      })),
      isLoading: signal(false),
      error: signal<unknown>(undefined),
      reload: vi.fn(),
    }));
    await TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: 'race/:season/:round', component: RaceDetailsPageComponent }]),
        {
          provide: F1ApiService,
          useValue: {
            raceResultsResource,
            driversChampionshipResource,
            seasonResource,
            getCircuitPastWinners: vi.fn(async () => []),
            errorMessage: () => 'error',
          },
        },
      ],
    }).compileComponents();
    TestBed.inject(FavoritesService).selectDriver('driver_1');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/race/2025/1', RaceDetailsPageComponent);
    harness.detectChanges();

    expect(raceResultsResource).toHaveBeenCalledOnce();
    expect(harness.routeNativeElement?.textContent).toContain('Test Grand Prix');
    expect(harness.routeNativeElement?.textContent).toContain('Team One');
    expect(harness.routeNativeElement?.textContent).toContain('Charles Leclerc');
    expect(harness.routeNativeElement?.textContent).toContain('Scuderia Ferrari');
    expect(harness.routeNativeElement?.textContent).toContain('1:22.000');
    expect(harness.routeNativeElement?.querySelector('.favorite-result')).toBeTruthy();
  });
});
