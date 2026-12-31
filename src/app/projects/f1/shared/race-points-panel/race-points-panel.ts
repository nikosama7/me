import { Component, input, output } from '@angular/core';
import { PointsSession, RacePointsChartRow, RacePointsRow } from '../../models/points.models';
import { TranslatePipe } from '../../i18n/translate.pipe';

@Component({
  selector: 'app-race-points-panel',
  imports: [TranslatePipe],
  templateUrl: './race-points-panel.html',
  styleUrl: './race-points-panel.scss',
})
export class RacePointsPanelComponent {
  readonly selectedName = input.required<string>();
  readonly rows = input<RacePointsRow[]>([]);
  readonly chartRows = input<RacePointsChartRow[]>([]);
  readonly loading = input(false);
  readonly calendarLoading = input(false);
  readonly error = input<string | null>(null);
  readonly showClearButton = input(true);
  readonly clearSelection = output<void>();

  sessionLabel(session: PointsSession): string {
    return session === 'sprint' ? 'SPRINT' : 'GRAND PRIX';
  }

  formatPoints(points: number, status: string | null): string {
    return status ?? String(points);
  }

  formatRoundPoints(row: RacePointsRow): string {
    const race = this.formatPoints(row.racePoints, row.raceStatus);
    if (row.sprintPoints === null) {
      return race;
    }

    return `${this.formatPoints(row.sprintPoints, row.sprintStatus)}+${race}`;
  }
}
