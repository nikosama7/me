import {
  computed,
  Component,
  ElementRef,
  HostListener,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { TranslatePipe } from '../../i18n/translate.pipe';

export interface SearchSelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-search-select',
  imports: [TranslatePipe],
  templateUrl: './search-select.html',
  styleUrl: './search-select.scss',
})
export class SearchSelectComponent {
  private static nextId = 0;
  private readonly element = inject(ElementRef<HTMLElement>);
  readonly panelId = `search-select-${SearchSelectComponent.nextId++}`;

  readonly label = input.required<string>();
  readonly options = input<SearchSelectOption[]>([]);
  readonly selectedValue = input<string | null>(null);
  readonly placeholder = input('Choose an option');
  readonly clearable = input(false);
  readonly disabled = input(false);
  readonly compact = input(false);
  readonly selectedValueChange = output<string | null>();

  readonly open = signal(false);
  readonly query = signal('');

  readonly selectedOption = computed(() =>
    this.options().find((option) => option.value === this.selectedValue()),
  );
  readonly selectedLabel = computed(() => this.selectedOption()?.label ?? this.placeholder());
  readonly filteredOptions = computed(() => {
    const query = this.query().trim().toLocaleLowerCase();
    return query
      ? this.options().filter((option) => option.label.toLocaleLowerCase().includes(query))
      : this.options();
  });

  openOptions(): void {
    if (!this.disabled()) {
      this.open.set(true);
      this.query.set('');
    }
  }

  toggleOptions(): void {
    if (this.open()) {
      this.closeOptions();
      return;
    }

    this.openOptions();
  }

  closeOptions(): void {
    this.open.set(false);
  }

  select(value: string | null): void {
    this.selectedValueChange.emit(value);
    this.closeOptions();
    this.query.set('');
  }

  updateQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  @HostListener('document:click', ['$event.target'])
  closeOnOutsideClick(target: EventTarget | null): void {
    if (target instanceof Node && !this.element.nativeElement.contains(target)) {
      this.closeOptions();
    }
  }
}
