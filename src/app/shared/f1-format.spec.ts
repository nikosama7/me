import {
  classificationStatus,
  countryFlagUrl,
  fastestLapResult,
  formatDisplayDate,
  racePointsToChartRows,
} from './f1-format';
import { F1RaceResult } from '../models/f1-api.models';

function result(overrides: Partial<F1RaceResult> = {}): F1RaceResult {
  return {
    position: 1,
    driverId: 'driver_1',
    teamId: 'team_1',
    points: 25,
    gridPosition: 1,
    time: '1:30:00',
    fastLap: null,
    retired: null,
    driver: { driverId: 'driver_1', name: 'Driver', surname: 'One' },
    team: { teamId: 'team_1', teamName: 'Team One' },
    ...overrides,
  };
}

describe('classificationStatus', () => {
  it.each([
    [result({ position: null, time: 'DNF (lap 12)' }), 'DNF'],
    [result({ position: null, retired: 'DNS' }), 'DNS'],
    [result({ position: null, time: 'DSQ' }), 'DSQ'],
  ])('recognizes %s as %s', (raceResult, status) => {
    expect(classificationStatus(raceResult as F1RaceResult)).toBe(status);
  });

  describe('formatDisplayDate', () => {
    it.each([
      ['2026-12-30', '30 Dec 2026'],
      ['13/11/1999', '13 Nov 1999'],
      ['2026-12-30T00:00:00Z', '30 Dec 2026'],
    ])('formats %s as %s', (date, formatted) => {
      expect(formatDisplayDate(date)).toBe(formatted);
    });

    it('keeps missing and invalid values visible', () => {
      expect(formatDisplayDate(null)).toBe('Date to be confirmed');
      expect(formatDisplayDate('31/02/1999')).toBe('31/02/1999');
    });
  });

  describe('countryFlagUrl', () => {
    it('returns a FlagsAPI image URL for supported country names and null for unknown names', () => {
      expect(countryFlagUrl('Belgium')).toBe('https://flagsapi.com/BE/flat/48.png');
      expect(countryFlagUrl('Belgium', 64)).toBe('https://flagsapi.com/BE/flat/64.png');
      expect(countryFlagUrl('Great Britain')).toBe('https://flagsapi.com/GB/flat/48.png');
      expect(countryFlagUrl('Malaysia')).toBe('https://flagsapi.com/MY/flat/48.png');
      expect(countryFlagUrl('Turkey')).toBe('https://flagsapi.com/TR/flat/48.png');
      expect(countryFlagUrl('Korea')).toBe('https://flagsapi.com/KR/flat/48.png');
      expect(countryFlagUrl('USA')).toBe('https://flagsapi.com/US/flat/48.png');
      expect(countryFlagUrl('South Africa')).toBe('https://flagsapi.com/ZA/flat/48.png');
      expect(countryFlagUrl('Unknown country')).toBeNull();
    });
  });

  describe('racePointsToChartRows', () => {
    it('orders sprint before race and scales bars to the largest session', () => {
      const chart = racePointsToChartRows([
        {
          round: 1,
          raceName: 'Test Grand Prix',
          racePoints: 25,
          raceStatus: null,
          sprintPoints: 8,
          sprintStatus: null,
          total: 33,
        },
      ]);

      expect(chart.map((row) => [row.session, row.points, row.barWidth])).toEqual([
        ['sprint', 8, 32],
        ['race', 25, 100],
      ]);
    });
  });

  describe('fastestLapResult', () => {
    it('selects the result with the lowest valid lap time', () => {
      const slower = result({
        driverId: 'driver_slower',
        fastLap: '1:22.417',
        driver: { driverId: 'driver_slower', name: 'Driver', surname: 'Slower' },
      });
      const fastest = result({
        driverId: 'driver_fastest',
        teamId: 'team_fastest',
        fastLap: '1:22.091',
        driver: { driverId: 'driver_fastest', name: 'Driver', surname: 'Fastest' },
        team: { teamId: 'team_fastest', teamName: 'Fastest Team' },
      });
      const invalid = result({ driverId: 'driver_invalid', fastLap: 'unknown' });

      expect(fastestLapResult([slower, invalid, fastest])).toBe(fastest);
      expect(fastestLapResult([result({ fastLap: null })])).toBeNull();
    });
  });

  it('treats a missing result as DNS and a classified finish as completed', () => {
    expect(classificationStatus(undefined)).toBe('DNS');
    expect(classificationStatus(result())).toBeNull();
  });
});
