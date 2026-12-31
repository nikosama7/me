import { TestBed } from '@angular/core/testing';
import { I18nService } from '../../i18n/i18n.service';
import { SearchSelectComponent } from './search-select';

describe('SearchSelectComponent', () => {
  it('filters choices and emits the selected value', async () => {
    await TestBed.configureTestingModule({ imports: [SearchSelectComponent] }).compileComponents();
    const fixture = TestBed.createComponent(SearchSelectComponent);
    fixture.componentRef.setInput('label', 'Favorite driver');
    fixture.componentRef.setInput('options', [
      { value: 'driver_1', label: 'Driver One' },
      { value: 'driver_2', label: 'Driver Two' },
    ]);
    fixture.componentRef.setInput('clearable', true);
    const selected: (string | null)[] = [];
    fixture.componentInstance.selectedValueChange.subscribe((value) => selected.push(value));
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('.search-select-trigger') as HTMLButtonElement).click();
    fixture.detectChanges();
    const search = fixture.nativeElement.querySelector(
      '.search-select-search input',
    ) as HTMLInputElement;
    search.value = 'Two';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const choices = fixture.nativeElement.querySelectorAll('[role="option"]');
    expect(choices.length).toBe(2);
    expect(choices[1].textContent).toContain('Driver Two');
    (choices[1] as HTMLButtonElement).click();

    expect(selected).toEqual(['driver_2']);
  });

  it('translates static placeholders but leaves selected API labels unchanged', async () => {
    await TestBed.configureTestingModule({ imports: [SearchSelectComponent] }).compileComponents();
    const i18n = TestBed.inject(I18nService);
    i18n.setLanguage('el');
    const fixture = TestBed.createComponent(SearchSelectComponent);
    fixture.componentRef.setInput('label', 'Status');
    fixture.componentRef.setInput('options', [{ value: 'status', label: 'Completed' }]);
    fixture.componentRef.setInput('selectedValue', 'status');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.search-select-trigger').textContent).toContain(
      'Completed',
    );
    expect(fixture.nativeElement.querySelector('.search-select-trigger').textContent).not.toContain(
      'Ολοκληρωμένοι',
    );

    fixture.componentRef.setInput('selectedValue', null);
    fixture.componentRef.setInput('placeholder', 'Choose a favorite');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.search-select-trigger').textContent).toContain(
      'Επιλέξτε αγαπημένο',
    );
  });
});
