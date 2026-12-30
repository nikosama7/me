import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { F1ApiService } from '../services/f1-api.service';
import { SeasonSelectionService } from '../services/season-selection.service';
import { OverviewPageComponent } from './overview-page';

describe('OverviewPageComponent', () => {
  it('keeps the picker, shared season, and loaded data synchronized', async () => {
    const loadedSeason = signal({ season: new Date().getFullYear(), races: [] });
    const isLoading = signal(false);
    const seasonResource = vi.fn(() => ({
      value: loadedSeason,
      isLoading,
      error: signal<unknown>(undefined),
      reload: vi.fn(),
    }));
    await TestBed.configureTestingModule({
      imports: [OverviewPageComponent],
      providers: [
        provideZonelessChangeDetection(),
        { provide: F1ApiService, useValue: { seasonResource, errorMessage: () => 'error' } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(OverviewPageComponent);
    const seasonSelection = TestBed.inject(SeasonSelectionService);
    fixture.detectChanges();

    const chosenSeason = new Date().getFullYear() - 1;
    (
      fixture.nativeElement.querySelector(
        'app-season-picker .search-select-trigger',
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();
    const options = fixture.nativeElement.querySelectorAll(
      'app-season-picker [role="option"]',
    ) as NodeListOf<HTMLButtonElement>;
    Array.from(options)
      .find((option) => option.textContent?.trim() === String(chosenSeason))!
      .click();
    isLoading.set(true);
    fixture.detectChanges();

    expect(seasonSelection.selectedSeason()).toBe(chosenSeason);
    expect(
      (
        fixture.nativeElement.querySelector(
          'app-season-picker .search-select-trigger',
        ) as HTMLButtonElement
      ).textContent,
    ).toContain(String(chosenSeason));
    expect(fixture.componentInstance.seasonData()).toBeNull();

    loadedSeason.set({ season: chosenSeason, races: [] });
    isLoading.set(false);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(`YOUR ${chosenSeason} RACE SEASON`);
    expect(seasonResource).toHaveBeenCalledWith(seasonSelection.selectedSeason);
  });
});
