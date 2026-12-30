import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SeasonSelectionService } from '../../services/season-selection.service';
import { SeasonPickerComponent } from './season-picker';

describe('SeasonPickerComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SeasonPickerComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
  });

  it('keeps the picker and shared selection synchronized after a change', () => {
    const fixture = TestBed.createComponent(SeasonPickerComponent);
    const seasonSelection = TestBed.inject(SeasonSelectionService);
    const selected = new Date().getFullYear() - 1;
    fixture.componentRef.setInput('year', seasonSelection.selectedSeason());
    fixture.componentInstance.yearChange.subscribe((year) =>
      fixture.componentRef.setInput('year', year),
    );
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('.search-select-trigger') as HTMLButtonElement).click();
    fixture.detectChanges();
    const options = fixture.nativeElement.querySelectorAll(
      '[role="option"]',
    ) as NodeListOf<HTMLButtonElement>;
    const choice = Array.from(options).find(
      (option) => option.textContent?.trim() === String(selected),
    ) as HTMLButtonElement;
    choice.click();
    fixture.detectChanges();

    expect(seasonSelection.selectedSeason()).toBe(selected);
    expect(
      (fixture.nativeElement.querySelector('.search-select-trigger') as HTMLButtonElement)
        .textContent,
    ).toContain(String(selected));
  });
});
