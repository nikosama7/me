import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { Injectable, Signal } from '@angular/core';
import {
  ChampionshipResponse,
  ConstructorsChampionshipResponse,
  F1Race,
  CircuitPastWinner,
  QualifyingResultsResponse,
  RaceResultsResponse,
  SeasonResponse,
} from '../models/f1-api.models';

const API_URL = 'https://f1api.dev/api';
const MAX_CONCURRENT_REQUESTS = 4;

export class F1ApiError extends Error {
  constructor(readonly status: number) {
    super(`F1 API request failed with status ${status}`);
    this.name = 'F1ApiError';
  }
}

@Injectable({ providedIn: 'root' })
export class F1ApiService {
  seasonResource(year: Signal<number | null>) {
    return httpResource<SeasonResponse>(
      () => {
        const selectedYear = year();
        return selectedYear !== null && selectedYear >= 1950
          ? `${API_URL}/${this.seasonPath(selectedYear)}`
          : undefined;
      },
      {
        parse: (response) => this.parseSeason(response),
      },
    );
  }

  driversChampionshipResource(year: Signal<number | null>) {
    return httpResource<ChampionshipResponse>(() => {
      const selectedYear = year();
      return selectedYear !== null && selectedYear >= 1950
        ? `${API_URL}/${this.seasonPath(selectedYear)}/drivers-championship`
        : undefined;
    });
  }

  constructorsChampionshipResource(year: Signal<number | null>) {
    return httpResource<ConstructorsChampionshipResponse>(() => {
      const selectedYear = year();
      return selectedYear !== null && selectedYear >= 1950
        ? `${API_URL}/${this.seasonPath(selectedYear)}/constructors-championship`
        : undefined;
    });
  }

  raceResultsResource(season: Signal<number>, round: Signal<number>) {
    return httpResource<RaceResultsResponse>(() => {
      const year = season();
      const raceRound = round();
      return year >= 1950 && raceRound > 0 ? `${API_URL}/${year}/${raceRound}/race` : undefined;
    });
  }

  async getRaceResultsForRounds(
    year: number,
    rounds: number[],
    sprintRounds: number[],
    abortSignal: AbortSignal,
  ): Promise<RaceResultsResponse[]> {
    if (abortSignal.aborted) {
      throw new DOMException('The race results request was cancelled.', 'AbortError');
    }
    if (rounds.length === 0) {
      return [];
    }

    const sprintRoundSet = new Set(sprintRounds);
    const results: RaceResultsResponse[] = new Array(rounds.length);
    const controller = new AbortController();
    const abort = (): void => controller.abort();
    abortSignal.addEventListener('abort', abort, { once: true });
    if (abortSignal.aborted) {
      controller.abort();
    }

    let nextIndex = 0;
    const loadNext = async (): Promise<void> => {
      while (!controller.signal.aborted) {
        const index = nextIndex++;
        if (index >= rounds.length) {
          return;
        }

        const round = rounds[index];
        const race = await this.request<RaceResultsResponse>(
          `${API_URL}/${year}/${round}/race`,
          controller.signal,
        );
        const sprintResults = sprintRoundSet.has(round)
          ? (
              await this.request<RaceResultsResponse>(
                `${API_URL}/${year}/${round}/sprint/race`,
                controller.signal,
              )
            ).races.results
          : undefined;

        results[index] = {
          ...race,
          races: { ...race.races, sprintResults },
        };
      }
    };

    try {
      await Promise.all(
        Array.from({ length: Math.min(MAX_CONCURRENT_REQUESTS, rounds.length) }, () => loadNext()),
      );
      if (controller.signal.aborted) {
        throw new DOMException('The race results request was cancelled.', 'AbortError');
      }
      return results.sort((first, second) => first.races.round - second.races.round);
    } catch (error) {
      controller.abort();
      throw error;
    } finally {
      abortSignal.removeEventListener('abort', abort);
    }
  }

  async getQualifyingResultsForRounds(
    year: number,
    rounds: number[],
    abortSignal: AbortSignal,
  ): Promise<QualifyingResultsResponse[]> {
    if (abortSignal.aborted) {
      throw new DOMException('The qualifying results request was cancelled.', 'AbortError');
    }

    const results: Array<QualifyingResultsResponse | null> = new Array(rounds.length).fill(null);
    const controller = new AbortController();
    const abort = (): void => controller.abort();
    abortSignal.addEventListener('abort', abort, { once: true });
    if (abortSignal.aborted) {
      controller.abort();
    }

    let nextIndex = 0;
    const loadNext = async (): Promise<void> => {
      while (!controller.signal.aborted) {
        const index = nextIndex++;
        if (index >= rounds.length) {
          return;
        }

        try {
          results[index] = await this.request<QualifyingResultsResponse>(
            `${API_URL}/${year}/${rounds[index]}/qualy`,
            controller.signal,
          );
        } catch (error) {
          if (error instanceof F1ApiError && error.status === 404) {
            results[index] = null;
            continue;
          }
          throw error;
        }
      }
    };

    try {
      await Promise.all(
        Array.from({ length: Math.min(MAX_CONCURRENT_REQUESTS, rounds.length) }, () => loadNext()),
      );
      if (controller.signal.aborted) {
        throw new DOMException('The qualifying results request was cancelled.', 'AbortError');
      }
      return results.filter((result): result is QualifyingResultsResponse => result !== null);
    } catch (error) {
      controller.abort();
      throw error;
    } finally {
      abortSignal.removeEventListener('abort', abort);
    }
  }

