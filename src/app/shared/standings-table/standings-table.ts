import { Component, input, output } from '@angular/core';
import { StandingRow } from '../../models/f1-api.models';
import { TranslatePipe } from '../../i18n/translate.pipe';

@Component({
  selector: 'app-standings-table',
  imports: [TranslatePipe],
  templateUrl: './standings-table.html',
  styleUrl: './standings-table.scss',
})
export class StandingsTableComponent {
  readonly rows = input.required<StandingRow[]>();
  readonly category = input('DRIVER');
  readonly favoriteDriverId = input<string | null>(null);
  readonly favoriteTeamId = input<string | null>(null);
  readonly comparisonIds = input<string[]>([]);
  readonly rowSelected = output<StandingRow>();
  readonly comparisonToggled = output<StandingRow>();

  selectRow(row: StandingRow): void {
    this.rowSelected.emit(row);
  }

  isFavorite(row: StandingRow): boolean {
    return this.category() === 'DRIVER'
      ? row.id === this.favoriteDriverId()
      : row.id === this.favoriteTeamId();
  }

  isInComparison(row: StandingRow): boolean {
    return Boolean(row.id && this.comparisonIds().includes(row.id));
  }

  comparisonIsFull(row: StandingRow): boolean {
    return this.comparisonIds().length >= 2 && !this.isInComparison(row);
  }
}
