import { F1Driver, F1Race, F1RaceResult } from '../models/f1-api.models';
import { RacePointsChartRow, RacePointsRow } from '../models/points.models';

const COUNTRY_FLAGS: Record<string, string> = {
  Australia: '🇦🇺',
  Austria: '🇦🇹',
  Azerbaijan: '🇦🇿',
  Bahrain: '🇧🇭',
  Belgium: '🇧🇪',
  Brazil: '🇧🇷',
  Canada: '🇨🇦',
  China: '🇨🇳',
  France: '🇫🇷',
  'Great Britain': '🇬🇧',
  Germany: '🇩🇪',
  Hungary: '🇭🇺',
  Italy: '🇮🇹',
  Japan: '🇯🇵',
  Korea: '🇰🇷',
  Malaysia: '🇲🇾',
  Mexico: '🇲🇽',
  Monaco: '🇲🇨',
  Netherlands: '🇳🇱',
  Portugal: '🇵🇹',
  Qatar: '🇶🇦',
  Russia: '🇷🇺',
  'Saudi Arabia': '🇸🇦',
  Singapore: '🇸🇬',
  'South Africa': '🇿🇦',
  'South Korea': '🇰🇷',
  Spain: '🇪🇸',
  Turkey: '🇹🇷',
  Türkiye: '🇹🇷',
  'United Arab Emirates': '🇦🇪',
  'United Kingdom': '🇬🇧',
  USA: '🇺🇸',
  'United States': '🇺🇸',
  'United States of America': '🇺🇸',
};

const COUNTRY_CODES: Record<string, string> = {
  Australia: 'AU',
  Austria: 'AT',
  Azerbaijan: 'AZ',
  Bahrain: 'BH',
  Belgium: 'BE',
  Brazil: 'BR',
  Canada: 'CA',
  China: 'CN',
  France: 'FR',
  'Great Britain': 'GB',
  Germany: 'DE',
  Hungary: 'HU',
  Italy: 'IT',
  Japan: 'JP',
  Korea: 'KR',
  Malaysia: 'MY',
  Mexico: 'MX',
  Monaco: 'MC',
  Netherlands: 'NL',
  Portugal: 'PT',
  Qatar: 'QA',
  Russia: 'RU',
  'Saudi Arabia': 'SA',
  Singapore: 'SG',
  'South Africa': 'ZA',
  'South Korea': 'KR',
  Spain: 'ES',
  Turkey: 'TR',
  Türkiye: 'TR',
  'United Arab Emirates': 'AE',
  'United Kingdom': 'GB',
  USA: 'US',
  'United States': 'US',
  'United States of America': 'US',
};

export function countryFlag(country: string): string {
  return COUNTRY_FLAGS[country] ?? '🏁';
}

export function countryFlagUrl(country: string, size: 16 | 24 | 32 | 48 | 64 = 48): string | null {
  const code = COUNTRY_CODES[country];
  return code ? `https://flagsapi.com/${code}/flat/${size}.png` : null;
}

export function displayRaceName(name: string): string {
  return name.replace(/^Formula 1\s+/i, '').replace(/\s+\d{4}$/, '');
}

export function driverName(driver: F1Driver): string {
  return `${driver.name} ${driver.surname}`;
}

export function formatDisplayDate(date: string | null | undefined): string {
  if (!date) {
    return 'Date to be confirmed';
  }

  const isoDate = /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/.exec(date);
  const slashDate = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(date);
  const parsedDate = isoDate
    ? makeUtcDate(Number(isoDate[1]), Number(isoDate[2]), Number(isoDate[3]))
    : slashDate
      ? makeUtcDate(Number(slashDate[3]), Number(slashDate[2]), Number(slashDate[1]))
      : null;
  if (!parsedDate) {
    return date;
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsedDate);
}

function makeUtcDate(year: number, month: number, day: number): Date | null {
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
    ? date
    : null;
}

export function isRaceUpcoming(race: F1Race): boolean {
  const date = race.schedule.race.date;
  return date !== null && date >= new Date().toISOString().slice(0, 10);
}

export function isRaceCompleted(race: F1Race): boolean {
  const date = race.schedule.race.date;
  return date !== null && date < new Date().toISOString().slice(0, 10);
}

export function classificationStatus(result: F1RaceResult | undefined): string | null {
  if (!result) {
    return 'DNS';
  }

  const status = `${result.retired ?? ''} ${result.time ?? ''}`.toUpperCase();
  if (/\bDNS\b|DID NOT START/.test(status)) {
    return 'DNS';
  }
  if (/\bDSQ\b|\bDISQUALIFIED\b/.test(status)) {
    return 'DSQ';
  }
  if (/\bDNF\b|DID NOT FINISH/.test(status) || result.retired || result.position === null) {
    return 'DNF';
  }
  return null;
}

export function fastestLapResult(results: F1RaceResult[]): F1RaceResult | null {
  let fastest: F1RaceResult | null = null;
  let fastestTime = Number.POSITIVE_INFINITY;

  for (const result of results) {
    if (!result.fastLap) {
      continue;
    }

    const time = result.fastLap.split(':').reduce<number | null>((total, part) => {
      const value = Number(part);
      if (total === null || !Number.isFinite(value) || value < 0) {
        return null;
      }

      return total * 60 + value;
    }, 0);

    if (time !== null && time < fastestTime) {
      fastest = result;
      fastestTime = time;
    }
  }

  return fastest;
}

export function racePointsToChartRows(rows: RacePointsRow[]): RacePointsChartRow[] {
  const events = rows.flatMap((race) => [
    ...(race.sprintPoints === null
      ? []
      : [
          {
            round: race.round,
            raceName: race.raceName,
            session: 'sprint' as const,
            points: race.sprintPoints,
            status: race.sprintStatus,
          },
        ]),
    {
      round: race.round,
      raceName: race.raceName,
      session: 'race' as const,
      points: race.racePoints,
      status: race.raceStatus,
    },
  ]);
  const maxPoints = Math.max(1, ...events.map((event) => event.points));

  return events.map((event) => ({
    ...event,
    barWidth: Math.max(2, (event.points / maxPoints) * 100),
  }));
}
