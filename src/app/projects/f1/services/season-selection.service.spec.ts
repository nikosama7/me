import { TestBed } from '@angular/core/testing';
import { SeasonSelectionService } from './season-selection.service';

describe('SeasonSelectionService', () => {
  let service: SeasonSelectionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SeasonSelectionService);
  });

  it('updates the shared season for a supported year', () => {
    const previousYear = new Date().getFullYear() - 1;

    service.select(previousYear);

    expect(service.selectedSeason()).toBe(previousYear);
  });

  it('ignores a year outside the supported season range', () => {
    const currentSeason = service.selectedSeason();

    service.select(1949);

    expect(service.selectedSeason()).toBe(currentSeason);
  });
});
