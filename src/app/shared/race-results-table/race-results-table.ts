import { Component, input } from '@angular/core';
import { F1RaceResult } from '../../models/f1-api.models';
import { classificationStatus, driverName } from '../f1-format';
import { TranslatePipe } from '../../i18n/translate.pipe';

@Component({
  selector: 'app-race-results-table',
  imports: [TranslatePipe],
  templateUrl: './race-results-table.html',
  styleUrl: './race-results-table.scss',
})
export class RaceResultsTableComponent {
  readonly results = input.required<F1RaceResult[]>();
  readonly favoriteDriverId = input<string | null>(null);
  readonly favoriteTeamId = input<string | null>(null);

  readonly driverName = driverName;

  resultStatus(result: F1RaceResult): string {
    return classificationStatus(result) ?? 'Finished';
  }

  positionChange(result: F1RaceResult): number | null {
    return result.position === null || result.gridPosition === null
      ? null
      : result.gridPosition - result.position;
  }

  formatPositionChange(result: F1RaceResult): string {
    const change = this.positionChange(result);
    if (change === null) {
      return '—';
    }
    if (change > 0) {
      return `+${change} ↑`;
    }
    if (change < 0) {
      return `${change} ↓`;
    }
    return '0=';
  }

  isPositionGain(result: F1RaceResult): boolean {
    return (this.positionChange(result) ?? 0) > 0;
  }

  isPositionLoss(result: F1RaceResult): boolean {
    return (this.positionChange(result) ?? 0) < 0;
  }

  isFavorite(result: F1RaceResult): boolean {
    return (
      (!!this.favoriteDriverId() && result.driverId === this.favoriteDriverId()) ||
      (!!this.favoriteTeamId() && result.teamId === this.favoriteTeamId())
    );
  }
}
