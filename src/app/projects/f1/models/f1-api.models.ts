export interface F1Driver {
  driverId: string;
  name: string;
  surname: string;
  shortName?: string;
  number?: number | null;
  nationality?: string;
  birthday?: string;
  image?: string | null;
  url?: string;
}

export interface F1Team {
  teamId: string;
  teamName: string;
  country?: string;
  nationality?: string;
  firstAppearance?: number;
  constructorsChampionships?: number | null;
  driversChampionships?: number | null;
  url?: string;
}

export interface F1Circuit {
  circuitId: string;
  circuitName: string;
  country: string;
  city: string;
  circuitLength?: string | number | null;
  corners?: number | null;
  numberOfCorners?: number | null;
  lapRecord?: string | null;
  fastestLapDriverId?: string | null;
  fastestLapTeamId?: string | null;
  fastestLapYear?: number | null;
  firstParticipationYear?: number | null;
  url?: string;
}

export interface F1Race {
  raceId: string;
  raceName: string;
  round: number;
  laps?: number | null;
  url?: string;
  schedule: {
    race: {
      date: string | null;
      time?: string | null;
    };
    sprintRace?: {
      date: string | null;
      time?: string | null;
    };
  };
  circuit: F1Circuit;
  winner?: F1Driver | null;
}

export interface SeasonResponse {
  season: number;
  races: F1Race[];
}

export interface DriverStanding {
  position: number;
  points: number;
  wins: number;
  driverId: string;
  teamId: string;
  driver: F1Driver;
  team: F1Team;
}

export interface ConstructorStanding {
  position: number;
  points: number;
  wins: number;
  teamId: string;
  team: F1Team;
}

export interface ChampionshipResponse {
  season: number;
  drivers_championship: DriverStanding[];
}

export interface ConstructorsChampionshipResponse {
  season: number;
  constructors_championship: ConstructorStanding[];
}

export interface F1RaceResult {
  position: number | null;
  driverId: string;
  teamId: string;
  points: number;
  gridPosition: number | null;
  time: string | null;
  fastLap: string | null;
  retired: string | null;
  driver: F1Driver;
  team: F1Team;
}

export interface RaceWeekend {
  round: number;
  date: string;
  time: string;
  raceId: string;
  raceName: string;
  url?: string;
  circuit: F1Circuit;
  results: F1RaceResult[];
  sprintResults?: F1RaceResult[];
}

export interface RaceResultsResponse {
  season: number;
  races: RaceWeekend;
}

export interface F1QualifyingResult {
  classificationId: number | null;
  driverId: string;
  teamId: string;
  q1: string | null;
  q2: string | null;
  q3: string | null;
  gridPosition: number | null;
  driver: F1Driver;
  team: F1Team;
}

export interface QualifyingResultsResponse {
  season: number;
  races: {
    round: number;
    results: F1QualifyingResult[];
  };
}

export interface CircuitPastWinner {
  year: number;
  driver: F1Driver;
}

export interface StandingRow {
  position: number;
  name: string;
  detail: string;
  points: number;
  wins: number;
  number?: number | null;
  teamId?: string;
  id?: string;
}

export interface FavoriteOption {
  id: string;
  label: string;
}
