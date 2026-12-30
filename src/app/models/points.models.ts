export type PointsSession = 'sprint' | 'race';

export interface RacePointsRow {
  round: number;
  raceName: string;
  racePoints: number;
  raceStatus: string | null;
  sprintPoints: number | null;
  sprintStatus: string | null;
  total: number;
}

export interface RacePointsChartRow {
  round: number;
  raceName: string;
  session: PointsSession;
  points: number;
  status: string | null;
  barWidth: number;
}

export interface PointsComparisonRow {
  round: number;
  raceName: string;
  firstWeekendPoints: number;
  secondWeekendPoints: number;
  firstTotal: number;
  secondTotal: number;
  gap: number;
}