  async getCircuitPastWinners(
    circuitId: string,
    year: number,
    abortSignal: AbortSignal,
  ): Promise<CircuitPastWinner[]> {
    if (abortSignal.aborted) {
      throw new DOMException('The circuit history request was cancelled.', 'AbortError');
    }

    const years = Array.from({ length: Math.min(5, year - 1950) }, (_, index) => year - index - 1);
    const results: Array<SeasonResponse | null> = new Array(years.length).fill(null);
    const controller = new AbortController();
    const abort = (): void => controller.abort();
    abortSignal.addEventListener('abort', abort, { once: true });
    if (abortSignal.aborted) {
      controller.abort();
    }

    let nextIndex = 0;
    const loadNext = async (): Promise<void> => {
      while (!controller.signal.aborted) {
        const index = nextIndex++;
        if (index >= years.length) {
          return;
        }

        try {
          results[index] = await this.request<SeasonResponse>(
            `${API_URL}/${years[index]}`,
            controller.signal,
          );
        } catch (error) {
          if (error instanceof F1ApiError && error.status === 404) {
            results[index] = null;
            continue;
          }
          throw error;
        }
      }
    };

    try {
      await Promise.all(
        Array.from({ length: Math.min(MAX_CONCURRENT_REQUESTS, years.length) }, () => loadNext()),
      );
      if (controller.signal.aborted) {
        throw new DOMException('The circuit history request was cancelled.', 'AbortError');
      }

      const circuitRaces = results.flatMap(
        (response) =>
          response?.races
            .filter((race) => race.circuit.circuitId === circuitId)
            .map((race) => ({ year: response.season, round: race.round })) ?? [],
      );
      const winners: Array<CircuitPastWinner | null> = new Array(circuitRaces.length).fill(null);
      nextIndex = 0;
      const loadWinners = async (): Promise<void> => {
        while (!controller.signal.aborted) {
          const index = nextIndex++;
          if (index >= circuitRaces.length) {
            return;
          }

          const race = circuitRaces[index];
          try {
            const response = await this.request<RaceResultsResponse>(
              `${API_URL}/${race.year}/${race.round}/race`,
              controller.signal,
            );
            const winner = response.races.results.find((result) => result.position === 1);
            winners[index] = winner ? { year: race.year, driver: winner.driver } : null;
          } catch (error) {
            if (error instanceof F1ApiError && error.status === 404) {
              winners[index] = null;
              continue;
            }
            throw error;
          }
        }
      };

      await Promise.all(
        Array.from({ length: Math.min(MAX_CONCURRENT_REQUESTS, circuitRaces.length) }, () =>
          loadWinners(),
        ),
      );
      if (controller.signal.aborted) {
        throw new DOMException('The circuit history request was cancelled.', 'AbortError');
      }

      return winners
        .filter((winner): winner is CircuitPastWinner => winner !== null)
        .sort((first, second) => second.year - first.year);
    } catch (error) {
      controller.abort();
      throw error;
    } finally {
      abortSignal.removeEventListener('abort', abort);
    }
  }

  errorMessage(error: unknown): string {
    const status =
      error instanceof HttpErrorResponse || error instanceof F1ApiError ? error.status : null;

    if (status === 404) {
      return 'No data is available for this selection. Try another season or race.';
    }
    if (status === 429) {
      return 'The F1 data service is busy. Please wait a few minutes and try again.';
    }
    if (status === 0) {
      return 'The F1 data service could not be reached. Check your connection and try again.';
    }
    if (status !== null) {
      return `The F1 data service returned an error (${status}). Please try again.`;
    }
    return 'Something went wrong while loading F1 data. Please try again.';
  }

  private async request<T>(url: string, signal: AbortSignal): Promise<T> {
    const response = await fetch(url, { signal });
    if (!response.ok) {
      throw new F1ApiError(response.status);
    }

    return (await response.json()) as T;
  }

  private parseSeason(response: unknown): SeasonResponse {
    if (
      typeof response !== 'object' ||
      response === null ||
      !('season' in response) ||
      typeof response.season !== 'number' ||
      !('races' in response) ||
      !Array.isArray(response.races)
    ) {
      throw new Error('The F1 API returned an invalid season response.');
    }

    return {
      ...(response as SeasonResponse),
      races: [...response.races].sort(
        (first: F1Race, second: F1Race) => first.round - second.round,
      ),
    };
  }

  private seasonPath(year: number): string {
    return year === new Date().getFullYear() ? 'current' : String(year);
  }
}
