import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { F1Race } from '../../models/f1-api.models';
import { RaceCalendarComponent } from './race-calendar';

function race(round: number, name: string): F1Race {
  return {
    raceId: `race_${round}`,
    raceName: name,
    round,
    schedule: { race: { date: '2099-01-01' } },
    circuit: {
      circuitId: `circuit_${round}`,
      circuitName: `${name} Circuit`,
      city: 'Test City',
      country: 'Test Country',
    },
  };
}

describe('RaceCalendarComponent', () => {
  it('filters races by search and expands the initial six-race list', async () => {
    await TestBed.configureTestingModule({
      imports: [RaceCalendarComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(RaceCalendarComponent);
    fixture.componentRef.setInput(
      'races',
      Array.from({ length: 7 }, (_, index) =>
        race(index + 1, index === 6 ? 'Monaco Grand Prix' : `Race ${index + 1}`),
      ),
    );
    fixture.componentRef.setInput('season', 2025);
    fixture.detectChanges();

    expect(fixture.componentInstance.displayedRaces()).toHaveLength(6);
    (fixture.nativeElement.querySelector('.show-more') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.displayedRaces()).toHaveLength(7);

    const search = fixture.nativeElement.querySelector('input[type="search"]') as HTMLInputElement;
    search.value = 'Monaco';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.displayedRaces().map((item) => item.raceName)).toEqual([
      'Monaco Grand Prix',
    ]);
  });
});
