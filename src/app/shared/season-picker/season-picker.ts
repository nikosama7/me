import { Component, computed, inject, input, output } from '@angular/core';
import { SeasonSelectionService } from '../../services/season-selection.service';
import { SearchSelectComponent, SearchSelectOption } from '../search-select/search-select';
import { TranslatePipe } from '../../i18n/translate.pipe';

@Component({
  selector: 'app-season-picker',
  imports: [SearchSelectComponent, TranslatePipe],
  templateUrl: './season-picker.html',
  styleUrl: './season-picker.scss',
})
export class SeasonPickerComponent {
  private readonly seasonSelection = inject(SeasonSelectionService);
  readonly year = input.required<number>();
  readonly seasons = this.seasonSelection.seasons;
  readonly yearChange = output<number>();
  readonly options: SearchSelectOption[] = this.seasons.map((season) => ({
    value: String(season),
    label: String(season),
  }));
  readonly selectedYear = computed(() => String(this.year()));

  changeYear(value: string | null): void {
    const year = Number(value);
    if (!Number.isInteger(year) || !this.seasons.includes(year)) {
      return;
    }
    this.seasonSelection.select(year);
    this.yearChange.emit(year);
  }
}
