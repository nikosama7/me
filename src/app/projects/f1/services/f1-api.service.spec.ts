import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { F1ApiService } from './f1-api.service';

describe('F1ApiService', () => {
  let api: F1ApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [F1ApiService, provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(F1ApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    vi.unstubAllGlobals();
  });

  it('loads the selected season as a signal resource and sorts its rounds', async () => {
    const year = signal(2025);
    const season = TestBed.runInInjectionContext(() => api.seasonResource(year));
    TestBed.tick();

    const request = httpTesting.expectOne('https://f1api.dev/api/2025');
    request.flush({
      season: 2025,
      races: [
        {
          raceId: 'round_2',
          raceName: 'Round 2 Grand Prix',
          round: 2,
          schedule: { race: { date: '2025-03-15' } },
          circuit: {
            circuitId: 'circuit_2',
            circuitName: 'Track 2',
            city: 'City',
            country: 'Country',
          },
        },
        {
          raceId: 'round_1',
          raceName: 'Round 1 Grand Prix',
          round: 1,
          schedule: { race: { date: '2025-03-08' } },
          circuit: {
            circuitId: 'circuit_1',
            circuitName: 'Track 1',
            city: 'City',
            country: 'Country',
          },
        },
      ],
    });
    await vi.waitFor(() => expect(season.value()?.races.map((race) => race.round)).toEqual([1, 2]));
  });

  it('reloads a season resource when the season signal changes', async () => {
    const year = signal(2025);
    const season = TestBed.runInInjectionContext(() => api.seasonResource(year));
    TestBed.tick();
    httpTesting.expectOne('https://f1api.dev/api/2025').flush({ season: 2025, races: [] });
    await vi.waitFor(() => expect(season.value()?.season).toBe(2025));

    year.set(2024);
    TestBed.tick();
    httpTesting.expectOne('https://f1api.dev/api/2024').flush({ season: 2024, races: [] });
    await vi.waitFor(() => expect(season.value()?.season).toBe(2024));
  });

  it('does not request a season until a valid year is selected', async () => {
    const year = signal<number | null>(null);
    const season = TestBed.runInInjectionContext(() => api.seasonResource(year));
    TestBed.tick();
    expect(httpTesting.match(() => true)).toHaveLength(0);

    year.set(2025);
    TestBed.tick();
    httpTesting.expectOne('https://f1api.dev/api/2025').flush({ season: 2025, races: [] });
    await vi.waitFor(() => expect(season.value()?.season).toBe(2025));
  });

  it('uses the drivers and constructors championship endpoints', async () => {
    const year = signal(2025);
    const drivers = TestBed.runInInjectionContext(() => api.driversChampionshipResource(year));
    const constructors = TestBed.runInInjectionContext(() =>
      api.constructorsChampionshipResource(year),
    );
    TestBed.tick();

    httpTesting
      .expectOne('https://f1api.dev/api/2025/drivers-championship')
      .flush({ season: 2025, drivers_championship: [{ driverId: 'driver_1' }] });
    httpTesting
      .expectOne('https://f1api.dev/api/2025/constructors-championship')
      .flush({ season: 2025, constructors_championship: [{ teamId: 'team_1' }] });
    await vi.waitFor(() => {
      expect(drivers.value()?.drivers_championship).toHaveLength(1);
      expect(constructors.value()?.constructors_championship).toHaveLength(1);
    });
  });

  it('requests a race classification from the signal-selected endpoint', async () => {
    const season = signal(2025);
    const round = signal(2);
    const race = TestBed.runInInjectionContext(() => api.raceResultsResource(season, round));
    TestBed.tick();

    httpTesting
      .expectOne('https://f1api.dev/api/2025/2/race')
      .flush({ season: 2025, races: { round: 2, results: [] } });
    await vi.waitFor(() => expect(race.value()?.races.round).toBe(2));
  });

  it('loads race and sprint classifications for completed rounds', async () => {
    const urls: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        urls.push(url);
        const sprint = url.endsWith('/sprint/race');
        const round = Number(url.match(/\/2025\/(\d+)\//)?.[1]);
        return new Response(
          JSON.stringify({
            season: 2025,
            races: {
              round,
              results: sprint ? [{ driverId: 'driver_sprint', teamId: 'team_1', points: 8 }] : [],
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }),
    );

    const results = await api.getRaceResultsForRounds(
      2025,
      [1, 2],
      [2],
      new AbortController().signal,
    );

    expect(results.map((result) => result.races.round)).toEqual([1, 2]);
    expect(results[0].races.sprintResults).toBeUndefined();
    expect(results[1].races.sprintResults?.map((result) => result.driverId)).toEqual([
      'driver_sprint',
    ]);
    expect(urls).toEqual(
      expect.arrayContaining([
        'https://f1api.dev/api/2025/1/race',
        'https://f1api.dev/api/2025/2/race',
        'https://f1api.dev/api/2025/2/sprint/race',
      ]),
    );
  });

  it('reports an aborted rounds request as cancelled without requesting data', async () => {
    const abort = new AbortController();
    abort.abort();
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);

    await expect(api.getRaceResultsForRounds(2025, [1], [], abort.signal)).rejects.toMatchObject({
      name: 'AbortError',
    });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('maps expected API failures to readable messages', () => {
    expect(api.errorMessage(new HttpErrorResponse({ status: 404 }))).toContain(
      'No data is available',
    );
    expect(api.errorMessage(new HttpErrorResponse({ status: 429 }))).toContain('busy');
    expect(api.errorMessage(new HttpErrorResponse({ status: 0 }))).toContain(
      'could not be reached',
    );
    expect(api.errorMessage(new HttpErrorResponse({ status: 500 }))).toContain('(500)');
    expect(api.errorMessage(new Error('unexpected'))).toContain('Something went wrong');
  });
});
