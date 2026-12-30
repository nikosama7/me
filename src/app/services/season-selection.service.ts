import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SeasonSelectionService {
  readonly currentYear = new Date().getFullYear();
  readonly seasons = Array.from(
    { length: this.currentYear - 1949 },
    (_, index) => this.currentYear - index,
  );
  readonly selectedSeason = signal(this.currentYear);

  select(year: number): void {
    if (this.seasons.includes(year)) {
      this.selectedSeason.set(year);
    }
  }
}
