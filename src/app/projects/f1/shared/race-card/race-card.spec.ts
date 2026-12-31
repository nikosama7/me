import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { RaceCardComponent } from './race-card';

describe('RaceCardComponent', () => {
  it('shows completed race status and links to the full results', async () => {
    await TestBed.configureTestingModule({
      imports: [RaceCardComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(RaceCardComponent);
    const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    fixture.componentRef.setInput('season', 2025);
    fixture.componentRef.setInput('race', {
      raceId: 'race_1',
      raceName: 'Test Grand Prix',
      round: 1,
      url: 'https://en.wikipedia.org/wiki/Test_Grand_Prix',
      schedule: {
        race: { date: yesterday },
        sprintRace: { date: yesterday },
      },
      circuit: {
        circuitId: 'circuit_1',
        circuitName: 'Test Circuit',
        city: 'Test City',
        country: 'Great Britain',
      },
      winner: { driverId: 'driver_1', name: 'Driver', surname: 'One', shortName: 'ONE' },
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('COMPLETED');
    expect(fixture.nativeElement.textContent).toContain('Driver One');
    expect(fixture.nativeElement.textContent).toContain('SPRINT WEEKEND');
    expect(fixture.nativeElement.querySelector('.race-flag img').src).toBe(
      'https://flagsapi.com/GB/flat/48.png',
    );
    expect(fixture.nativeElement.querySelector('.race-details-link')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.race-wiki-link').href).toBe(
      'https://en.wikipedia.org/wiki/Test_Grand_Prix',
    );
    const actions = fixture.nativeElement.querySelector('.race-card-actions');
    expect(actions.firstElementChild.className).toBe('race-wiki-link');
    expect(actions.lastElementChild.className).toBe('race-details-link');
  });
});
