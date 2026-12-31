import { Component, computed, input, output, signal } from '@angular/core';
import { FavoriteOption } from '../../models/f1-api.models';
import { SearchSelectComponent, SearchSelectOption } from '../search-select/search-select';
import { TranslatePipe } from '../../i18n/translate.pipe';

@Component({
  selector: 'app-favorite-picker',
  imports: [SearchSelectComponent, TranslatePipe],
  templateUrl: './favorite-picker.html',
  styleUrl: './favorite-picker.scss',
})
export class FavoritePickerComponent {
  readonly label = input.required<string>();
  readonly options = input<FavoriteOption[]>([]);
  readonly selectedId = input<string | null>(null);
  readonly selectedIdChange = output<string | null>();
  readonly editing = signal(false);

  readonly isLocked = computed(() => this.selectedId() !== null && !this.editing());

  readonly selectOptions = computed<SearchSelectOption[]>(() => {
    const options = this.options().map(({ id, label }) => ({ value: id, label }));
    const selectedId = this.selectedId();
    if (selectedId && !options.some((option) => option.value === selectedId)) {
      return [{ value: selectedId, label: 'Favorite not listed this season' }, ...options];
    }
    return options;
  });

  select(id: string | null): void {
    this.selectedIdChange.emit(id);
  }

  toggleEdit(): void {
    this.editing.update((editing) => !editing);
  }
}
